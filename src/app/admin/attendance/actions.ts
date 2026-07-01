"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logAdminAction } from "@/lib/audit-log";
import { markAttendanceSchema } from "@/lib/validations/admin-actions";
import type { AttendanceStatus } from "@/types/database";

export type MarkAttendanceResult = { error: string } | { success: true };

export async function markAttendance(
  sessionId: string,
  studentId: string,
  status: AttendanceStatus,
): Promise<MarkAttendanceResult> {
  const parsed = markAttendanceSchema.safeParse({ sessionId, studentId, status });
  if (!parsed.success) {
    return { error: "Invalid attendance data." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "You must be signed in." };
  }

  const { error } = await supabase.from("attendance_records").upsert(
    {
      session_id: parsed.data.sessionId,
      user_id: parsed.data.studentId,
      status: parsed.data.status,
      method: "manual",
      marked_by: user.id,
      marked_at: new Date().toISOString(),
    },
    { onConflict: "session_id,user_id" },
  );
  if (error) {
    return { error: error.message };
  }

  const { data: student } = await supabase.from("profiles").select("full_name").eq("id", studentId).single();
  await logAdminAction(supabase, user.id, `Marked ${student?.full_name ?? "a student"} as ${status}`, {
    targetTable: "attendance_records",
    targetId: sessionId,
  });

  revalidatePath("/admin/attendance");
  return { success: true };
}
