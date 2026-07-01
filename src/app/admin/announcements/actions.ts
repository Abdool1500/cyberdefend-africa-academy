"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { logAdminAction } from "@/lib/audit-log";
import type { Announcement } from "@/types/database";

export type ActionResult = { error: string } | { success: true };

export async function publishAnnouncement(formData: FormData): Promise<ActionResult> {
  const title = formData.get("title");
  const body = (formData.get("body") as string) || null;
  const audience = formData.get("audience") as Announcement["audience"];

  if (typeof title !== "string" || !title.trim()) {
    return { error: "Please provide a title." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "You must be signed in." };
  }

  // Inserting the announcement itself is fine through the admin's own
  // session — `announcements_admin_write` already permits it.
  const { error } = await supabase.from("announcements").insert({
    title,
    body,
    audience,
    created_by: user.id,
  });
  if (error) {
    return { error: error.message };
  }

  // Fan out an in-app notification to everyone in the target audience.
  // `notifications` has no INSERT policy for *any* authenticated role
  // (not even admin) — it's system-generated only — so this is one of the
  // few legitimate uses of the service role here.
  const service = createServiceClient();
  let recipientsQuery = service.from("profiles").select("id");
  if (audience === "students") recipientsQuery = recipientsQuery.eq("role", "student");
  if (audience === "instructors") recipientsQuery = recipientsQuery.eq("role", "instructor");
  const { data: recipients } = await recipientsQuery;

  if (recipients && recipients.length > 0) {
    await service.from("notifications").insert(
      recipients.map((r) => ({
        user_id: r.id,
        title: `Announcement: ${title}`,
        message: body,
        type: "info" as const,
      })),
    );
  }

  await logAdminAction(supabase, user.id, `Published announcement "${title}" to ${audience}`, {
    targetTable: "announcements",
  });

  revalidatePath("/admin/announcements");
  return { success: true };
}
