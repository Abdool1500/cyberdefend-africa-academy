"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logAdminAction } from "@/lib/audit-log";
import type { EmailBroadcast } from "@/types/database";

export type ActionResult = { error: string } | { success: true };

export async function sendEmailBroadcast(formData: FormData): Promise<ActionResult> {
  const subject = formData.get("subject");
  const body = (formData.get("body") as string) || null;
  const audience = formData.get("audience") as EmailBroadcast["audience"];

  if (typeof subject !== "string" || !subject.trim()) {
    return { error: "Please provide a subject." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "You must be signed in." };
  }

  // No live email provider (SMTP/Resend/SendGrid) is connected yet — this
  // records what *would* be sent rather than actually delivering email.
  const { error } = await supabase.from("email_broadcasts").insert({
    subject,
    body,
    audience,
    sent_by: user.id,
    sent_at: new Date().toISOString(),
  });
  if (error) {
    return { error: error.message };
  }

  await logAdminAction(supabase, user.id, `Sent email broadcast "${subject}" to ${audience}`, {
    targetTable: "email_broadcasts",
  });

  revalidatePath("/admin/email-broadcast");
  return { success: true };
}
