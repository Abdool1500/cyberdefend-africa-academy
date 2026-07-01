"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

type EnrollmentDetail = {
  id: string;
  courseTitle: string;
  semester: string;
  status: string;
  progress: number;
};

export function StudentDetailDialog({
  studentId,
  studentName,
  trigger,
}: {
  studentId: string;
  studentName: string;
  trigger: React.ReactNode;
}) {
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [enrollments, setEnrollments] = useState<EnrollmentDetail[] | null>(null);
  const [certificateCount, setCertificateCount] = useState(0);

  async function loadDetail() {
    setLoading(true);
    const [{ data: enrollmentRows }, { count }] = await Promise.all([
      supabase
        .from("enrollments")
        .select("id, status, progress, offering_id")
        .eq("user_id", studentId),
      supabase.from("certificates").select("id", { count: "exact", head: true }).eq("user_id", studentId),
    ]);

    const offeringIds = [...new Set((enrollmentRows ?? []).map((e) => e.offering_id))];
    const { data: offerings } =
      offeringIds.length > 0
        ? await supabase.from("course_offerings").select("id, semester, course_id").in("id", offeringIds)
        : { data: [] };
    const courseIds = [...new Set((offerings ?? []).map((o) => o.course_id))];
    const { data: courses } =
      courseIds.length > 0 ? await supabase.from("courses").select("id, title").in("id", courseIds) : { data: [] };
    const courseTitleById = new Map((courses ?? []).map((c) => [c.id, c.title]));
    const offeringById = new Map((offerings ?? []).map((o) => [o.id, o]));

    setEnrollments(
      (enrollmentRows ?? []).map((e) => {
        const offering = offeringById.get(e.offering_id);
        return {
          id: e.id,
          courseTitle: offering ? (courseTitleById.get(offering.course_id) ?? "Course") : "Course",
          semester: offering?.semester ?? "",
          status: e.status,
          progress: Number(e.progress),
        };
      }),
    );
    setCertificateCount(count ?? 0);
    setLoading(false);
  }

  return (
    <Dialog onOpenChange={(open) => open && !enrollments && loadDetail()}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="glass-strong border-white/10 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{studentName}</DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-violet-300" />
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <Badge className="w-fit bg-violet-500/10 text-violet-300">{certificateCount} certificate(s) earned</Badge>
            <div className="flex flex-col gap-3">
              {(enrollments ?? []).length === 0 ? (
                <p className="text-sm text-muted-foreground">No course enrollments yet.</p>
              ) : (
                enrollments!.map((enrollment) => (
                  <div key={enrollment.id} className="rounded-xl border border-white/10 p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">{enrollment.courseTitle}</p>
                      <span className="text-xs text-muted-foreground capitalize">
                        {enrollment.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">{enrollment.semester}</p>
                    <Progress value={enrollment.progress} className="mt-2 h-1.5" />
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
