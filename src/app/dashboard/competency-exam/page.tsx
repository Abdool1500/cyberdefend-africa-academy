import { ClipboardCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { CompetencyExamView, type ExamListItem } from "@/components/dashboard/competency-exam-view";

export default async function CompetencyExamPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: enrollments } = await supabase.from("enrollments").select("offering_id").eq("user_id", user!.id);
  const offeringIds = [...new Set((enrollments ?? []).map((e) => e.offering_id))];

  let items: ExamListItem[] = [];

  if (offeringIds.length > 0) {
    const [{ data: offerings }, { data: exams }] = await Promise.all([
      supabase.from("course_offerings").select("id, course_id").in("id", offeringIds),
      supabase
        .from("exams")
        .select("id, offering_id, title, duration_minutes, passing_score")
        .in("offering_id", offeringIds),
    ]);

    const courseIds = [...new Set((offerings ?? []).map((o) => o.course_id))];
    const { data: courses } =
      courseIds.length > 0 ? await supabase.from("courses").select("id, title").in("id", courseIds) : { data: [] };
    const courseById = new Map((courses ?? []).map((c) => [c.id, c.title]));
    const offeringToCourse = new Map(
      (offerings ?? []).map((o) => [o.id, courseById.get(o.course_id) ?? "Course"]),
    );

    const examIds = (exams ?? []).map((e) => e.id);
    const { data: attempts } =
      examIds.length > 0
        ? await supabase
            .from("exam_attempts")
            .select("exam_id, score, submitted_at")
            .eq("user_id", user!.id)
            .in("exam_id", examIds)
            .not("submitted_at", "is", null)
            .order("submitted_at", { ascending: false })
        : { data: [] };

    const lastScoreByExam = new Map<string, number>();
    for (const attempt of attempts ?? []) {
      if (!lastScoreByExam.has(attempt.exam_id) && attempt.score !== null) {
        lastScoreByExam.set(attempt.exam_id, Number(attempt.score));
      }
    }

    items = (exams ?? []).map((exam) => ({
      id: exam.id,
      title: exam.title,
      courseTitle: offeringToCourse.get(exam.offering_id) ?? "Course",
      durationMinutes: exam.duration_minutes,
      passingScore: Number(exam.passing_score),
      lastScore: lastScoreByExam.get(exam.id) ?? null,
    }));
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
          <ClipboardCheck className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold">Competency Exam</h1>
          <p className="text-sm text-muted-foreground">Timed exams for your registered courses.</p>
        </div>
      </div>

      <CompetencyExamView exams={items} />
    </div>
  );
}
