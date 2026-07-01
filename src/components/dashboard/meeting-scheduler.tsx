"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { AdvisorMeeting, AdvisorMeetingStatus } from "@/types/database";

const STATUS_STYLES: Record<AdvisorMeetingStatus, string> = {
  pending: "bg-amber-500/10 text-amber-300",
  confirmed: "bg-emerald-500/10 text-emerald-300",
  declined: "bg-red-500/10 text-red-300",
  cancelled: "bg-white/10 text-muted-foreground",
};

export function MeetingScheduler({
  studentId,
  advisorId,
  meetings,
}: {
  studentId: string;
  advisorId: string;
  meetings: AdvisorMeeting[];
}) {
  const supabase = createClient();
  const router = useRouter();
  const [proposedAt, setProposedAt] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [, startTransition] = useTransition();

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!proposedAt) return;
    setSubmitting(true);
    setError(null);
    const { error: insertError } = await supabase.from("advisor_meetings").insert({
      student_id: studentId,
      advisor_id: advisorId,
      proposed_at: new Date(proposedAt).toISOString(),
      note: note || null,
    });
    setSubmitting(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }
    setProposedAt("");
    setNote("");
    startTransition(() => router.refresh());
  }

  return (
    <div className="glass flex flex-col gap-4 rounded-2xl p-6">
      <div className="flex items-center gap-2">
        <CalendarClock className="h-5 w-5 text-cyan-400" />
        <h2 className="font-heading text-base font-semibold">Meeting Scheduler</h2>
      </div>

      {error && (
        <Alert variant="destructive" className="border-red-500/30 bg-red-500/10 text-red-300">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_2fr_auto]">
        <div className="flex flex-col gap-2">
          <Label htmlFor="proposedAt">Proposed Time</Label>
          <Input
            id="proposedAt"
            type="datetime-local"
            value={proposedAt}
            onChange={(e) => setProposedAt(e.target.value)}
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="note">Note (optional)</Label>
          <Input id="note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="What would you like to discuss?" />
        </div>
        <div className="flex items-end">
          <Button
            type="submit"
            disabled={submitting}
            className="w-full bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:opacity-90 sm:w-auto"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Request"}
          </Button>
        </div>
      </form>

      <div className="flex flex-col gap-2">
        {meetings.length === 0 ? (
          <p className="text-sm text-muted-foreground">No meeting requests yet.</p>
        ) : (
          meetings.map((meeting) => (
            <div key={meeting.id} className="flex items-center justify-between rounded-xl border border-white/10 p-3">
              <div>
                <p className="text-sm font-medium">
                  {new Date(meeting.proposed_at).toLocaleString(undefined, {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
                {meeting.note && <p className="text-xs text-muted-foreground">{meeting.note}</p>}
              </div>
              <Badge className={STATUS_STYLES[meeting.status]}>{meeting.status}</Badge>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
