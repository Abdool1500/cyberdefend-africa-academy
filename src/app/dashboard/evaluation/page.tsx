import Link from "next/link";
import { Star } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { EvaluationCard, type EvaluationCardData } from "@/components/dashboard/evaluation-card";
import { Button } from "@/components/ui/button";

export default async function EvaluationPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const header = (
    <div className="flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
        <Star className="h-5 w-5" />
      </div>
      <div>
        <h1 className="font-heading text-xl font-bold">Evaluation</h1>
        <p className="text-sm text-muted-foreground">Rate your instructors and courses.</p>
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
          <p className="text-sm text-muted-foreground">Register for a course to leave an evaluation.</p>
          <Button asChild className="bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950">
            <Link href="/dashboard/course-registration">Go to Course Registration</Link>
          </Button>
        </div>
      </div>
    );
  }

  const [{ data: offerings }, { data: evaluations }] = await Promise.all([
    supabase.from("course_offerings").select("id, course_id").in("id", offeringIds),
    supabase
      .from("evaluations")
      .select("offering_id, instructor_rating, course_rating, feedback")
      .eq("user_id", user!.id)
      .in("offering_id", offeringIds),
  ]);

  const courseIds = [...new Set((offerings ?? []).map((o) => o.course_id))];
  const { data: courses } =
    courseIds.length > 0 ? await supabase.from("courses").select("id, title").in("id", courseIds) : { data: [] };
  const courseById = new Map((courses ?? []).map((c) => [c.id, c.title]));
  const evaluationByOffering = new Map((evaluations ?? []).map((e) => [e.offering_id, e]));

  const items: EvaluationCardData[] = (offerings ?? []).map((offering) => {
    const evaluation = evaluationByOffering.get(offering.id);
    return {
      offeringId: offering.id,
      courseTitle: courseById.get(offering.course_id) ?? "Course",
      submitted: Boolean(evaluation),
      instructorRating: evaluation?.instructor_rating ?? null,
      courseRating: evaluation?.course_rating ?? null,
      feedback: evaluation?.feedback ?? null,
    };
  });

  return (
    <div className="flex flex-col gap-6">
      {header}
      <div className="flex flex-col gap-4">
        {items.map((item) => (
          <EvaluationCard key={item.offeringId} userId={user!.id} data={item} />
        ))}
      </div>
    </div>
  );
}
