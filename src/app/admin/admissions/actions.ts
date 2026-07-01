"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logAdminAction } from "@/lib/audit-log";
import { reviewAdmissionSchema } from "@/lib/validations/admin-actions";

export type ReviewAdmissionResult = { error: string } | { success: true };

export async function reviewAdmission(
  applicationId: string,
  status: "approved" | "rejected",
): Promise<ReviewAdmissionResult> {
  const parsed = reviewAdmissionSchema.safeParse({ applicationId, status });
  if (!parsed.success) {
    return { error: "Invalid admission review request." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "You must be signed in." };
  }

  const { data: application } = await supabase
    .from("admission_applications")
    .select("user_id, program")
    .eq("id", applicationId)
    .single();

  const { error } = await supabase
    .from("admission_applications")
    .update({ status, reviewed_by: user.id, reviewed_at: new Date().toISOString() })
    .eq("id", applicationId);
  if (error) {
    return { error: error.message };
  }

  const { data: applicant } = application
    ? await supabase.from("profiles").select("full_name").eq("id", application.user_id).single()
    : { data: null };

  await logAdminAction(
    supabase,
    user.id,
    `${status === "approved" ? "Approved" : "Rejected"} admission for ${applicant?.full_name ?? "an applicant"}${
      application?.program ? ` (${application.program})` : ""
    }`,
    { targetTable: "admission_applications", targetId: applicationId },
  );

  revalidatePath("/admin/admissions");
  return { success: true };
}
