import { CheckCircle2, PlayCircle, Video, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { AttendanceStatus, MeetingProvider } from "@/types/database";

const PROVIDER_LABEL: Record<MeetingProvider, string> = {
  zoom: "Join via Zoom",
  google_meet: "Join via Google Meet",
};

const ATTENDANCE_STYLES: Record<AttendanceStatus, string> = {
  present: "bg-emerald-500/10 text-emerald-300",
  late: "bg-amber-500/10 text-amber-300",
  absent: "bg-red-500/10 text-red-300",
};

function hasPassed(isoDate: string) {
  return new Date(isoDate).getTime() < Date.now();
}

export function ClassSessionCard({
  title,
  courseTitle,
  scheduledAt,
  meetingProvider,
  meetingUrl,
  recordingUrl,
  attendanceStatus,
}: {
  title: string;
  courseTitle: string;
  scheduledAt: string;
  meetingProvider: MeetingProvider | null;
  meetingUrl: string | null;
  recordingUrl: string | null;
  attendanceStatus: AttendanceStatus | null;
}) {
  const isPast = hasPassed(scheduledAt);

  return (
    <div className="glass flex flex-col gap-3 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-muted-foreground">{courseTitle}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {new Date(scheduledAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
        </p>
        {attendanceStatus && (
          <Badge className={`mt-2 gap-1 ${ATTENDANCE_STYLES[attendanceStatus]}`}>
            {attendanceStatus === "present" ? (
              <CheckCircle2 className="h-3 w-3" />
            ) : attendanceStatus === "absent" ? (
              <XCircle className="h-3 w-3" />
            ) : null}
            {attendanceStatus}
          </Badge>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {recordingUrl && (
          <Button asChild size="sm" variant="outline" className="border-white/15">
            <a href={recordingUrl} target="_blank" rel="noreferrer noopener">
              <PlayCircle className="h-4 w-4" /> Recording
            </a>
          </Button>
        )}
        {meetingUrl ? (
          <Button
            asChild
            size="sm"
            className="bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:opacity-90"
          >
            <a href={meetingUrl} target="_blank" rel="noreferrer noopener">
              <Video className="h-4 w-4" /> {meetingProvider ? PROVIDER_LABEL[meetingProvider] : "Join Session"}
            </a>
          </Button>
        ) : (
          <Button size="sm" disabled variant="outline" className="border-white/10 text-muted-foreground">
            <Video className="h-4 w-4" /> {isPast ? "Session Ended" : "Link Not Yet Available"}
          </Button>
        )}
      </div>
    </div>
  );
}
