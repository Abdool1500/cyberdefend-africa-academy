import { Presentation } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { WebinarCard, type WebinarCardData } from "@/components/dashboard/webinar-card";

function currentTimestamp() {
  return Date.now();
}

export default async function WebinarRegistrationPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: webinars }, { data: registrations }] = await Promise.all([
    supabase
      .from("webinars")
      .select("id, title, description, host, scheduled_at, join_url")
      .order("scheduled_at", { ascending: true }),
    supabase.from("webinar_registrations").select("webinar_id").eq("user_id", user!.id),
  ]);

  const registeredIds = new Set((registrations ?? []).map((r) => r.webinar_id));
  const now = currentTimestamp();

  const items: WebinarCardData[] = (webinars ?? []).map((w) => ({
    id: w.id,
    title: w.title,
    description: w.description,
    host: w.host,
    scheduledAt: w.scheduled_at,
    joinUrl: w.join_url,
    isRegistered: registeredIds.has(w.id),
    isPast: new Date(w.scheduled_at).getTime() < now,
  }));

  const upcoming = items.filter((i) => !i.isPast);
  const past = items.filter((i) => i.isPast);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
          <Presentation className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold">Webinar Registration</h1>
          <p className="text-sm text-muted-foreground">Register for upcoming webinars and join live sessions.</p>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="font-heading text-sm font-semibold text-muted-foreground uppercase">Upcoming</h2>
        {upcoming.length === 0 ? (
          <p className="glass rounded-2xl p-6 text-center text-sm text-muted-foreground">
            No upcoming webinars scheduled right now.
          </p>
        ) : (
          upcoming.map((webinar) => <WebinarCard key={webinar.id} userId={user!.id} webinar={webinar} />)
        )}
      </div>

      {past.length > 0 && (
        <div className="flex flex-col gap-3">
          <h2 className="font-heading text-sm font-semibold text-muted-foreground uppercase">Past</h2>
          {past.map((webinar) => (
            <WebinarCard key={webinar.id} userId={user!.id} webinar={webinar} />
          ))}
        </div>
      )}
    </div>
  );
}
