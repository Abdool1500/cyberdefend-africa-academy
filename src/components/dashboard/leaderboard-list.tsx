import { Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LeaderboardRow } from "@/types/database";

export function LeaderboardList({ rows, currentUserId }: { rows: LeaderboardRow[]; currentUserId: string }) {
  return (
    <div className="glass flex flex-col gap-4 rounded-2xl p-6">
      <div className="flex items-center gap-2">
        <Trophy className="h-5 w-5 text-cyan-400" />
        <h2 className="font-heading text-base font-semibold">Leaderboard</h2>
      </div>
      <ol className="flex flex-col gap-2">
        {rows.map((row, index) => (
          <li
            key={row.user_id}
            className={cn(
              "flex items-center justify-between rounded-xl border p-3",
              row.user_id === currentUserId ? "border-cyan-400/40 bg-cyan-500/5" : "border-white/10",
            )}
          >
            <div className="flex items-center gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/5 text-xs font-bold text-muted-foreground">
                {index + 1}
              </span>
              <span className="text-sm font-medium">
                {row.full_name}
                {row.user_id === currentUserId && <span className="ml-1.5 text-xs text-cyan-400">(you)</span>}
              </span>
            </div>
            <span className="text-sm font-bold text-cyan-300">{row.total_points} pts</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
