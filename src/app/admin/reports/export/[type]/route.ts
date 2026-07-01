import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { toCsv } from "@/lib/csv";

async function buildEnrollmentsCsv(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data: enrollments } = await supabase
    .from("enrollments")
    .select("user_id, offering_id, status, progress, registered_at");

  const userIds = [...new Set((enrollments ?? []).map((e) => e.user_id))];
  const offeringIds = [...new Set((enrollments ?? []).map((e) => e.offering_id))];
  const [{ data: profiles }, { data: offerings }] = await Promise.all([
    userIds.length > 0 ? supabase.from("profiles").select("id, full_name, email").in("id", userIds) : { data: [] },
    offeringIds.length > 0
      ? supabase.from("course_offerings").select("id, semester, course_id").in("id", offeringIds)
      : { data: [] },
  ]);
  const courseIds = [...new Set((offerings ?? []).map((o) => o.course_id))];
  const { data: courses } =
    courseIds.length > 0 ? await supabase.from("courses").select("id, title").in("id", courseIds) : { data: [] };

  const profileById = new Map((profiles ?? []).map((p) => [p.id, p]));
  const offeringById = new Map((offerings ?? []).map((o) => [o.id, o]));
  const courseTitleById = new Map((courses ?? []).map((c) => [c.id, c.title]));

  const rows = (enrollments ?? []).map((e) => {
    const profile = profileById.get(e.user_id);
    const offering = offeringById.get(e.offering_id);
    return {
      student: profile?.full_name ?? "Unknown",
      email: profile?.email ?? "",
      course: offering ? (courseTitleById.get(offering.course_id) ?? "") : "",
      semester: offering?.semester ?? "",
      status: e.status,
      progress: e.progress,
      registered_at: e.registered_at,
    };
  });

  return toCsv(rows, [
    { key: "student", label: "Student" },
    { key: "email", label: "Email" },
    { key: "course", label: "Course" },
    { key: "semester", label: "Semester" },
    { key: "status", label: "Status" },
    { key: "progress", label: "Progress (%)" },
    { key: "registered_at", label: "Registered At" },
  ]);
}

async function buildRevenueCsv(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data: payments } = await supabase
    .from("payments")
    .select("id, invoice_id, provider, provider_reference, amount, status, paid_at, created_at");

  const invoiceIds = [...new Set((payments ?? []).map((p) => p.invoice_id))];
  const { data: invoices } =
    invoiceIds.length > 0 ? await supabase.from("invoices").select("id, user_id, currency").in("id", invoiceIds) : { data: [] };
  const invoiceById = new Map((invoices ?? []).map((i) => [i.id, i]));
  const userIds = [...new Set((invoices ?? []).map((i) => i.user_id))];
  const { data: profiles } =
    userIds.length > 0 ? await supabase.from("profiles").select("id, full_name").in("id", userIds) : { data: [] };
  const nameById = new Map((profiles ?? []).map((p) => [p.id, p.full_name]));

  const rows = (payments ?? []).map((p) => {
    const invoice = invoiceById.get(p.invoice_id);
    return {
      student: invoice ? (nameById.get(invoice.user_id) ?? "Unknown") : "Unknown",
      provider: p.provider,
      reference: p.provider_reference ?? "",
      amount: p.amount,
      currency: invoice?.currency ?? "USD",
      status: p.status,
      paid_at: p.paid_at ?? "",
    };
  });

  return toCsv(rows, [
    { key: "student", label: "Student" },
    { key: "provider", label: "Provider" },
    { key: "reference", label: "Reference" },
    { key: "amount", label: "Amount" },
    { key: "currency", label: "Currency" },
    { key: "status", label: "Status" },
    { key: "paid_at", label: "Paid At" },
  ]);
}

async function buildAttendanceCsv(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data: records } = await supabase
    .from("attendance_records")
    .select("session_id, user_id, status, method, marked_at");

  const userIds = [...new Set((records ?? []).map((r) => r.user_id))];
  const sessionIds = [...new Set((records ?? []).map((r) => r.session_id))];
  const [{ data: profiles }, { data: sessions }] = await Promise.all([
    userIds.length > 0 ? supabase.from("profiles").select("id, full_name").in("id", userIds) : { data: [] },
    sessionIds.length > 0 ? supabase.from("class_sessions").select("id, title, scheduled_at").in("id", sessionIds) : { data: [] },
  ]);
  const nameById = new Map((profiles ?? []).map((p) => [p.id, p.full_name]));
  const sessionById = new Map((sessions ?? []).map((s) => [s.id, s]));

  const rows = (records ?? []).map((r) => {
    const session = sessionById.get(r.session_id);
    return {
      student: nameById.get(r.user_id) ?? "Unknown",
      session: session?.title ?? "",
      scheduled_at: session?.scheduled_at ?? "",
      status: r.status,
      method: r.method,
      marked_at: r.marked_at,
    };
  });

  return toCsv(rows, [
    { key: "student", label: "Student" },
    { key: "session", label: "Session" },
    { key: "scheduled_at", label: "Scheduled At" },
    { key: "status", label: "Status" },
    { key: "method", label: "Method" },
    { key: "marked_at", label: "Marked At" },
  ]);
}

const BUILDERS: Record<string, (supabase: Awaited<ReturnType<typeof createClient>>) => Promise<string>> = {
  enrollments: buildEnrollmentsCsv,
  revenue: buildRevenueCsv,
  attendance: buildAttendanceCsv,
};

export async function GET(_request: Request, { params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const builder = BUILDERS[type];
  if (!builder) {
    return new NextResponse("Unknown report type.", { status: 404 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }
  // Defense in depth — /admin/* is already role-gated by the proxy, but
  // double-check here too, matching the pattern used by the PDF routes.
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "administrator") {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const csv = await builder(supabase);

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${type}-report.csv"`,
    },
  });
}
