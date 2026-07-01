"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { logAdminAction } from "@/lib/audit-log";
import { changeUserRoleSchema } from "@/lib/validations/admin-actions";
import type { UserRole } from "@/types/database";

export type ChangeRoleResult = { error: string } | { success: string };

export async function changeUserRole(targetUserId: string, newRole: UserRole): Promise<ChangeRoleResult> {
  const parsed = changeUserRoleSchema.safeParse({ targetUserId, newRole });
  if (!parsed.success) {
    return { error: "Invalid role change request." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "You must be signed in." };
  }

  // Verify the caller is actually an administrator using their own
  // RLS-scoped session before doing anything privileged.
  const { data: callerProfile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (callerProfile?.role !== "administrator") {
    return { error: "Only administrators can change roles." };
  }

  if (targetUserId === user.id) {
    return { error: "You cannot change your own role." };
  }

  // The `prevent_role_self_update` trigger blocks role changes from any
  // session except the service role — this is the one legitimate use of it
  // here, and only after the admin check above.
  const service = createServiceClient();
  const { data: targetBefore } = await service
    .from("profiles")
    .select("full_name, role")
    .eq("id", targetUserId)
    .single();

  const { error } = await service.from("profiles").update({ role: newRole }).eq("id", targetUserId);
  if (error) {
    return { error: error.message };
  }

  await logAdminAction(
    supabase,
    user.id,
    `Changed role for ${targetBefore?.full_name ?? targetUserId} from ${targetBefore?.role ?? "unknown"} to ${newRole}`,
    { targetTable: "profiles", targetId: targetUserId },
  );

  revalidatePath("/admin/roles");
  return { success: "Role updated successfully." };
}
