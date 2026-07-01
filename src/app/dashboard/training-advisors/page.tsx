import { Users } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { AdvisorCard } from "@/components/dashboard/advisor-card";
import { MeetingScheduler } from "@/components/dashboard/meeting-scheduler";
import { Button } from "@/components/ui/button";

export default async function TrainingAdvisorsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: assignment } = await supabase
    .from("advisor_assignments")
    .select("advisor_id")
    .eq("student_id", user!.id)
    .maybeSingle();

  const header = (
    <div className="flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
        <Users className="h-5 w-5" />
      </div>
      <div>
        <h1 className="font-heading text-xl font-bold">Training Advisors</h1>
        <p className="text-sm text-muted-foreground">Your assigned mentor, office hours, and meeting requests.</p>
      </div>
    </div>
  );

  if (!assignment) {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <div className="glass flex flex-col items-center gap-3 rounded-2xl p-10 text-center">
          <p className="text-sm text-muted-foreground">
            You don&apos;t have an advisor assigned yet. Reach out to Support Center if you believe this is a
            mistake.
          </p>
          <Button asChild variant="outline" className="border-white/15">
            <Link href="/dashboard/support-center">Go to Support Center</Link>
          </Button>
        </div>
      </div>
    );
  }

  const [{ data: advisor }, { data: meetings }] = await Promise.all([
    supabase.from("advisors").select("instructor_id, bio, office_hours").eq("id", assignment.advisor_id).single(),
    supabase
      .from("advisor_meetings")
      .select("id, student_id, advisor_id, proposed_at, note, status, created_at")
      .eq("student_id", user!.id)
      .order("proposed_at", { ascending: false }),
  ]);

  const { data: advisorProfile } = advisor
    ? await supabase
        .from("profiles")
        .select("full_name, email, avatar_url, professional_title")
        .eq("id", advisor.instructor_id)
        .single()
    : { data: null };

  return (
    <div className="flex flex-col gap-6">
      {header}
      <AdvisorCard
        fullName={advisorProfile?.full_name ?? "Advisor"}
        email={advisorProfile?.email ?? null}
        professionalTitle={advisorProfile?.professional_title ?? null}
        avatarUrl={advisorProfile?.avatar_url ?? null}
        bio={advisor?.bio ?? null}
        officeHours={advisor?.office_hours ?? null}
      />
      <MeetingScheduler studentId={user!.id} advisorId={assignment.advisor_id} meetings={meetings ?? []} />
    </div>
  );
}
