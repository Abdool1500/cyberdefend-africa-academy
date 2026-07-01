import { LineChart } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { StatusPieChart, type StatusDatum } from "@/components/admin/status-pie-chart";
import { RevenueBarChart, type RevenueDatum } from "@/components/admin/revenue-bar-chart";

const ENROLLMENT_STATUSES = ["registered", "in_progress", "completed", "dropped"] as const;
const TICKET_STATUSES = ["open", "in_progress", "resolved", "closed"] as const;

export default async function AnalyticsPage() {
  const supabase = await createClient();

  const [{ data: enrollments }, { data: tickets }, { data: payments }] = await Promise.all([
    supabase.from("enrollments").select("status"),
    supabase.from("support_tickets").select("status"),
    supabase.from("payments").select("provider, amount").eq("status", "succeeded"),
  ]);

  const enrollmentStatusData: StatusDatum[] = ENROLLMENT_STATUSES.map((status) => ({
    status,
    count: (enrollments ?? []).filter((e) => e.status === status).length,
  }));

  const ticketStatusData: StatusDatum[] = TICKET_STATUSES.map((status) => ({
    status,
    count: (tickets ?? []).filter((t) => t.status === status).length,
  }));

  const revenueByProvider = new Map<string, number>();
  for (const p of payments ?? []) {
    revenueByProvider.set(p.provider, (revenueByProvider.get(p.provider) ?? 0) + Number(p.amount));
  }
  const revenueData: RevenueDatum[] = [...revenueByProvider.entries()].map(([provider, amount]) => ({
    provider,
    amount,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300">
          <LineChart className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold">Analytics</h1>
          <p className="text-sm text-muted-foreground">Deeper insight into enrollments, support, and revenue.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <StatusPieChart title="Enrollment Status" data={enrollmentStatusData} />
        <StatusPieChart title="Support Ticket Status" data={ticketStatusData} />
      </div>

      <RevenueBarChart data={revenueData} />
    </div>
  );
}
