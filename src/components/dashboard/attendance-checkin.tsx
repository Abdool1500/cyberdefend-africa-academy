"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, QrCode } from "lucide-react";
import { checkInToSession } from "@/app/dashboard/attendance-system/actions";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

export type CheckInSession = {
  id: string;
  title: string;
  courseTitle: string;
  scheduledAt: string;
};

export function AttendanceCheckin({ sessions }: { sessions: CheckInSession[] }) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleCheckIn(sessionId: string) {
    setPendingId(sessionId);
    setMessage(null);
    const result = await checkInToSession(sessionId);
    setPendingId(null);
    if ("error" in result) {
      setMessage({ type: "error", text: result.error });
      return;
    }
    setMessage({ type: "success", text: result.success });
    router.refresh();
  }

  return (
    <div className="glass flex flex-col gap-4 rounded-2xl p-6">
      <div className="flex items-center gap-2">
        <QrCode className="h-5 w-5 text-cyan-400" />
        <h2 className="font-heading text-base font-semibold">QR Attendance Check-in</h2>
      </div>

      {message && (
        <Alert
          className={
            message.type === "success"
              ? "border-cyan-400/30 bg-cyan-500/10 text-cyan-200"
              : "border-red-500/30 bg-red-500/10 text-red-300"
          }
        >
          <AlertDescription>{message.text}</AlertDescription>
        </Alert>
      )}

      {sessions.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Check-in opens 30 minutes before a live class and stays open for 30 minutes after it starts.
        </p>
      ) : (
        sessions.map((session) => (
          <div key={session.id} className="flex items-center justify-between gap-4 rounded-xl border border-white/10 p-4">
            <div>
              <p className="text-sm font-medium">{session.title}</p>
              <p className="text-xs text-muted-foreground">
                {session.courseTitle} &middot;{" "}
                {new Date(session.scheduledAt).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
              </p>
            </div>
            <Button
              size="sm"
              disabled={pendingId === session.id}
              onClick={() => handleCheckIn(session.id)}
              className="bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:opacity-90"
            >
              {pendingId === session.id ? <Loader2 className="h-4 w-4 animate-spin" /> : "Check In"}
            </Button>
          </div>
        ))
      )}
    </div>
  );
}
