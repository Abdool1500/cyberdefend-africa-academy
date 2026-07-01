import { Award, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Achievement } from "@/types/database";

export function BadgesGrid({
  achievements,
  earnedIds,
}: {
  achievements: Achievement[];
  earnedIds: Set<string>;
}) {
  return (
    <div className="glass flex flex-col gap-4 rounded-2xl p-6">
      <div className="flex items-center gap-2">
        <Award className="h-5 w-5 text-cyan-400" />
        <h2 className="font-heading text-base font-semibold">Badges</h2>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {achievements.map((achievement) => {
          const earned = earnedIds.has(achievement.id);
          return (
            <div
              key={achievement.id}
              className={cn(
                "flex flex-col items-center gap-2 rounded-xl border p-4 text-center",
                earned ? "border-cyan-400/40 bg-cyan-500/5" : "border-white/10 opacity-50",
              )}
            >
              <div
                className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-full",
                  earned ? "bg-cyan-500/20 text-cyan-300" : "bg-white/5 text-muted-foreground",
                )}
              >
                {earned ? <Award className="h-6 w-6" /> : <Lock className="h-5 w-5" />}
              </div>
              <p className="text-xs font-medium">{achievement.title}</p>
              <p className="text-[10px] text-muted-foreground">{achievement.points} pts</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
