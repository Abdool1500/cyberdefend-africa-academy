import Link from "next/link";
import { ClipboardCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export type PendingAdmission = {
  id: string;
  applicantName: string;
  program: string;
  submittedAt: string;
};

export function PendingAdmissionsList({ admissions }: { admissions: PendingAdmission[] }) {
  return (
    <div className="glass flex flex-col gap-4 rounded-2xl p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="h-5 w-5 text-violet-300" />
          <h2 className="font-heading text-base font-semibold">Pending Admissions</h2>
        </div>
        <Button asChild size="sm" variant="outline" className="border-white/15">
          <Link href="/admin/admissions">View All</Link>
        </Button>
      </div>
      {admissions.length === 0 ? (
        <p className="text-sm text-muted-foreground">No pending applications.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {admissions.map((admission) => (
            <li key={admission.id} className="flex items-center justify-between rounded-xl border border-white/10 p-3">
              <div>
                <p className="text-sm font-medium">{admission.applicantName}</p>
                <p className="text-xs text-muted-foreground">{admission.program}</p>
              </div>
              <span className="text-xs text-muted-foreground">
                {new Date(admission.submittedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
