import { BarChart3 } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export type AttendanceSummaryRow = {
  courseTitle: string;
  semester: string;
  presentCount: number;
  totalCount: number;
};

export function AttendanceSummaryTable({ rows }: { rows: AttendanceSummaryRow[] }) {
  return (
    <div className="glass flex flex-col gap-4 rounded-2xl p-6">
      <div className="flex items-center gap-2">
        <BarChart3 className="h-5 w-5 text-violet-300" />
        <h2 className="font-heading text-base font-semibold">Attendance by Course</h2>
      </div>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">No attendance records yet.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {rows.map((row) => {
            const percentage = row.totalCount > 0 ? Math.round((row.presentCount / row.totalCount) * 100) : 0;
            return (
              <div key={`${row.courseTitle}-${row.semester}`} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">
                    {row.courseTitle} <span className="text-xs text-muted-foreground">({row.semester})</span>
                  </span>
                  <span className="text-muted-foreground">{percentage}%</span>
                </div>
                <Progress value={percentage} className="h-2" />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
