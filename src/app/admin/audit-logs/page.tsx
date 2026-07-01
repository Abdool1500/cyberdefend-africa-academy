import { ScrollText } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function AuditLogsPage() {
  const supabase = await createClient();

  const { data: logs } = await supabase
    .from("audit_logs")
    .select("id, actor_id, action, target_table, target_id, created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  const actorIds = [...new Set((logs ?? []).map((l) => l.actor_id).filter((id): id is string => Boolean(id)))];
  const { data: profiles } =
    actorIds.length > 0 ? await supabase.from("profiles").select("id, full_name").in("id", actorIds) : { data: [] };
  const nameById = new Map((profiles ?? []).map((p) => [p.id, p.full_name]));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300">
          <ScrollText className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold">Audit Logs</h1>
          <p className="text-sm text-muted-foreground">A record of every administrative action taken on the platform.</p>
        </div>
      </div>

      <div className="glass rounded-2xl p-6">
        {(logs ?? []).length === 0 ? (
          <p className="text-center text-sm text-muted-foreground">No audit log entries yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-transparent">
                <TableHead>Actor</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Target</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs!.map((log) => (
                <TableRow key={log.id} className="border-white/5">
                  <TableCell className="font-medium">
                    {log.actor_id ? (nameById.get(log.actor_id) ?? "Unknown") : "System"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{log.action}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {log.target_table ? `${log.target_table}${log.target_id ? ` (${log.target_id.slice(0, 8)})` : ""}` : "—"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(log.created_at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
