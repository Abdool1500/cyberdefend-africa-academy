"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Mail } from "lucide-react";
import { sendEmailBroadcast } from "@/app/admin/email-broadcast/actions";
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
import { Alert, AlertDescription } from "@/components/ui/alert";

export function EmailBroadcastForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    const result = await sendEmailBroadcast(formData);
    setSubmitting(false);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setSuccess("Broadcast recorded. No live email provider is connected yet, so no email was actually sent.");
    router.refresh();
  }

  return (
    <form action={handleSubmit} className="glass flex flex-col gap-4 rounded-2xl p-6">
      <div className="flex items-center gap-2">
        <Mail className="h-5 w-5 text-violet-300" />
        <h2 className="font-heading text-base font-semibold">Compose Broadcast</h2>
      </div>

      {error && (
        <Alert variant="destructive" className="border-red-500/30 bg-red-500/10 text-red-300">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {success && (
        <Alert className="border-cyan-400/30 bg-cyan-500/10 text-cyan-200">
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="subject">Subject</Label>
        <Input id="subject" name="subject" required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="body">Message</Label>
        <textarea
          id="body"
          name="body"
          rows={4}
          className="rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="audience">Audience</Label>
        <Select name="audience" defaultValue="all">
          <SelectTrigger id="audience" className="w-full sm:w-64">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Everyone</SelectItem>
            <SelectItem value="students">Students Only</SelectItem>
            <SelectItem value="instructors">Instructors Only</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Button
        type="submit"
        disabled={submitting}
        className="w-fit bg-gradient-to-r from-violet-400 to-blue-500 text-slate-950 hover:opacity-90"
      >
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send Broadcast"}
      </Button>
    </form>
  );
}
