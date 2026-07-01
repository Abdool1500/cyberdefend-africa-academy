import { AlertTriangle, KeyRound, ShieldAlert, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { parseUserAgent } from "@/lib/security-log";
import { AdminStatCard } from "@/components/admin/admin-stat-card";
import { MarkReviewedButton } from "@/components/admin/mark-reviewed-button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function SecurityCenterPage() {
  const supabase = await createClient();

  const [{ data: logs }, { count: totalUsers }, { count: mfaUsers }] = await Promise.all([
    supabase
      .from("security_logs")
      .select("id, user_id, event_type, ip_address, user_agent, device, is_suspicious, created_at")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("mfa_enabled", true),
  ]);

  const userIds = [...new Set((logs ?? []).map((l) => l.user_id))];
  const { data: profiles } =
    userIds.length > 0 ? await supabase.from("profiles").select("id, full_name").in("id", userIds) : { data: [] };
  const nameById = new Map((profiles ?? []).map((p) => [p.id, p.full_name]));

  const suspiciousCount = (logs ?? []).filter((l) => l.is_suspicious).length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300">
          <ShieldAlert className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold">Security Center</h1>
          <p className="text-sm text-muted-foreground">Org-wide login activity and account security monitoring.</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <AdminStatCard icon={ShieldAlert} label="Suspicious Events (last 100)" value={suspiciousCount} />
        <AdminStatCard icon={KeyRound} label="Users with MFA Enabled" value={`${mfaUsers ?? 0} / ${totalUsers ?? 0}`} />
        <AdminStatCard icon={ShieldCheck} label="Total Recorded Events" value={(logs ?? []).length} />
      </div>

      <div className="glass rounded-2xl p-6">
        {(logs ?? []).length === 0 ? (
          <p className="text-center text-sm text-muted-foreground">No security events recorded yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-transparent">
                <TableHead>User</TableHead>
                <TableHead>Event</TableHead>
                <TableHead>IP Address</TableHead>
                <TableHead>Browser</TableHead>
                <TableHead>Device</TableHead>
                <TableHead>Date</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs!.map((log) => {
                const { browser } = parseUserAgent(log.user_agent ?? "");
                return (
                  <TableRow key={log.id} className="border-white/5">
                    <TableCell className="font-medium">{nameById.get(log.user_id) ?? "Unknown"}</TableCell>
                    <TableCell className="capitalize">
                      {log.event_type.replace("_", " ")}
                      {log.is_suspicious && <Badge className="ml-2 bg-red-500/10 text-red-300">Suspicious</Badge>}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{log.ip_address ?? "—"}</TableCell>
                    <TableCell className="text-muted-foreground">{browser}</TableCell>
                    <TableCell className="text-muted-foreground">{log.device ?? "—"}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(log.created_at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
                    </TableCell>
                    <TableCell>{log.is_suspicious && <MarkReviewedButton logId={log.id} />}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>

      {suspiciousCount === 0 && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          No unreviewed suspicious activity across the platform.
        </div>
      )}
    </div>
  );
}
