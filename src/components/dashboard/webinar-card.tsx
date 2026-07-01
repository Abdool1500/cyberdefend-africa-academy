"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Award, CheckCircle2, Loader2, Timer, Video } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { WebinarCountdown } from "@/components/dashboard/webinar-countdown";

export type WebinarCardData = {
  id: string;
  title: string;
  description: string | null;
  host: string | null;
  scheduledAt: string;
  joinUrl: string | null;
  isRegistered: boolean;
  isPast: boolean;
};

export function WebinarCard({ userId, webinar }: { userId: string; webinar: WebinarCardData }) {
  const supabase = createClient();
  const router = useRouter();
  const [registered, setRegistered] = useState(webinar.isRegistered);
  const [pending, setPending] = useState(false);
  const [, startTransition] = useTransition();

  async function handleRegister() {
    setPending(true);
    const { error } = await supabase
      .from("webinar_registrations")
      .insert({ webinar_id: webinar.id, user_id: userId });
    setPending(false);
    if (!error) {
      setRegistered(true);
      startTransition(() => router.refresh());
    }
  }

  return (
    <div className="glass flex flex-col gap-3 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-medium">{webinar.title}</p>
        {webinar.description && <p className="text-xs text-muted-foreground">{webinar.description}</p>}
        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          {webinar.host && <span>Hosted by {webinar.host}</span>}
          <span>
            {new Date(webinar.scheduledAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
          </span>
        </div>
        {!webinar.isPast && (
          <p className="mt-2 flex items-center gap-1.5 text-xs font-medium">
            <Timer className="h-3.5 w-3.5" /> <WebinarCountdown scheduledAt={webinar.scheduledAt} />
          </p>
        )}
        {webinar.isPast && registered && (
          <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Award className="h-3.5 w-3.5 text-cyan-400" /> Attendance certificate will be issued after review.
          </p>
        )}
      </div>

      <div className="shrink-0">
        {webinar.isPast ? (
          <Button size="sm" disabled variant="outline" className="border-white/10 text-muted-foreground">
            Ended
          </Button>
        ) : registered ? (
          webinar.joinUrl ? (
            <Button asChild size="sm" className="bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950">
              <a href={webinar.joinUrl} target="_blank" rel="noreferrer noopener">
                <Video className="h-4 w-4" /> Join
              </a>
            </Button>
          ) : (
            <Button size="sm" disabled variant="outline" className="border-white/15 text-muted-foreground">
              <CheckCircle2 className="h-4 w-4" /> Registered
            </Button>
          )
        ) : (
          <Button
            size="sm"
            disabled={pending}
            onClick={handleRegister}
            className="bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:opacity-90"
          >
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Register"}
          </Button>
        )}
      </div>
    </div>
  );
}
