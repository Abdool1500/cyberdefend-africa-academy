import { Award } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { IssueCertificateDialog } from "@/components/admin/issue-certificate-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function CertificatesPage() {
  const supabase = await createClient();

  const [{ data: certificates }, { data: students }, { data: offerings }] = await Promise.all([
    supabase
      .from("certificates")
      .select("id, user_id, title, verification_code, issued_at")
      .order("issued_at", { ascending: false }),
    supabase.from("profiles").select("id, full_name").eq("role", "student").order("full_name"),
    supabase.from("course_offerings").select("id, semester, course_id"),
  ]);

  const userIds = [...new Set((certificates ?? []).map((c) => c.user_id))];
  const { data: profiles } =
    userIds.length > 0 ? await supabase.from("profiles").select("id, full_name").in("id", userIds) : { data: [] };
  const nameById = new Map((profiles ?? []).map((p) => [p.id, p.full_name]));

  const courseIds = [...new Set((offerings ?? []).map((o) => o.course_id))];
  const { data: courses } =
    courseIds.length > 0 ? await supabase.from("courses").select("id, title").in("id", courseIds) : { data: [] };
  const courseTitleById = new Map((courses ?? []).map((c) => [c.id, c.title]));

  const offeringOptions = (offerings ?? []).map((o) => ({
    id: o.id,
    label: `${courseTitleById.get(o.course_id) ?? "Course"} — ${o.semester}`,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-heading text-xl font-bold">Certificates</h1>
            <p className="text-sm text-muted-foreground">{(certificates ?? []).length} certificates issued.</p>
          </div>
        </div>
        <IssueCertificateDialog
          students={(students ?? []).map((s) => ({ id: s.id, fullName: s.full_name }))}
          offerings={offeringOptions}
        />
      </div>

      <div className="glass rounded-2xl p-6">
        {(certificates ?? []).length === 0 ? (
          <p className="text-center text-sm text-muted-foreground">No certificates issued yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-transparent">
                <TableHead>Student</TableHead>
                <TableHead>Certificate</TableHead>
                <TableHead>Verification Code</TableHead>
                <TableHead>Issued</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {certificates!.map((certificate) => (
                <TableRow key={certificate.id} className="border-white/5">
                  <TableCell className="font-medium">{nameById.get(certificate.user_id) ?? "Unknown"}</TableCell>
                  <TableCell className="text-muted-foreground">{certificate.title}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {certificate.verification_code}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(certificate.issued_at).toLocaleDateString(undefined, { dateStyle: "medium" })}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
