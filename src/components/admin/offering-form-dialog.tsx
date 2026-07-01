"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Plus } from "lucide-react";
import { upsertOffering } from "@/app/admin/courses/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { CourseOfferingStatus } from "@/types/database";

export type OfferingFormValues = {
  id: string;
  semester: string;
  credits: number;
  capacity: number | null;
  status: CourseOfferingStatus;
  starts_on: string | null;
  ends_on: string | null;
};

export function OfferingFormDialog({
  courseId,
  offering,
}: {
  courseId: string;
  offering?: OfferingFormValues;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isEdit = Boolean(offering);

  async function handleSubmit(formData: FormData) {
    setSubmitting(true);
    setError(null);
    const result = await upsertOffering(offering?.id ?? null, courseId, formData);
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
          <Button size="sm" variant="ghost" className="h-7 px-2">
            <Pencil className="h-3.5 w-3.5" />
          </Button>
        ) : (
          <Button size="sm" variant="outline" className="border-white/15">
            <Plus className="h-4 w-4" /> Add Offering
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="glass-strong border-white/10 sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Offering" : "Add Offering"}</DialogTitle>
        </DialogHeader>
        <form action={handleSubmit} className="flex flex-col gap-4">
          {error && (
            <Alert variant="destructive" className="border-red-500/30 bg-red-500/10 text-red-300">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <div className="flex flex-col gap-2">
            <Label htmlFor="semester">Semester</Label>
            <Input id="semester" name="semester" defaultValue={offering?.semester} placeholder="2026 Fall" required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="credits">Credits</Label>
              <Input id="credits" name="credits" type="number" defaultValue={offering?.credits ?? 12} required />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="capacity">Capacity</Label>
              <Input id="capacity" name="capacity" type="number" defaultValue={offering?.capacity ?? ""} />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="status">Status</Label>
            <Select name="status" defaultValue={offering?.status ?? "open"}>
              <SelectTrigger id="status" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="startsOn">Starts On</Label>
              <Input id="startsOn" name="startsOn" type="date" defaultValue={offering?.starts_on ?? ""} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="endsOn">Ends On</Label>
              <Input id="endsOn" name="endsOn" type="date" defaultValue={offering?.ends_on ?? ""} />
            </div>
          </div>
          <Button
            type="submit"
            disabled={submitting}
            className="w-fit bg-gradient-to-r from-violet-400 to-blue-500 text-slate-950 hover:opacity-90"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : isEdit ? "Save Changes" : "Add Offering"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
