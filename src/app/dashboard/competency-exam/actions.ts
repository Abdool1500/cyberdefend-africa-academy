"use server";

import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";

export type ExamReviewItem = {
  questionId: string;
  question: string;
  options: string[];
  selected: number | null;
  correct: number;
  isCorrect: boolean;
  points: number;
};

export type SubmitExamResult =
  | { error: string }
  | { score: number; passed: boolean; passingScore: number; review: ExamReviewItem[] };

export async function submitExamAttempt(
  examId: string,
  answers: Record<string, number>,
): Promise<SubmitExamResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "You must be signed in to submit an exam." };
  }

  // Confirm the student is actually enrolled in this exam's offering using
  // their own RLS-scoped session — never trust examId alone.
  const { data: exam } = await supabase
    .from("exams")
    .select("id, offering_id, passing_score")
    .eq("id", examId)
    .single();
  if (!exam) {
    return { error: "Exam not found or you don't have access to it." };
  }

  // Grading requires reading `correct_option`, which no student session can
  // ever select (by RLS design) — this is the one legitimate use of the
  // service-role client here, and only after the ownership check above.
  const service = createServiceClient();
  const { data: questions, error: questionsError } = await service
    .from("exam_questions")
    .select("id, question, options, correct_option, points")
    .eq("exam_id", examId);

  if (questionsError || !questions || questions.length === 0) {
    return { error: "Could not load exam questions." };
  }

  let earnedPoints = 0;
  let totalPoints = 0;
  const review: ExamReviewItem[] = questions.map((q) => {
    const selected = answers[q.id] ?? null;
    const isCorrect = selected === q.correct_option;
    totalPoints += Number(q.points);
    if (isCorrect) earnedPoints += Number(q.points);
    return {
      questionId: q.id,
      question: q.question,
      options: q.options as string[],
      selected,
      correct: q.correct_option,
      isCorrect,
      points: Number(q.points),
    };
  });

  const score = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;

  const { error: insertError } = await supabase.from("exam_attempts").insert({
    exam_id: examId,
    user_id: user.id,
    answers,
    score,
    submitted_at: new Date().toISOString(),
  });
  if (insertError) {
    return { error: insertError.message };
  }

  return { score, passed: score >= Number(exam.passing_score), passingScore: Number(exam.passing_score), review };
}
