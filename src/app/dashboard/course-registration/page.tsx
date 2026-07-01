import { BookOpenCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { CourseRegistrationForm, type AvailableOffering } from "@/components/dashboard/course-registration-form";
import { RegistrationHistoryTable, type RegistrationHistoryRow } from "@/components/dashboard/registration-history-table";

export default async function CourseRegistrationPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: offerings }, { data: enrollments }] = await Promise.all([
    supabase
      .from("course_offerings")
      .select("id, semester, credits, status, course_id")
      .eq("status", "open"),
    supabase
      .from("enrollments")
      .select("id, status, registered_at, offering_id")
      .eq("user_id", user!.id)
      .order("registered_at", { ascending: false }),
  ]);

  const courseIds = [
    ...new Set([...(offerings ?? []).map((o) => o.course_id)]),
  ];
  const { data: courses } =
    courseIds.length > 0 ? await supabase.from("courses").select("id, title").in("id", courseIds) : { data: [] };
  const courseById = new Map((courses ?? []).map((c) => [c.id, c.title]));

  // Registration history needs course titles too, but enrollments may
  // reference offerings outside the "open" set fetched above (e.g. a
  // completed offering), so fetch offerings for those separately.
  const historyOfferingIds = [...new Set((enrollments ?? []).map((e) => e.offering_id))];
  const { data: historyOfferings } =
    historyOfferingIds.length > 0
      ? await supabase.from("course_offerings").select("id, semester, credits, course_id").in("id", historyOfferingIds)
      : { data: [] };
  const historyCourseIds = [...new Set((historyOfferings ?? []).map((o) => o.course_id))];
  const { data: historyCourses } =
    historyCourseIds.length > 0
      ? await supabase.from("courses").select("id, title").in("id", historyCourseIds)
      : { data: [] };
  const historyCourseById = new Map((historyCourses ?? []).map((c) => [c.id, c.title]));
  const historyOfferingById = new Map((historyOfferings ?? []).map((o) => [o.id, o]));

  const availableOfferings: AvailableOffering[] = (offerings ?? []).map((o) => ({
    id: o.id,
    semester: o.semester,
    credits: o.credits,
    courseTitle: courseById.get(o.course_id) ?? "Untitled Course",
  }));

  const historyRows: RegistrationHistoryRow[] = (enrollments ?? []).map((e) => {
    const offering = historyOfferingById.get(e.offering_id);
    return {
      id: e.id,
      courseTitle: offering ? (historyCourseById.get(offering.course_id) ?? "Untitled Course") : "Untitled Course",
      semester: offering?.semester ?? "—",
      credits: offering?.credits ?? 0,
      status: e.status,
      registeredAt: e.registered_at,
    };
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
          <BookOpenCheck className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold">Course Registration</h1>
          <p className="text-sm text-muted-foreground">Register for open course offerings and track your history.</p>
        </div>
      </div>

      <CourseRegistrationForm
        userId={user!.id}
        offerings={availableOfferings}
        registeredOfferingIds={(enrollments ?? []).map((e) => e.offering_id)}
      />

      <RegistrationHistoryTable rows={historyRows} />
    </div>
  );
}
