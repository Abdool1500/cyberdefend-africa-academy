"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, X } from "lucide-react";
import { reviewAdmission } from "@/app/admin/admissions/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { AdmissionStatus } from "@/types/database";

export type AdmissionRow = {
  id: string;
  applicantName: string;
  program: string;
  status: AdmissionStatus;
  submittedAt: string;
};

const STATUS_STYLES: Record<AdmissionStatus, string> = {
  pending: "bg-amber-500/10 text-amber-300",
  approved: "bg-emerald-500/10 text-emerald-300",
  rejected: "bg-red-500/10 text-red-300",
};

export function AdmissionsTable({ applications }: { applications: AdmissionRow[] }) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);

  async function handleReview(id: string, status: "approved" | "rejected") {
    setPendingId(id);
    await reviewAdmission(id, status);
    setPendingId(null);
    router.refresh();
  }

  const groups: Record<AdmissionStatus, AdmissionRow[]> = {
    pending: applications.filter((a) => a.status === "pending"),
    approved: applications.filter((a) => a.status === "approved"),
    rejected: applications.filter((a) => a.status === "rejected"),
  };

  return (
    <Tabs defaultValue="pending">
      <TabsList>
        <TabsTrigger value="pending">Pending ({groups.pending.length})</TabsTrigger>
        <TabsTrigger value="approved">Approved ({groups.approved.length})</TabsTrigger>
        <TabsTrigger value="rejected">Rejected ({groups.rejected.length})</TabsTrigger>
      </TabsList>

      {(Object.keys(groups) as AdmissionStatus[]).map((status) => (
        <TabsContent key={status} value={status} className="flex flex-col gap-3">
          {groups[status].length === 0 ? (
            <p className="glass rounded-2xl p-6 text-center text-sm text-muted-foreground">
              No {status} applications.
            </p>
          ) : (
            groups[status].map((application) => (
              <div key={application.id} className="glass flex items-center justify-between gap-4 rounded-2xl p-5">
                <div>
                  <p className="text-sm font-medium">{application.applicantName}</p>
                  <p className="text-xs text-muted-foreground">
                    {application.program} &middot;{" "}
                    {new Date(application.submittedAt).toLocaleDateString(undefined, { dateStyle: "medium" })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={STATUS_STYLES[application.status]}>{application.status}</Badge>
                  {application.status === "pending" && (
                    <>
                      <Button
                        size="sm"
                        disabled={pendingId === application.id}
                        onClick={() => handleReview(application.id, "approved")}
                        className="bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                      >
                        {pendingId === application.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        disabled={pendingId === application.id}
                        onClick={() => handleReview(application.id, "rejected")}
                        variant="outline"
                        className="border-red-500/30 text-red-300 hover:bg-red-500/10"
                      >
                        <X className="h-4 w-4" /> Reject
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </TabsContent>
      ))}
    </Tabs>
  );
}
