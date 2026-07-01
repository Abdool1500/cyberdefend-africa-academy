import { createClient } from "@/lib/supabase/server";
import { AdmissionsTable, type AdmissionRow } from "@/components/admin/admissions-table";

export default async function AdmissionsPage() {
  const supabase = await createClient();

  const { data: applications } = await supabase
    .from("admission_applications")
    .select("id, user_id, program, status, submitted_at")
    .order("submitted_at", { ascending: false });

  const userIds = [...new Set((applications ?? []).map((a) => a.user_id))];
  const { data: profiles } =
    userIds.length > 0 ? await supabase.from("profiles").select("id, full_name").in("id", userIds) : { data: [] };
  const nameById = new Map((profiles ?? []).map((p) => [p.id, p.full_name]));

  const rows: AdmissionRow[] = (applications ?? []).map((a) => ({
    id: a.id,
    applicantName: nameById.get(a.user_id) ?? "Unknown Applicant",
    program: a.program,
    status: a.status,
    submittedAt: a.submitted_at,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-xl font-bold">Admissions</h1>
        <p className="text-sm text-muted-foreground">Review and approve student admission applications.</p>
      </div>

      <AdmissionsTable applications={rows} />
    </div>
  );
}
