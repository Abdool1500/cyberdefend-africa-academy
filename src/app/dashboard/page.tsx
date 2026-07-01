import { createClient } from "@/lib/supabase/server";
import { WelcomeBanner } from "@/components/dashboard/welcome-banner";
import { CurrentCourseCard, type CurrentCourse } from "@/components/dashboard/current-course-card";
import { UpcomingEventsCard } from "@/components/dashboard/upcoming-events-card";
import { RecentActivityCard, type ActivityEntry } from "@/components/dashboard/recent-activity-card";
import { QuickActionsCard } from "@/components/dashboard/quick-actions-card";
import { ProgressChart, type CourseProgressDatum } from "@/components/dashboard/progress-chart";

export default async function DashboardHomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: profile }, { data: enrollments }, { data: events }, { data: notifications }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("full_name, professional_title, avatar_url")
        .eq("id", user!.id)
        .single(),
      supabase
        .from("enrollments")
        .select("id, status, progress, registered_at, offering_id")
        .eq("user_id", user!.id)
        .order("registered_at", { ascending: false }),
      supabase
        .from("calendar_events")
        .select("id, title, event_type, starts_at")
        .gte("starts_at", new Date().toISOString())
        .order("starts_at", { ascending: true })
        .limit(5),
      supabase
        .from("notifications")
        .select("id, title, message, created_at")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

  const offeringIds = [...new Set((enrollments ?? []).map((e) => e.offering_id))];
  const { data: offerings } =
    offeringIds.length > 0
      ? await supabase.from("course_offerings").select("id, semester, course_id").in("id", offeringIds)
      : { data: [] };

  const courseIds = [...new Set((offerings ?? []).map((o) => o.course_id))];
  const { data: courses } =
    courseIds.length > 0 ? await supabase.from("courses").select("id, title").in("id", courseIds) : { data: [] };

  const offeringById = new Map((offerings ?? []).map((o) => [o.id, o]));
  const courseById = new Map((courses ?? []).map((c) => [c.id, c]));

  const enrichedEnrollments = (enrollments ?? []).map((e) => {
    const offering = offeringById.get(e.offering_id);
    const course = offering ? courseById.get(offering.course_id) : undefined;
    return { ...e, offering, course };
  });

  const currentEnrollment = enrichedEnrollments.find((e) => e.status !== "completed" && e.status !== "dropped");
  const currentCourse: CurrentCourse | null = currentEnrollment?.course
    ? {
        title: currentEnrollment.course.title,
        semester: currentEnrollment.offering?.semester ?? "",
        status: currentEnrollment.status,
        progress: Number(currentEnrollment.progress),
      }
    : null;

  const progressData: CourseProgressDatum[] = enrichedEnrollments
    .filter((e) => e.course)
    .map((e) => ({ course: e.course!.title, progress: Number(e.progress) }));

  const activity: ActivityEntry[] = [
    ...enrichedEnrollments.slice(0, 3).map((e) => ({
      id: `enrollment-${e.id}`,
      label: `Registered for ${e.course?.title ?? "a course"}`,
      timestamp: e.registered_at,
      kind: "enrollment" as const,
    })),
    ...(notifications ?? []).slice(0, 3).map((n) => ({
      id: `notification-${n.id}`,
      label: n.title,
      timestamp: n.created_at,
      kind: "notification" as const,
    })),
  ]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 5);

  return (
    <div className="flex flex-col gap-6">
      <WelcomeBanner
        fullName={profile?.full_name ?? "Student"}
        professionalTitle={profile?.professional_title ?? null}
        avatarUrl={profile?.avatar_url ?? null}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <CurrentCourseCard course={currentCourse} />
        </div>
        <QuickActionsCard />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ProgressChart data={progressData} />
        </div>
        <UpcomingEventsCard events={events ?? []} />
      </div>

      <RecentActivityCard entries={activity} />
    </div>
  );
}
