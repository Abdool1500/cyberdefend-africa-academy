import { CalendarOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { LeaveRequest } from "@/types/database";

const STATUS_STYLES: Record<LeaveRequest["status"], string> = {
  pending: "bg-amber-500/10 text-amber-300",
  approved: "bg-emerald-500/10 text-emerald-300",
  rejected: "bg-red-500/10 text-red-300",
};

export function LeaveRequestsList({ requests }: { requests: LeaveRequest[] }) {
  return (
    <div className="glass flex flex-col gap-4 rounded-2xl p-6">
      <div className="flex items-center gap-2">
        <CalendarOff className="h-5 w-5 text-cyan-400" />
        <h2 className="font-heading text-base font-semibold">Your Requests</h2>
      </div>
      {requests.length === 0 ? (
        <p className="text-sm text-muted-foreground">You haven&apos;t submitted any leave requests.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {requests.map((request) => (
            <li key={request.id} className="flex flex-col gap-1.5 rounded-xl border border-white/10 p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">
                  {new Date(request.start_date).toLocaleDateString(undefined, { month: "short", day: "numeric" })} –{" "}
                  {new Date(request.end_date).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                </p>
                <Badge className={STATUS_STYLES[request.status]}>{request.status}</Badge>
              </div>
              <p className="text-xs text-muted-foreground">{request.reason}</p>
              {request.reviewed_at && (
                <p className="text-[11px] text-muted-foreground">
                  Reviewed {new Date(request.reviewed_at).toLocaleDateString(undefined, { dateStyle: "medium" })}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
