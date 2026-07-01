import { CalendarOff } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { LeaveRequestForm } from "@/components/dashboard/leave-request-form";
import { LeaveRequestsList } from "@/components/dashboard/leave-requests-list";

export default async function LeaveOfAbsencePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: requests } = await supabase
    .from("leave_requests")
    .select("id, user_id, reason, start_date, end_date, status, documents_url, submitted_at, reviewed_by, reviewed_at")
    .eq("user_id", user!.id)
    .order("submitted_at", { ascending: false });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
          <CalendarOff className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold">Leave of Absence</h1>
          <p className="text-sm text-muted-foreground">Apply for leave and track approval status.</p>
        </div>
      </div>

      <LeaveRequestForm userId={user!.id} />
      <LeaveRequestsList requests={requests ?? []} />
    </div>
  );
}
