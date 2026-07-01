"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { StarRating } from "@/components/dashboard/star-rating";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

export type EvaluationCardData = {
  offeringId: string;
  courseTitle: string;
  submitted: boolean;
  instructorRating: number | null;
  courseRating: number | null;
  feedback: string | null;
};

export function EvaluationCard({ userId, data }: { userId: string; data: EvaluationCardData }) {
  const supabase = createClient();
  const router = useRouter();
  const [instructorRating, setInstructorRating] = useState(data.instructorRating ?? 0);
  const [courseRating, setCourseRating] = useState(data.courseRating ?? 0);
  const [feedback, setFeedback] = useState(data.feedback ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (instructorRating === 0 || courseRating === 0) {
      setError("Please rate both the instructor and the course.");
      return;
    }
    setSubmitting(true);
    setError(null);
    const { error: insertError } = await supabase.from("evaluations").insert({
      user_id: userId,
      offering_id: data.offeringId,
      instructor_rating: instructorRating,
      course_rating: courseRating,
      feedback: feedback || null,
    });
    setSubmitting(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }
    router.refresh();
  }

  if (data.submitted) {
    return (
      <div className="glass flex flex-col gap-2 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium">{data.courseTitle}</p>
          <span className="flex items-center gap-1.5 text-xs text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" /> Submitted
          </span>
        </div>
        <div className="flex items-center gap-6 text-xs text-muted-foreground">
          <span className="flex items-center gap-2">
            Instructor <StarRating value={data.instructorRating ?? 0} readOnly />
          </span>
          <span className="flex items-center gap-2">
            Course <StarRating value={data.courseRating ?? 0} readOnly />
          </span>
        </div>
        {data.feedback && <p className="text-sm text-muted-foreground italic">&ldquo;{data.feedback}&rdquo;</p>}
      </div>
    );
  }

  return (
    <div className="glass flex flex-col gap-4 rounded-2xl p-6">
      <p className="text-sm font-medium">{data.courseTitle}</p>

      {error && (
        <Alert variant="destructive" className="border-red-500/30 bg-red-500/10 text-red-300">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-2">
        <Label>Instructor Rating</Label>
        <StarRating value={instructorRating} onChange={setInstructorRating} />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Course Rating</Label>
        <StarRating value={courseRating} onChange={setCourseRating} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`feedback-${data.offeringId}`}>Feedback</Label>
        <textarea
          id={`feedback-${data.offeringId}`}
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          rows={3}
          placeholder="What went well? What could be improved?"
          className="rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
        />
      </div>
      <Button
        onClick={handleSubmit}
        disabled={submitting}
        className="w-fit bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:opacity-90"
      >
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit Evaluation"}
      </Button>
    </div>
  );
}
