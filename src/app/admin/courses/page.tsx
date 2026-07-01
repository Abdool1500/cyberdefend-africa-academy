import { createClient } from "@/lib/supabase/server";
import { CourseManagementView } from "@/components/admin/course-management-view";
import { CourseFormDialog } from "@/components/admin/course-form-dialog";
import type { OfferingFormValues } from "@/components/admin/offering-form-dialog";

export default async function CourseManagementPage() {
  const supabase = await createClient();

  const { data: courses } = await supabase
    .from("courses")
    .select("id, slug, title, tagline, description, duration, level, certificate_name")
    .order("title");

  const courseIds = (courses ?? []).map((c) => c.id);
  const { data: offerings } =
    courseIds.length > 0
      ? await supabase
          .from("course_offerings")
          .select("id, course_id, semester, credits, capacity, status, starts_on, ends_on")
          .in("course_id", courseIds)
          .order("starts_on", { ascending: false })
      : { data: [] };

  const offeringsByCourse = new Map<string, OfferingFormValues[]>();
  for (const o of offerings ?? []) {
    const existing = offeringsByCourse.get(o.course_id) ?? [];
    offeringsByCourse.set(o.course_id, [
      ...existing,
      {
        id: o.id,
        semester: o.semester,
        credits: o.credits,
        capacity: o.capacity,
        status: o.status,
        starts_on: o.starts_on,
        ends_on: o.ends_on,
      },
    ]);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-xl font-bold">Course Management</h1>
          <p className="text-sm text-muted-foreground">{(courses ?? []).length} courses in the catalog.</p>
        </div>
        <CourseFormDialog />
      </div>

      <CourseManagementView courses={courses ?? []} offeringsByCourse={offeringsByCourse} />
    </div>
  );
}
