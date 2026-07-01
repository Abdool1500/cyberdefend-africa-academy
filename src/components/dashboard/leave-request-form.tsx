"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Paperclip } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

function documentPath(userId: string, fileName: string) {
  const ext = fileName.split(".").pop();
  return `${userId}/leave-requests/doc-${Date.now()}.${ext}`;
}

export function LeaveRequestForm({ userId }: { userId: string }) {
  const supabase = createClient();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [reason, setReason] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    let documentsPath: string | null = null;
    const file = fileInputRef.current?.files?.[0];
    if (file) {
      const path = documentPath(userId, file.name);
      const { error: uploadError } = await supabase.storage.from("documents").upload(path, file);
      if (uploadError) {
        setError(uploadError.message);
        setSubmitting(false);
        return;
      }
      documentsPath = path;
    }

    const { error: insertError } = await supabase.from("leave_requests").insert({
      user_id: userId,
      reason,
      start_date: startDate,
      end_date: endDate,
      documents_url: documentsPath,
    });
    setSubmitting(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }
    setReason("");
    setStartDate("");
    setEndDate("");
    setFileName(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    startTransition(() => router.refresh());
  }

  return (
    <form onSubmit={handleSubmit} className="glass flex flex-col gap-4 rounded-2xl p-6">
      {error && (
        <Alert variant="destructive" className="border-red-500/30 bg-red-500/10 text-red-300">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="startDate">Start Date</Label>
          <Input id="startDate" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="endDate">End Date</Label>
          <Input id="endDate" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="reason">Reason</Label>
        <textarea
          id="reason"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          required
          rows={3}
          className="rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
          placeholder="Briefly explain the reason for your leave request"
        />
      </div>

      <div className="flex items-center gap-3">
        <Button type="button" variant="outline" size="sm" className="border-white/15" onClick={() => fileInputRef.current?.click()}>
          <Paperclip className="h-4 w-4" /> Attach Document
        </Button>
        {fileName && <span className="text-xs text-muted-foreground">{fileName}</span>}
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
        />
      </div>

      <Button
        type="submit"
        disabled={submitting}
        className="w-fit bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:opacity-90"
      >
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit Request"}
      </Button>
    </form>
  );
}
