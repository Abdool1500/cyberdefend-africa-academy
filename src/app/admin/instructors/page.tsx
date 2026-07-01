import { createClient } from "@/lib/supabase/server";
import { InstructorManagementTable, type InstructorRow } from "@/components/admin/instructor-management-table";

export default async function InstructorManagementPage() {
  const supabase = await createClient();

  const [{ data: instructors }, { data: courses }, { data: assignments }] = await Promise.all([
    supabase.from("profiles").select("id, full_name, email").eq("role", "instructor").order("full_name"),
    supabase.from("courses").select("id, title").order("title"),
    supabase.from("course_instructors").select("instructor_id, course_id"),
  ]);

  const courseTitleById = new Map((courses ?? []).map((c) => [c.id, c.title]));
  const coursesByInstructor = new Map<string, string[]>();
  for (const a of assignments ?? []) {
    const title = courseTitleById.get(a.course_id) ?? "Course";
    const existing = coursesByInstructor.get(a.instructor_id) ?? [];
    coursesByInstructor.set(a.instructor_id, [...existing, title]);
  }

  const rows: InstructorRow[] = (instructors ?? []).map((instructor) => ({
    id: instructor.id,
    fullName: instructor.full_name,
    email: instructor.email,
    assignedCourseTitles: coursesByInstructor.get(instructor.id) ?? [],
  }));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-xl font-bold">Instructor Management</h1>
        <p className="text-sm text-muted-foreground">{rows.length} instructors on staff.</p>
      </div>

      <InstructorManagementTable
        instructors={rows}
        courses={(courses ?? []).map((c) => ({ id: c.id, title: c.title }))}
      />
    </div>
  );
}
