import { Award, BookOpenCheck, CheckCircle2, LayoutList } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CertificatesList } from "@/components/dashboard/certificates-list";
import type { EnrollmentStatus } from "@/types/database";

const STATUS_STYLES: Record<EnrollmentStatus, string> = {
  registered: "bg-cyan-500/10 text-cyan-300",
  in_progress: "bg-blue-500/10 text-blue-300",
  completed: "bg-emerald-500/10 text-emerald-300",
  dropped: "bg-red-500/10 text-red-300",
};

export default async function CourseAllocationPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: enrollments } = await supabase
    .from("enrollments")
    .select("id, status, progress, registered_at, offering_id")
    .eq("user_id", user!.id)
    .order("registered_at", { ascending: false });

  const offeringIds = [...new Set((enrollments ?? []).map((e) => e.offering_id))];
  const { data: offerings } =
    offeringIds.length > 0
      ? await supabase.from("course_offerings").select("id, semester, course_id").in("id", offeringIds)
      : { data: [] };
  const courseIds = [...new Set((offerings ?? []).map((o) => o.course_id))];
  const { data: courses } =
    courseIds.length > 0 ? await supabase.from("courses").select("id, title").in("id", courseIds) : { data: [] };
  const { data: certificates } = await supabase
    .from("certificates")
    .select("id, user_id, offering_id, title, certificate_url, verification_code, issued_at")
    .eq("user_id", user!.id)
    .order("issued_at", { ascending: false });

  const courseById = new Map((courses ?? []).map((c) => [c.id, c.title]));
  const offeringById = new Map((offerings ?? []).map((o) => [o.id, o]));

  const items = (enrollments ?? []).map((e) => {
    const offering = offeringById.get(e.offering_id);
    return {
      id: e.id,
      courseTitle: offering ? (courseById.get(offering.course_id) ?? "Course") : "Course",
      semester: offering?.semester ?? "",
      status: e.status,
      progress: Number(e.progress),
    };
  });

  const registeredCount = items.length;
  const completedCount = items.filter((i) => i.status === "completed").length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
          <LayoutList className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold">Course Allocation</h1>
          <p className="text-sm text-muted-foreground">An overview of your registered and completed courses.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="glass flex items-center gap-3 rounded-2xl p-5">
          <BookOpenCheck className="h-8 w-8 text-cyan-400" />
          <div>
            <p className="font-heading text-xl font-bold">{registeredCount}</p>
            <p className="text-xs text-muted-foreground">Registered Courses</p>
          </div>
        </div>
        <div className="glass flex items-center gap-3 rounded-2xl p-5">
          <CheckCircle2 className="h-8 w-8 text-cyan-400" />
          <div>
            <p className="font-heading text-xl font-bold">{completedCount}</p>
            <p className="text-xs text-muted-foreground">Completed Courses</p>
          </div>
        </div>
        <div className="glass flex items-center gap-3 rounded-2xl p-5">
          <Award className="h-8 w-8 text-cyan-400" />
          <div>
            <p className="font-heading text-xl font-bold">{(certificates ?? []).length}</p>
            <p className="text-xs text-muted-foreground">Certificates</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {items.length === 0 ? (
          <p className="glass rounded-2xl p-6 text-center text-sm text-muted-foreground">
            You&apos;re not registered for any courses yet.
          </p>
        ) : (
          items.map((item) => (
            <div key={item.id} className="glass flex flex-col gap-3 rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{item.courseTitle}</p>
                  <p className="text-xs text-muted-foreground">{item.semester}</p>
                </div>
                <Badge className={STATUS_STYLES[item.status]}>{item.status.replace("_", " ")}</Badge>
              </div>
              <Progress value={item.progress} className="h-2" />
            </div>
          ))
        )}
      </div>

      <CertificatesList certificates={certificates ?? []} />
    </div>
  );
}
