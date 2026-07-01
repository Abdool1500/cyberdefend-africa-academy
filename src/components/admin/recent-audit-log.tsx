import Link from "next/link";
import { ScrollText } from "lucide-react";
import { Button } from "@/components/ui/button";

export type AuditLogEntry = {
  id: string;
  actorName: string;
  action: string;
  createdAt: string;
};

export function RecentAuditLog({ entries }: { entries: AuditLogEntry[] }) {
  return (
    <div className="glass flex flex-col gap-4 rounded-2xl p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ScrollText className="h-5 w-5 text-violet-300" />
          <h2 className="font-heading text-base font-semibold">Recent Activity</h2>
        </div>
        <Button asChild size="sm" variant="outline" className="border-white/15">
          <Link href="/admin/audit-logs">View All</Link>
        </Button>
      </div>
      {entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">No admin activity recorded yet.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {entries.map((entry) => (
            <li key={entry.id} className="flex items-center justify-between rounded-xl border border-white/10 p-3">
              <div>
                <p className="text-sm font-medium">{entry.action}</p>
                <p className="text-xs text-muted-foreground">{entry.actorName}</p>
              </div>
              <span className="text-xs text-muted-foreground">
                {new Date(entry.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
