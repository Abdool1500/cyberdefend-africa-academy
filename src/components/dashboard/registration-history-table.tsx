import { History } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { EnrollmentStatus } from "@/types/database";

export type RegistrationHistoryRow = {
  id: string;
  courseTitle: string;
  semester: string;
  credits: number;
  status: EnrollmentStatus;
  registeredAt: string;
};

const STATUS_STYLES: Record<EnrollmentStatus, string> = {
  registered: "bg-cyan-500/10 text-cyan-300",
  in_progress: "bg-blue-500/10 text-blue-300",
  completed: "bg-emerald-500/10 text-emerald-300",
  dropped: "bg-red-500/10 text-red-300",
};

export function RegistrationHistoryTable({ rows }: { rows: RegistrationHistoryRow[] }) {
  return (
    <div className="glass flex flex-col gap-4 rounded-2xl p-6">
      <div className="flex items-center gap-2">
        <History className="h-5 w-5 text-cyan-400" />
        <h2 className="font-heading text-base font-semibold">Registration History</h2>
      </div>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">You haven&apos;t registered for any courses yet.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow className="border-white/10 hover:bg-transparent">
              <TableHead>Course</TableHead>
              <TableHead>Semester</TableHead>
              <TableHead>Credits</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Registered</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id} className="border-white/5">
                <TableCell className="font-medium">{row.courseTitle}</TableCell>
                <TableCell className="text-muted-foreground">{row.semester}</TableCell>
                <TableCell className="text-muted-foreground">{row.credits}</TableCell>
                <TableCell>
                  <Badge className={STATUS_STYLES[row.status]}>{row.status.replace("_", " ")}</Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {new Date(row.registeredAt).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
