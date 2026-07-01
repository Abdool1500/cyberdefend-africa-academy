import Link from "next/link";
import { FlaskConical } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { LabCard } from "@/components/dashboard/lab-card";
import { Button } from "@/components/ui/button";

export default async function LabAssignmentPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const header = (
    <div className="flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
        <FlaskConical className="h-5 w-5" />
      </div>
      <div>
        <h1 className="font-heading text-xl font-bold">Lab Assignment</h1>
        <p className="text-sm text-muted-foreground">Access your virtual labs and submit reports.</p>
      </div>
    </div>
  );

  const { data: enrollments } = await supabase.from("enrollments").select("offering_id").eq("user_id", user!.id);
  const offeringIds = [...new Set((enrollments ?? []).map((e) => e.offering_id))];

  if (offeringIds.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <div className="glass flex flex-col items-center gap-3 rounded-2xl p-10 text-center">
          <p className="text-sm text-muted-foreground">Register for a course to access its lab assignments.</p>
          <Button asChild className="bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950">
            <Link href="/dashboard/course-registration">Go to Course Registration</Link>
          </Button>
        </div>
      </div>
    );
  }

  const { data: labs } = await supabase
    .from("labs")
    .select("id, title, environment, instructions, vm_access_url")
    .in("offering_id", offeringIds);

  const labIds = (labs ?? []).map((l) => l.id);
  const { data: submissions } =
    labIds.length > 0
      ? await supabase
          .from("lab_submissions")
          .select("lab_id, status, report_url, grade, feedback")
          .eq("user_id", user!.id)
          .in("lab_id", labIds)
      : { data: [] };
  const submissionByLab = new Map((submissions ?? []).map((s) => [s.lab_id, s]));

  return (
    <div className="flex flex-col gap-6">
      {header}
      <div className="flex flex-col gap-3">
        {(labs ?? []).length === 0 ? (
          <p className="glass rounded-2xl p-6 text-center text-sm text-muted-foreground">
            No lab assignments have been published for your courses yet.
          </p>
        ) : (
          labs!.map((lab) => {
            const submission = submissionByLab.get(lab.id);
            return (
              <LabCard
                key={lab.id}
                userId={user!.id}
                lab={{
                  id: lab.id,
                  title: lab.title,
                  environment: lab.environment,
                  instructions: lab.instructions,
                  vmAccessUrl: lab.vm_access_url,
                  status: submission?.status ?? "not_started",
                  reportPath: submission?.report_url ?? null,
                  grade: submission?.grade ?? null,
                  feedback: submission?.feedback ?? null,
                }}
              />
            );
          })
        )}
      </div>
    </div>
  );
}
