import { BookOpenCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CourseFormDialog, type CourseFormValues } from "@/components/admin/course-form-dialog";
import { OfferingFormDialog, type OfferingFormValues } from "@/components/admin/offering-form-dialog";

const STATUS_STYLES: Record<string, string> = {
  open: "bg-emerald-500/10 text-emerald-300",
  closed: "bg-white/10 text-muted-foreground",
  in_progress: "bg-blue-500/10 text-blue-300",
  completed: "bg-violet-500/10 text-violet-300",
};

export function CourseManagementView({
  courses,
  offeringsByCourse,
}: {
  courses: CourseFormValues[];
  offeringsByCourse: Map<string, OfferingFormValues[]>;
}) {
  return (
    <div className="flex flex-col gap-4">
      {courses.map((course) => (
        <div key={course.id} className="glass flex flex-col gap-4 rounded-2xl p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/10 text-violet-300">
                <BookOpenCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="font-heading text-base font-semibold">{course.title}</p>
                <p className="text-xs text-muted-foreground">{course.tagline}</p>
              </div>
            </div>
            <CourseFormDialog course={course} />
          </div>

          <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
            {course.duration && <span>{course.duration}</span>}
            {course.level && <span>&middot; {course.level}</span>}
          </div>

          <div className="flex flex-col gap-2 rounded-xl border border-white/10 p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">Offerings</p>
              <OfferingFormDialog courseId={course.id} />
            </div>
            {(offeringsByCourse.get(course.id) ?? []).length === 0 ? (
              <p className="text-xs text-muted-foreground">No offerings yet.</p>
            ) : (
              (offeringsByCourse.get(course.id) ?? []).map((offering) => (
                <div key={offering.id} className="flex items-center justify-between rounded-lg bg-white/5 p-2.5">
                  <div className="flex items-center gap-3 text-xs">
                    <span className="font-medium text-foreground">{offering.semester}</span>
                    <span className="text-muted-foreground">{offering.credits} credits</span>
                    {offering.capacity && <span className="text-muted-foreground">Cap {offering.capacity}</span>}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={STATUS_STYLES[offering.status]}>{offering.status.replace("_", " ")}</Badge>
                    <OfferingFormDialog courseId={course.id} offering={offering} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
