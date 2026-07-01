import { FlaskConical, Star, Trophy } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { BadgesGrid } from "@/components/dashboard/badges-grid";
import { LeaderboardList } from "@/components/dashboard/leaderboard-list";
import { CertificatesList } from "@/components/dashboard/certificates-list";

export default async function AchievementsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [
    { data: achievements },
    { data: userAchievements },
    { data: leaderboard },
    { data: certificates },
    { count: completedLabs },
  ] = await Promise.all([
    supabase.from("achievements").select("id, title, description, icon, points"),
    supabase.from("user_achievements").select("achievement_id").eq("user_id", user!.id),
    supabase.from("leaderboard").select("user_id, full_name, total_points").limit(10),
    supabase
      .from("certificates")
      .select("id, user_id, offering_id, title, certificate_url, verification_code, issued_at")
      .eq("user_id", user!.id)
      .order("issued_at", { ascending: false }),
    supabase
      .from("lab_submissions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user!.id)
      .eq("status", "graded"),
  ]);

  const earnedIds = new Set((userAchievements ?? []).map((a) => a.achievement_id));
  const currentUserPoints = (leaderboard ?? []).find((row) => row.user_id === user!.id)?.total_points ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
          <Trophy className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold">Achievements</h1>
          <p className="text-sm text-muted-foreground">Badges, certificates, and your standing on the leaderboard.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="glass flex items-center gap-3 rounded-2xl p-5">
          <Star className="h-8 w-8 text-cyan-400" />
          <div>
            <p className="font-heading text-xl font-bold">{currentUserPoints}</p>
            <p className="text-xs text-muted-foreground">Points</p>
          </div>
        </div>
        <div className="glass flex items-center gap-3 rounded-2xl p-5">
          <Trophy className="h-8 w-8 text-cyan-400" />
          <div>
            <p className="font-heading text-xl font-bold">{earnedIds.size}</p>
            <p className="text-xs text-muted-foreground">Badges Earned</p>
          </div>
        </div>
        <div className="glass flex items-center gap-3 rounded-2xl p-5">
          <FlaskConical className="h-8 w-8 text-cyan-400" />
          <div>
            <p className="font-heading text-xl font-bold">{completedLabs ?? 0}</p>
            <p className="text-xs text-muted-foreground">Completed Labs</p>
          </div>
        </div>
      </div>

      <BadgesGrid achievements={achievements ?? []} earnedIds={earnedIds} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <LeaderboardList rows={leaderboard ?? []} currentUserId={user!.id} />
        <CertificatesList certificates={certificates ?? []} />
      </div>
    </div>
  );
}
