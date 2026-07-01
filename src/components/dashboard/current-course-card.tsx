import Link from "next/link";
import { BookOpenCheck } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";

export type CurrentCourse = {
  title: string;
  semester: string;
  status: string;
  progress: number;
};

export function CurrentCourseCard({ course }: { course: CurrentCourse | null }) {
  if (!course) {
    return (
      <div className="glass flex flex-col items-start gap-3 rounded-2xl p-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
          <BookOpenCheck className="h-5 w-5" />
        </div>
        <h2 className="font-heading text-base font-semibold">No Active Course</h2>
        <p className="text-sm text-muted-foreground">
          You&apos;re not registered for any course yet. Head to Course Registration to get started.
        </p>
        <Button asChild size="sm" className="bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950">
          <Link href="/dashboard/course-registration">Register Now</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="glass flex flex-col gap-4 rounded-2xl p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
            <BookOpenCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-heading text-base font-semibold">{course.title}</h2>
            <p className="text-xs text-muted-foreground">{course.semester}</p>
          </div>
        </div>
        <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300 capitalize">
          {course.status.replace("_", " ")}
        </span>
      </div>
      <div>
        <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
          <span>Progress</span>
          <span>{course.progress}%</span>
        </div>
        <Progress value={course.progress} className="h-2" />
      </div>
      <Button asChild variant="outline" size="sm" className="w-fit border-white/15">
        <Link href="/dashboard/virtual-classroom">Continue Learning</Link>
      </Button>
    </div>
  );
}
