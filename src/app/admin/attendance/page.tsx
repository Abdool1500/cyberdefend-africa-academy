import { createClient } from "@/lib/supabase/server";
import { ManualAttendanceView, type SessionOption } from "@/components/admin/manual-attendance-view";
import { AttendanceSummaryTable, type AttendanceSummaryRow } from "@/components/admin/attendance-summary-table";

export default async function AttendancePage() {
  const supabase = await createClient();

  const { data: sessions } = await supabase
    .from("class_sessions")
    .select("id, offering_id, title, scheduled_at")
    .order("scheduled_at", { ascending: false });

  const offeringIds = [...new Set((sessions ?? []).map((s) => s.offering_id))];
  const { data: offerings } =
    offeringIds.length > 0
      ? await supabase.from("course_offerings").select("id, semester, course_id").in("id", offeringIds)
      : { data: [] };
  const courseIds = [...new Set((offerings ?? []).map((o) => o.course_id))];
  const { data: courses } =
    courseIds.length > 0 ? await supabase.from("courses").select("id, title").in("id", courseIds) : { data: [] };

  const courseTitleById = new Map((courses ?? []).map((c) => [c.id, c.title]));
  const offeringById = new Map((offerings ?? []).map((o) => [o.id, o]));

  const sessionOptions: SessionOption[] = (sessions ?? []).map((s) => {
    const offering = offeringById.get(s.offering_id);
    const courseTitle = offering ? (courseTitleById.get(offering.course_id) ?? "Course") : "Course";
    return {
      id: s.id,
      offeringId: s.offering_id,
      label: `${courseTitle} — ${s.title} (${new Date(s.scheduled_at).toLocaleDateString(undefined, { dateStyle: "medium" })})`,
    };
  });

  // Attendance percentage per offering.
  const sessionIds = (sessions ?? []).map((s) => s.id);
  const { data: attendanceRecords } =
    sessionIds.length > 0
      ? await supabase.from("attendance_records").select("session_id, status").in("session_id", sessionIds)
      : { data: [] };
  const sessionToOffering = new Map((sessions ?? []).map((s) => [s.id, s.offering_id]));

  const summaryByOffering = new Map<string, { present: number; total: number }>();
  for (const record of attendanceRecords ?? []) {
    const offeringId = sessionToOffering.get(record.session_id);
    if (!offeringId) continue;
    const current = summaryByOffering.get(offeringId) ?? { present: 0, total: 0 };
    current.total += 1;
    if (record.status === "present") current.present += 1;
    summaryByOffering.set(offeringId, current);
  }

  const summaryRows: AttendanceSummaryRow[] = [...summaryByOffering.entries()].map(([offeringId, counts]) => {
    const offering = offeringById.get(offeringId);
    const courseTitle = offering ? (courseTitleById.get(offering.course_id) ?? "Course") : "Course";
    return {
      courseTitle,
      semester: offering?.semester ?? "",
      presentCount: counts.present,
      totalCount: counts.total,
    };
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-xl font-bold">Attendance</h1>
        <p className="text-sm text-muted-foreground">Mark manual attendance and review attendance rates.</p>
      </div>

      <ManualAttendanceView sessions={sessionOptions} />
      <AttendanceSummaryTable rows={summaryRows} />
    </div>
  );
}
