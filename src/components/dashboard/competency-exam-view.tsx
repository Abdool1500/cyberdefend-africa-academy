"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ClipboardCheck, Clock, Loader2, XCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { submitExamAttempt, type ExamReviewItem } from "@/app/dashboard/competency-exam/actions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { ExamQuestionForStudent } from "@/types/database";

export type ExamListItem = {
  id: string;
  title: string;
  courseTitle: string;
  durationMinutes: number;
  passingScore: number;
  lastScore: number | null;
};

type ViewState =
  | { mode: "list" }
  | { mode: "loading"; examId: string }
  | { mode: "taking"; exam: ExamListItem; questions: ExamQuestionForStudent[]; deadline: number }
  | { mode: "results"; exam: ExamListItem; score: number; passed: boolean; review: ExamReviewItem[] };

function formatTime(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function CompetencyExamView({ exams }: { exams: ExamListItem[] }) {
  const supabase = createClient();
  const [state, setState] = useState<ViewState>({ mode: "list" });
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [now, setNow] = useState(() => Date.now());
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (state.mode !== "taking") return;
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [state.mode]);

  useEffect(() => {
    if (state.mode === "taking" && now >= state.deadline) {
      void handleSubmit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally re-checking only on tick
  }, [now]);

  async function startExam(exam: ExamListItem) {
    setState({ mode: "loading", examId: exam.id });
    const { data, error } = await supabase
      .from("exam_questions_for_students")
      .select("id, exam_id, question, options, points")
      .eq("exam_id", exam.id);
    if (error || !data || data.length === 0) {
      setState({ mode: "list" });
      return;
    }
    setAnswers({});
    setState({ mode: "taking", exam, questions: data, deadline: Date.now() + exam.durationMinutes * 60 * 1000 });
  }

  async function handleSubmit() {
    if (state.mode !== "taking" || submitting) return;
    setSubmitting(true);
    const result = await submitExamAttempt(state.exam.id, answers);
    setSubmitting(false);
    if ("error" in result) return;
    setState({ mode: "results", exam: state.exam, score: result.score, passed: result.passed, review: result.review });
  }

  if (state.mode === "list") {
    return (
      <div className="flex flex-col gap-3">
        {exams.length === 0 ? (
          <p className="glass rounded-2xl p-6 text-center text-sm text-muted-foreground">
            No competency exams are available for your courses yet.
          </p>
        ) : (
          exams.map((exam) => (
            <div key={exam.id} className="glass flex items-center justify-between gap-4 rounded-2xl p-5">
              <div>
                <p className="text-sm font-medium">{exam.title}</p>
                <p className="text-xs text-muted-foreground">
                  {exam.courseTitle} &middot; {exam.durationMinutes} min &middot; Pass at {exam.passingScore}%
                </p>
                {exam.lastScore !== null && (
                  <Badge className="mt-2 bg-cyan-500/10 text-cyan-300">Last score: {exam.lastScore}%</Badge>
                )}
              </div>
              <Button
                size="sm"
                onClick={() => startExam(exam)}
                className="bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:opacity-90"
              >
                {exam.lastScore !== null ? "Retake" : "Start Exam"}
              </Button>
            </div>
          ))
        )}
      </div>
    );
  }

  if (state.mode === "loading") {
    return (
      <div className="glass flex items-center justify-center rounded-2xl p-10">
        <Loader2 className="h-6 w-6 animate-spin text-cyan-400" />
      </div>
    );
  }

  if (state.mode === "taking") {
    const remaining = state.deadline - now;
    return (
      <div className="flex flex-col gap-4">
        <div className="glass sticky top-20 z-10 flex items-center justify-between rounded-2xl p-4">
          <p className="text-sm font-medium">{state.exam.title}</p>
          <span className="flex items-center gap-1.5 text-sm font-bold text-cyan-400">
            <Clock className="h-4 w-4" /> {formatTime(remaining)}
          </span>
        </div>

        {state.questions.map((q, idx) => (
          <div key={q.id} className="glass flex flex-col gap-3 rounded-2xl p-5">
            <p className="text-sm font-medium">
              {idx + 1}. {q.question}
            </p>
            <div className="flex flex-col gap-2">
              {q.options.map((option, optionIndex) => (
                <label
                  key={optionIndex}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 p-2.5 text-sm hover:border-cyan-400/30 has-checked:border-cyan-400/50 has-checked:bg-cyan-500/5"
                >
                  <input
                    type="radio"
                    name={q.id}
                    className="accent-cyan-400"
                    checked={answers[q.id] === optionIndex}
                    onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: optionIndex }))}
                  />
                  {option}
                </label>
              ))}
            </div>
          </div>
        ))}

        <Button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-fit bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:opacity-90 glow-cyan"
        >
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit Exam"}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="glass flex flex-col items-center gap-3 rounded-2xl p-8 text-center">
        <ClipboardCheck className={`h-10 w-10 ${state.passed ? "text-emerald-400" : "text-red-400"}`} />
        <p className="font-heading text-2xl font-bold">{state.score}%</p>
        <Badge className={state.passed ? "bg-emerald-500/10 text-emerald-300" : "bg-red-500/10 text-red-300"}>
          {state.passed ? "Passed" : "Not Passed"}
        </Badge>
        <Progress value={state.score} className="h-2 w-full max-w-xs" />
        <Button size="sm" variant="outline" className="border-white/15" onClick={() => setState({ mode: "list" })}>
          Back to Exams
        </Button>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="font-heading text-sm font-semibold text-muted-foreground uppercase">Review Answers</h3>
        {state.review.map((item, idx) => (
          <div key={item.questionId} className="glass flex flex-col gap-2 rounded-2xl p-5">
            <p className="text-sm font-medium">
              {idx + 1}. {item.question}
            </p>
            <div className="flex flex-col gap-1.5">
              {item.options.map((option, optionIndex) => {
                const isSelected = item.selected === optionIndex;
                const isCorrectOption = item.correct === optionIndex;
                return (
                  <div
                    key={optionIndex}
                    className={`flex items-center gap-2 rounded-lg border p-2 text-sm ${
                      isCorrectOption
                        ? "border-emerald-400/40 bg-emerald-500/5"
                        : isSelected
                          ? "border-red-400/40 bg-red-500/5"
                          : "border-white/10"
                    }`}
                  >
                    {isCorrectOption ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    ) : isSelected ? (
                      <XCircle className="h-3.5 w-3.5 text-red-400" />
                    ) : (
                      <span className="h-3.5 w-3.5" />
                    )}
                    {option}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
