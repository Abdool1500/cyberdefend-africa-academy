"use server";

import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";

const CHECK_IN_WINDOW_MINUTES = 30;

export type CheckInResult = { error: string } | { success: string };

export async function checkInToSession(sessionId: string): Promise<CheckInResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "You must be signed in." };
  }

  const { data: session } = await supabase
    .from("class_sessions")
    .select("id, offering_id, scheduled_at, title")
    .eq("id", sessionId)
    .single();
  if (!session) {
    return { error: "Session not found or you don't have access to it." };
  }

  const { data: enrollment } = await supabase
    .from("enrollments")
    .select("id")
    .eq("user_id", user.id)
    .eq("offering_id", session.offering_id)
    .maybeSingle();
  if (!enrollment) {
    return { error: "You are not enrolled in this course." };
  }

  const scheduledTime = new Date(session.scheduled_at).getTime();
  const windowMs = CHECK_IN_WINDOW_MINUTES * 60 * 1000;
  if (Date.now() < scheduledTime - windowMs || Date.now() > scheduledTime + windowMs) {
    return { error: "Check-in is only available around the scheduled class time." };
  }

  // Students have no INSERT policy on attendance_records — attendance must
  // be system/instructor verified, not self-reported. This check-in flow is
  // the one legitimate exception, and only after independently verifying
  // enrollment and the time window above using the caller's own session.
  const service = createServiceClient();
  const { error: upsertError } = await service.from("attendance_records").upsert(
    {
      session_id: sessionId,
      user_id: user.id,
      status: "present",
      method: "qr",
      marked_by: user.id,
    },
    { onConflict: "session_id,user_id" },
  );
  if (upsertError) {
    return { error: upsertError.message };
  }

  return { success: `Checked in to ${session.title}.` };
}
