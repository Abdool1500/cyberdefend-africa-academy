import { createClient } from "@/lib/supabase/server";
import { StudentManagementTable, type StudentRow } from "@/components/admin/student-management-table";

export default async function StudentManagementPage() {
  const supabase = await createClient();

  const { data: students } = await supabase
    .from("profiles")
    .select("id, full_name, email, created_at")
    .eq("role", "student")
    .order("created_at", { ascending: false });

  const studentIds = (students ?? []).map((s) => s.id);
  const { data: enrollments } =
    studentIds.length > 0 ? await supabase.from("enrollments").select("user_id").in("user_id", studentIds) : { data: [] };

  const enrollmentCountByStudent = new Map<string, number>();
  for (const e of enrollments ?? []) {
    enrollmentCountByStudent.set(e.user_id, (enrollmentCountByStudent.get(e.user_id) ?? 0) + 1);
  }

  const rows: StudentRow[] = (students ?? []).map((s) => ({
    id: s.id,
    fullName: s.full_name,
    email: s.email,
    enrollmentCount: enrollmentCountByStudent.get(s.id) ?? 0,
    joinedAt: s.created_at,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-xl font-bold">Student Management</h1>
        <p className="text-sm text-muted-foreground">{rows.length} registered students.</p>
      </div>

      <StudentManagementTable students={rows} />
    </div>
  );
}
