import Link from "next/link";
import { FlaskConical, Video } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { ClassSessionCard } from "@/components/dashboard/class-session-card";
import { Button } from "@/components/ui/button";

export default async function VirtualClassroomPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const header = (
    <div className="flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
        <Video className="h-5 w-5" />
      </div>
      <div>
        <h1 className="font-heading text-xl font-bold">Virtual Classroom</h1>
        <p className="text-sm text-muted-foreground">Live sessions, recordings, and attendance for your courses.</p>
      </div>
    </div>
  );

  const { data: enrollments } = await supabase
    .from("enrollments")
    .select("offering_id")
    .eq("user_id", user!.id);

  const offeringIds = [...new Set((enrollments ?? []).map((e) => e.offering_id))];

  if (offeringIds.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <div className="glass flex flex-col items-center gap-3 rounded-2xl p-10 text-center">
          <p className="text-sm text-muted-foreground">
            Register for a course to access its live and recorded classes.
          </p>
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
      .select("id, offering_id, title, meeting_provider, meeting_url, recording_url, scheduled_at")
      .in("offering_id", offeringIds)
      .order("scheduled_at", { ascending: true }),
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
          .select("session_id, status")
          .eq("user_id", user!.id)
          .in("session_id", sessionIds)
      : { data: [] };
  const attendanceBySession = new Map((attendance ?? []).map((a) => [a.session_id, a.status]));

  return (
    <div className="flex flex-col gap-6">
      {header}

      <div className="flex flex-col gap-3">
        {(sessions ?? []).length === 0 ? (
          <p className="glass rounded-2xl p-6 text-center text-sm text-muted-foreground">
            No classes have been scheduled for your courses yet.
          </p>
        ) : (
          sessions!.map((session) => (
            <ClassSessionCard
              key={session.id}
              title={session.title}
              courseTitle={offeringToCourse.get(session.offering_id) ?? "Course"}
              scheduledAt={session.scheduled_at}
              meetingProvider={session.meeting_provider}
              meetingUrl={session.meeting_url}
              recordingUrl={session.recording_url}
              attendanceStatus={attendanceBySession.get(session.id) ?? null}
            />
          ))
        )}
      </div>

      <div className="glass flex items-center justify-between gap-4 rounded-2xl p-5">
        <div className="flex items-center gap-3">
          <FlaskConical className="h-5 w-5 text-cyan-400" />
          <div>
            <p className="text-sm font-medium">Assignments</p>
            <p className="text-xs text-muted-foreground">View and submit lab assignments for your courses.</p>
          </div>
        </div>
        <Button asChild size="sm" variant="outline" className="border-white/15">
          <Link href="/dashboard/lab-assignment">View Assignments</Link>
        </Button>
      </div>
    </div>
  );
}
