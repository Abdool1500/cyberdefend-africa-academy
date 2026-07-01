import { AlertTriangle, ShieldAlert } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { parseUserAgent } from "@/lib/security-log";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function SecurityLogsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: logs } = await supabase
    .from("security_logs")
    .select("id, event_type, ip_address, user_agent, device, is_suspicious, created_at")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false })
    .limit(50);

  const suspiciousCount = (logs ?? []).filter((l) => l.is_suspicious).length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
          <ShieldAlert className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold">Security Logs</h1>
          <p className="text-sm text-muted-foreground">Recent login activity and account security events.</p>
        </div>
      </div>

      {suspiciousCount > 0 && (
        <div className="flex items-center gap-2 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {suspiciousCount} login{suspiciousCount > 1 ? "s" : ""} from an unrecognized IP address. If this wasn&apos;t
          you, change your password immediately.
        </div>
      )}

      <div className="glass rounded-2xl p-6">
        {(logs ?? []).length === 0 ? (
          <p className="text-center text-sm text-muted-foreground">No security events recorded yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-transparent">
                <TableHead>Event</TableHead>
                <TableHead>IP Address</TableHead>
                <TableHead>Browser</TableHead>
                <TableHead>Device</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs!.map((log) => {
                const { browser } = parseUserAgent(log.user_agent ?? "");
                return (
                  <TableRow key={log.id} className="border-white/5">
                    <TableCell className="font-medium capitalize">
                      {log.event_type.replace("_", " ")}
                      {log.is_suspicious && (
                        <Badge className="ml-2 bg-red-500/10 text-red-300">Suspicious</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{log.ip_address ?? "—"}</TableCell>
                    <TableCell className="text-muted-foreground">{browser}</TableCell>
                    <TableCell className="text-muted-foreground">{log.device ?? "—"}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(log.created_at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
