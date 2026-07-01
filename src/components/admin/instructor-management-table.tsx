"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import { assignInstructorToCourse } from "@/app/admin/instructors/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export type InstructorRow = {
  id: string;
  fullName: string;
  email: string | null;
  assignedCourseTitles: string[];
};

export type CourseOption = { id: string; title: string };

export function InstructorManagementTable({
  instructors,
  courses,
}: {
  instructors: InstructorRow[];
  courses: CourseOption[];
}) {
  const router = useRouter();
  const [assigningTo, setAssigningTo] = useState<InstructorRow | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  async function handleAssign() {
    if (!assigningTo || !selectedCourse) return;
    setSubmitting(true);
    await assignInstructorToCourse(assigningTo.id, selectedCourse);
    setSubmitting(false);
    setAssigningTo(null);
    setSelectedCourse("");
    router.refresh();
  }

  return (
    <div className="glass flex flex-col gap-4 rounded-2xl p-6">
      <Table>
        <TableHeader>
          <TableRow className="border-white/10 hover:bg-transparent">
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Assigned Courses</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {instructors.map((instructor) => (
            <TableRow key={instructor.id} className="border-white/5">
              <TableCell className="font-medium">{instructor.fullName}</TableCell>
              <TableCell className="text-muted-foreground">{instructor.email ?? "—"}</TableCell>
              <TableCell>
                {instructor.assignedCourseTitles.length === 0 ? (
                  <span className="text-xs text-muted-foreground">No courses assigned</span>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {instructor.assignedCourseTitles.map((title) => (
                      <Badge key={title} variant="secondary">
                        {title}
                      </Badge>
                    ))}
                  </div>
                )}
              </TableCell>
              <TableCell>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-white/15"
                  onClick={() => setAssigningTo(instructor)}
                >
                  <Plus className="h-4 w-4" /> Assign Course
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={assigningTo !== null} onOpenChange={(open) => !open && setAssigningTo(null)}>
        <DialogContent className="glass-strong border-white/10 sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Assign {assigningTo?.fullName} to a Course</DialogTitle>
          </DialogHeader>
          <Select value={selectedCourse} onValueChange={setSelectedCourse}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select a course" />
            </SelectTrigger>
            <SelectContent>
              {courses.map((course) => (
                <SelectItem key={course.id} value={course.id}>
                  {course.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <DialogFooter>
            <Button variant="outline" className="border-white/15" onClick={() => setAssigningTo(null)}>
              Cancel
            </Button>
            <Button
              disabled={!selectedCourse || submitting}
              onClick={handleAssign}
              className="bg-gradient-to-r from-violet-400 to-blue-500 text-slate-950 hover:opacity-90"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Assign"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
