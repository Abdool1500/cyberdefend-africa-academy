"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logAdminAction } from "@/lib/audit-log";
import { assignInstructorSchema } from "@/lib/validations/admin-actions";

export type AssignCourseResult = { error: string } | { success: true };

export async function assignInstructorToCourse(
  instructorId: string,
  courseId: string,
): Promise<AssignCourseResult> {
  const parsed = assignInstructorSchema.safeParse({ instructorId, courseId });
  if (!parsed.success) {
    return { error: "Invalid instructor assignment request." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "You must be signed in." };
  }

  const { error } = await supabase
    .from("course_instructors")
    .upsert({ instructor_id: instructorId, course_id: courseId }, { onConflict: "course_id,instructor_id" });
  if (error) {
    return { error: error.message };
  }

  const [{ data: instructor }, { data: course }] = await Promise.all([
    supabase.from("profiles").select("full_name").eq("id", instructorId).single(),
    supabase.from("courses").select("title").eq("id", courseId).single(),
  ]);

  await logAdminAction(
    supabase,
    user.id,
    `Assigned ${instructor?.full_name ?? "an instructor"} to ${course?.title ?? "a course"}`,
    { targetTable: "course_instructors", targetId: instructorId },
  );

  revalidatePath("/admin/instructors");
  return { success: true };
}
