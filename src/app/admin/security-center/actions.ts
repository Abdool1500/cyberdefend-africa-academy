"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logAdminAction } from "@/lib/audit-log";
import { markLogReviewedSchema } from "@/lib/validations/admin-actions";

export type ActionResult = { error: string } | { success: true };

export async function markLogReviewed(logId: string): Promise<ActionResult> {
  const parsed = markLogReviewedSchema.safeParse({ logId });
  if (!parsed.success) {
    return { error: "Invalid log id." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "You must be signed in." };
  }

  const { error } = await supabase.from("security_logs").update({ is_suspicious: false }).eq("id", logId);
  if (error) {
    return { error: error.message };
  }

  await logAdminAction(supabase, user.id, "Marked a security event as reviewed", {
    targetTable: "security_logs",
    targetId: logId,
  });

  revalidatePath("/admin/security-center");
  return { success: true };
}
