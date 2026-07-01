import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { AttendanceStatus } from "@/types/database";

export type AttendanceHistoryRow = {
  id: string;
  sessionTitle: string;
  courseTitle: string;
  scheduledAt: string;
  status: AttendanceStatus;
  method: "qr" | "manual";
};

const STATUS_ICON: Record<AttendanceStatus, typeof CheckCircle2> = {
  present: CheckCircle2,
  late: Clock,
  absent: XCircle,
};

const STATUS_STYLES: Record<AttendanceStatus, string> = {
  present: "text-emerald-400",
  late: "text-amber-400",
  absent: "text-red-400",
};

export function AttendanceHistory({
  rows,
  percentage,
}: {
  rows: AttendanceHistoryRow[];
  percentage: number;
}) {
  return (
    <div className="glass flex flex-col gap-4 rounded-2xl p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-base font-semibold">Attendance History</h2>
        <span className="text-sm font-bold text-cyan-300">{percentage}% attendance</span>
      </div>
      <Progress value={percentage} className="h-2" />

      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">No attendance records yet.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow className="border-white/10 hover:bg-transparent">
              <TableHead>Session</TableHead>
              <TableHead>Course</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Method</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => {
              const Icon = STATUS_ICON[row.status];
              return (
                <TableRow key={row.id} className="border-white/5">
                  <TableCell className="font-medium">{row.sessionTitle}</TableCell>
                  <TableCell className="text-muted-foreground">{row.courseTitle}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(row.scheduledAt).toLocaleDateString(undefined, { dateStyle: "medium" })}
                  </TableCell>
                  <TableCell>
                    <span className={`flex items-center gap-1.5 capitalize ${STATUS_STYLES[row.status]}`}>
                      <Icon className="h-3.5 w-3.5" /> {row.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground uppercase">{row.method}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
