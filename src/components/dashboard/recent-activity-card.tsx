import { Activity, Bell, BookOpenCheck } from "lucide-react";

export type ActivityEntry = {
  id: string;
  label: string;
  timestamp: string;
  kind: "enrollment" | "notification";
};

export function RecentActivityCard({ entries }: { entries: ActivityEntry[] }) {
  return (
    <div className="glass flex flex-col gap-4 rounded-2xl p-6">
      <div className="flex items-center gap-2">
        <Activity className="h-5 w-5 text-cyan-400" />
        <h2 className="font-heading text-base font-semibold">Recent Activity</h2>
      </div>

      {entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">No activity yet — it&apos;ll show up here as you go.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {entries.map((entry) => (
            <li key={entry.id} className="flex items-start gap-3">
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/5 text-cyan-400">
                {entry.kind === "enrollment" ? (
                  <BookOpenCheck className="h-3.5 w-3.5" />
                ) : (
                  <Bell className="h-3.5 w-3.5" />
                )}
              </div>
              <div>
                <p className="text-sm">{entry.label}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(entry.timestamp).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
