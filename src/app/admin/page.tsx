import { Award, ClipboardCheck, CreditCard, GraduationCap, LifeBuoy, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { AdminStatCard } from "@/components/admin/admin-stat-card";
import { EnrollmentChart, type EnrollmentDatum } from "@/components/admin/enrollment-chart";
import { PendingAdmissionsList, type PendingAdmission } from "@/components/admin/pending-admissions-list";
import { RecentAuditLog, type AuditLogEntry } from "@/components/admin/recent-audit-log";

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const [
    { count: studentCount },
    { count: instructorCount },
    { count: courseCount },
    { count: pendingAdmissionsCount },
    { count: openTicketsCount },
    { data: payments },
    { data: pendingAdmissions },
    { data: auditLogs },
    { data: enrollments },
  ] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "student"),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "instructor"),
    supabase.from("courses").select("id", { count: "exact", head: true }),
    supabase
      .from("admission_applications")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase
      .from("support_tickets")
      .select("id", { count: "exact", head: true })
      .in("status", ["open", "in_progress"]),
    supabase.from("payments").select("amount").eq("status", "succeeded"),
    supabase
      .from("admission_applications")
      .select("id, user_id, program, submitted_at")
      .eq("status", "pending")
      .order("submitted_at", { ascending: false })
      .limit(5),
    supabase
      .from("audit_logs")
      .select("id, actor_id, action, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase.from("enrollments").select("offering_id"),
  ]);

  const totalRevenue = (payments ?? []).reduce((sum, p) => sum + Number(p.amount), 0);

  // Resolve applicant names for pending admissions.
  const admissionUserIds = [...new Set((pendingAdmissions ?? []).map((a) => a.user_id))];
  const { data: admissionProfiles } =
    admissionUserIds.length > 0
      ? await supabase.from("profiles").select("id, full_name").in("id", admissionUserIds)
      : { data: [] };
  const admissionNameById = new Map((admissionProfiles ?? []).map((p) => [p.id, p.full_name]));

  const pendingAdmissionItems: PendingAdmission[] = (pendingAdmissions ?? []).map((a) => ({
    id: a.id,
    applicantName: admissionNameById.get(a.user_id) ?? "Unknown Applicant",
    program: a.program,
    submittedAt: a.submitted_at,
  }));

  // Resolve actor names for audit log entries.
  const actorIds = [...new Set((auditLogs ?? []).map((l) => l.actor_id).filter((id): id is string => Boolean(id)))];
  const { data: actorProfiles } =
    actorIds.length > 0 ? await supabase.from("profiles").select("id, full_name").in("id", actorIds) : { data: [] };
  const actorNameById = new Map((actorProfiles ?? []).map((p) => [p.id, p.full_name]));

  const auditLogEntries: AuditLogEntry[] = (auditLogs ?? []).map((log) => ({
    id: log.id,
    actorName: log.actor_id ? (actorNameById.get(log.actor_id) ?? "Unknown") : "System",
    action: log.action,
    createdAt: log.created_at,
  }));

  // Enrollment count by course, for the chart.
  const offeringIds = [...new Set((enrollments ?? []).map((e) => e.offering_id))];
  const { data: offerings } =
    offeringIds.length > 0 ? await supabase.from("course_offerings").select("id, course_id").in("id", offeringIds) : { data: [] };
  const courseIds = [...new Set((offerings ?? []).map((o) => o.course_id))];
  const { data: courses } =
    courseIds.length > 0 ? await supabase.from("courses").select("id, title").in("id", courseIds) : { data: [] };
  const courseTitleById = new Map((courses ?? []).map((c) => [c.id, c.title]));
  const offeringToCourseTitle = new Map((offerings ?? []).map((o) => [o.id, courseTitleById.get(o.course_id) ?? "Course"]));

  const enrollmentCounts = new Map<string, number>();
  for (const e of enrollments ?? []) {
    const title = offeringToCourseTitle.get(e.offering_id) ?? "Course";
    enrollmentCounts.set(title, (enrollmentCounts.get(title) ?? 0) + 1);
  }
  const chartData: EnrollmentDatum[] = [...enrollmentCounts.entries()].map(([course, students]) => ({
    course,
    students,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-xl font-bold">Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground">An org-wide overview of CyberDefend Africa Academy.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AdminStatCard icon={Users} label="Students" value={studentCount ?? 0} />
        <AdminStatCard icon={GraduationCap} label="Instructors" value={instructorCount ?? 0} />
        <AdminStatCard icon={Award} label="Courses" value={courseCount ?? 0} />
        <AdminStatCard icon={CreditCard} label="Total Revenue" value={`$${totalRevenue.toFixed(2)}`} />
        <AdminStatCard icon={ClipboardCheck} label="Pending Admissions" value={pendingAdmissionsCount ?? 0} />
        <AdminStatCard icon={LifeBuoy} label="Open Support Tickets" value={openTicketsCount ?? 0} />
      </div>

      <EnrollmentChart data={chartData} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <PendingAdmissionsList admissions={pendingAdmissionItems} />
        <RecentAuditLog entries={auditLogEntries} />
      </div>
    </div>
  );
}
