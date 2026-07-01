"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Plus } from "lucide-react";
import { upsertCourse } from "@/app/admin/courses/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";

export type CourseFormValues = {
  id: string;
  slug: string;
  title: string;
  tagline: string | null;
  description: string | null;
  duration: string | null;
  level: string | null;
  certificate_name: string | null;
};

export function CourseFormDialog({ course }: { course?: CourseFormValues }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isEdit = Boolean(course);

  async function handleSubmit(formData: FormData) {
    setSubmitting(true);
    setError(null);
    const result = await upsertCourse(course?.id ?? null, formData);
    setSubmitting(false);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setOpen(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {isEdit ? (
          <Button size="sm" variant="outline" className="border-white/15">
            <Pencil className="h-4 w-4" /> Edit
          </Button>
        ) : (
          <Button className="bg-gradient-to-r from-violet-400 to-blue-500 text-slate-950 hover:opacity-90">
            <Plus className="h-4 w-4" /> Add Course
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="glass-strong border-white/10 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? `Edit ${course?.title}` : "Add Course"}</DialogTitle>
        </DialogHeader>
        <form action={handleSubmit} className="flex flex-col gap-4">
          {error && (
            <Alert variant="destructive" className="border-red-500/30 bg-red-500/10 text-red-300">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="slug">Slug</Label>
              <Input id="slug" name="slug" defaultValue={course?.slug} placeholder="ethical-hacking" required />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" defaultValue={course?.title} required />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="tagline">Tagline</Label>
            <Input id="tagline" name="tagline" defaultValue={course?.tagline ?? ""} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="description">Description</Label>
            <textarea
              id="description"
              name="description"
              defaultValue={course?.description ?? ""}
              rows={3}
              className="rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="duration">Duration</Label>
              <Input id="duration" name="duration" defaultValue={course?.duration ?? ""} placeholder="6 Months" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="level">Level</Label>
              <Input id="level" name="level" defaultValue={course?.level ?? ""} placeholder="Beginner" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="certificateName">Certificate</Label>
              <Input id="certificateName" name="certificateName" defaultValue={course?.certificate_name ?? ""} />
            </div>
          </div>
          <Button
            type="submit"
            disabled={submitting}
            className="w-fit bg-gradient-to-r from-violet-400 to-blue-500 text-slate-950 hover:opacity-90"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : isEdit ? "Save Changes" : "Create Course"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
