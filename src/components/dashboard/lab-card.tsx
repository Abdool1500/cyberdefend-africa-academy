"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Cloud, Eye, FileCheck2, Loader2, Monitor, Terminal, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { LabEnvironment, LabSubmissionStatus } from "@/types/database";

const ENV_ICON: Record<LabEnvironment, typeof Terminal> = {
  kali: Terminal,
  ubuntu: Terminal,
  windows: Monitor,
  cloud: Cloud,
};

const ENV_LABEL: Record<LabEnvironment, string> = {
  kali: "Kali Linux",
  ubuntu: "Ubuntu",
  windows: "Windows",
  cloud: "Cloud Lab",
};

const STATUS_STYLES: Record<LabSubmissionStatus, string> = {
  not_started: "bg-white/10 text-muted-foreground",
  submitted: "bg-amber-500/10 text-amber-300",
  graded: "bg-emerald-500/10 text-emerald-300",
};

function reportPath(userId: string, labId: string, fileName: string) {
  const ext = fileName.split(".").pop();
  return `${userId}/labs/${labId}/report-${Date.now()}.${ext}`;
}

export function LabCard({
  userId,
  lab,
}: {
  userId: string;
  lab: {
    id: string;
    title: string;
    environment: LabEnvironment | null;
    instructions: string | null;
    vmAccessUrl: string | null;
    status: LabSubmissionStatus;
    reportPath: string | null;
    grade: number | null;
    feedback: string | null;
  };
}) {
  const supabase = createClient();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [viewing, setViewing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const EnvIcon = lab.environment ? ENV_ICON[lab.environment] : Terminal;

  async function handleFileSelected(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    const path = reportPath(userId, lab.id, file.name);
    const { error: uploadError } = await supabase.storage.from("documents").upload(path, file);
    if (uploadError) {
      setError(uploadError.message);
      setUploading(false);
      return;
    }
    const { error: upsertError } = await supabase.from("lab_submissions").upsert(
      {
        lab_id: lab.id,
        user_id: userId,
        report_url: path,
        status: "submitted",
        submitted_at: new Date().toISOString(),
      },
      { onConflict: "lab_id,user_id" },
    );
    setUploading(false);
    if (upsertError) {
      setError(upsertError.message);
      return;
    }
    router.refresh();
  }

  async function handleViewReport() {
    if (!lab.reportPath) return;
    setViewing(true);
    const { data, error: signError } = await supabase.storage
      .from("documents")
      .createSignedUrl(lab.reportPath, 60);
    setViewing(false);
    if (signError || !data) {
      setError(signError?.message ?? "Could not open report.");
      return;
    }
    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="glass flex flex-col gap-3 rounded-2xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 text-cyan-400">
            <EnvIcon className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-medium">{lab.title}</p>
            {lab.environment && <p className="text-xs text-muted-foreground">{ENV_LABEL[lab.environment]}</p>}
          </div>
        </div>
        <Badge className={STATUS_STYLES[lab.status]}>{lab.status.replace("_", " ")}</Badge>
      </div>

      {lab.instructions && <p className="text-sm text-muted-foreground">{lab.instructions}</p>}

      {lab.status === "graded" && (
        <div className="rounded-lg bg-white/5 p-3 text-sm">
          <p className="font-medium text-emerald-300">Grade: {lab.grade}%</p>
          {lab.feedback && <p className="mt-1 text-xs text-muted-foreground">{lab.feedback}</p>}
        </div>
      )}

      {error && <p className="text-xs text-red-400">{error}</p>}

      <div className="flex flex-wrap gap-2">
        {lab.vmAccessUrl && (
          <Button asChild size="sm" variant="outline" className="border-white/15">
            <a href={lab.vmAccessUrl} target="_blank" rel="noreferrer noopener">
              <EnvIcon className="h-4 w-4" /> Access VM
            </a>
          </Button>
        )}
        {lab.reportPath && (
          <Button size="sm" variant="outline" className="border-white/15" disabled={viewing} onClick={handleViewReport}>
            {viewing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Eye className="h-4 w-4" />} View Report
          </Button>
        )}
        <Button
          size="sm"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:opacity-90"
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : lab.status === "not_started" ? (
            <>
              <Upload className="h-4 w-4" /> Submit Report
            </>
          ) : (
            <>
              <FileCheck2 className="h-4 w-4" /> Resubmit
            </>
          )}
        </Button>
        <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileSelected} />
      </div>
    </div>
  );
}
