import { Send } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { EmailBroadcastForm } from "@/components/admin/email-broadcast-form";

const AUDIENCE_STYLES: Record<string, string> = {
  all: "bg-cyan-500/10 text-cyan-300",
  students: "bg-blue-500/10 text-blue-300",
  instructors: "bg-violet-500/10 text-violet-300",
};

export default async function EmailBroadcastPage() {
  const supabase = await createClient();

  const { data: broadcasts } = await supabase
    .from("email_broadcasts")
    .select("id, subject, body, audience, sent_at, created_at")
    .order("created_at", { ascending: false });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300">
          <Send className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold">Email Broadcast</h1>
          <p className="text-sm text-muted-foreground">
            Compose a message to send to students, instructors, or everyone.
          </p>
        </div>
      </div>

      <EmailBroadcastForm />

      <div className="flex flex-col gap-3">
        <h2 className="font-heading text-sm font-semibold text-muted-foreground">Broadcast History</h2>
        {(broadcasts ?? []).length === 0 ? (
          <p className="glass rounded-2xl p-6 text-center text-sm text-muted-foreground">
            No broadcasts sent yet.
          </p>
        ) : (
          broadcasts!.map((broadcast) => (
            <div key={broadcast.id} className="glass flex flex-col gap-2 rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">{broadcast.subject}</p>
                <Badge className={AUDIENCE_STYLES[broadcast.audience]}>{broadcast.audience}</Badge>
              </div>
              {broadcast.body && <p className="text-sm text-muted-foreground">{broadcast.body}</p>}
              <p className="text-xs text-muted-foreground">
                {new Date(broadcast.sent_at ?? broadcast.created_at).toLocaleString(undefined, {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
