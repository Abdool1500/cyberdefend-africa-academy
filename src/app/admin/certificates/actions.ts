"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logAdminAction } from "@/lib/audit-log";

export type ActionResult = { error: string } | { success: true };

export async function issueCertificate(formData: FormData): Promise<ActionResult> {
  const studentId = formData.get("studentId");
  const title = formData.get("title");
  const offeringId = (formData.get("offeringId") as string) || null;
  const certificateUrl = (formData.get("certificateUrl") as string) || null;

  if (typeof studentId !== "string" || !studentId || typeof title !== "string" || !title.trim()) {
    return { error: "Please provide a student and certificate title." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "You must be signed in." };
  }

  const { error } = await supabase.from("certificates").insert({
    user_id: studentId,
    offering_id: offeringId,
    title,
    certificate_url: certificateUrl,
  });
  if (error) {
    return { error: error.message };
  }

  const { data: student } = await supabase.from("profiles").select("full_name").eq("id", studentId).single();
  await logAdminAction(supabase, user.id, `Issued certificate "${title}" to ${student?.full_name ?? "a student"}`, {
    targetTable: "certificates",
  });

  revalidatePath("/admin/certificates");
  return { success: true };
}
