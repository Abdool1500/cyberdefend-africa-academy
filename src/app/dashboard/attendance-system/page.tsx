import Link from "next/link";
import { QrCode } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { AttendanceCheckin, type CheckInSession } from "@/components/dashboard/attendance-checkin";
import { AttendanceHistory, type AttendanceHistoryRow } from "@/components/dashboard/attendance-history";
import { Button } from "@/components/ui/button";

const CHECK_IN_WINDOW_MS = 30 * 60 * 1000;

function currentTimestamp() {
  return Date.now();
}

export default async function AttendanceSystemPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const header = (
    <div className="flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
        <QrCode className="h-5 w-5" />
      </div>
      <div>
        <h1 className="font-heading text-xl font-bold">Attendance System</h1>
        <p className="text-sm text-muted-foreground">Check in to live classes and track your attendance.</p>
      </div>
    </div>
  );

  const { data: enrollments } = await supabase.from("enrollments").select("offering_id").eq("user_id", user!.id);
  const offeringIds = [...new Set((enrollments ?? []).map((e) => e.offering_id))];

  if (offeringIds.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <div className="glass flex flex-col items-center gap-3 rounded-2xl p-10 text-center">
          <p className="text-sm text-muted-foreground">Register for a course to track attendance.</p>
          <Button asChild className="bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950">
            <Link href="/dashboard/course-registration">Go to Course Registration</Link>
          </Button>
        </div>
      </div>
    );
  }

  const [{ data: offerings }, { data: sessions }] = await Promise.all([
    supabase.from("course_offerings").select("id, course_id").in("id", offeringIds),
    supabase
      .from("class_sessions")
      .select("id, offering_id, title, scheduled_at")
      .in("offering_id", offeringIds)
      .order("scheduled_at", { ascending: false }),
  ]);

  const courseIds = [...new Set((offerings ?? []).map((o) => o.course_id))];
  const { data: courses } =
    courseIds.length > 0 ? await supabase.from("courses").select("id, title").in("id", courseIds) : { data: [] };
  const courseById = new Map((courses ?? []).map((c) => [c.id, c.title]));
  const offeringToCourse = new Map((offerings ?? []).map((o) => [o.id, courseById.get(o.course_id) ?? "Course"]));

  const sessionIds = (sessions ?? []).map((s) => s.id);
  const { data: attendance } =
    sessionIds.length > 0
      ? await supabase
          .from("attendance_records")
          .select("session_id, status, method")
          .eq("user_id", user!.id)
          .in("session_id", sessionIds)
      : { data: [] };
  const attendanceBySession = new Map((attendance ?? []).map((a) => [a.session_id, a]));

  const now = currentTimestamp();
  const checkInSessions: CheckInSession[] = (sessions ?? [])
    .filter((s) => {
      const scheduledTime = new Date(s.scheduled_at).getTime();
      const withinWindow = Math.abs(now - scheduledTime) <= CHECK_IN_WINDOW_MS;
      return withinWindow && !attendanceBySession.has(s.id);
    })
    .map((s) => ({
      id: s.id,
      title: s.title,
      courseTitle: offeringToCourse.get(s.offering_id) ?? "Course",
      scheduledAt: s.scheduled_at,
    }));

  const historyRows: AttendanceHistoryRow[] = (sessions ?? [])
    .filter((s) => attendanceBySession.has(s.id))
    .map((s) => {
      const record = attendanceBySession.get(s.id)!;
      return {
        id: s.id,
        sessionTitle: s.title,
        courseTitle: offeringToCourse.get(s.offering_id) ?? "Course",
        scheduledAt: s.scheduled_at,
        status: record.status,
        method: record.method,
      };
    });

  const presentCount = historyRows.filter((r) => r.status === "present").length;
  const percentage = historyRows.length > 0 ? Math.round((presentCount / historyRows.length) * 100) : 0;

  return (
    <div className="flex flex-col gap-6">
      {header}
      <AttendanceCheckin sessions={checkInSessions} />
      <AttendanceHistory rows={historyRows} percentage={percentage} />
    </div>
  );
}
