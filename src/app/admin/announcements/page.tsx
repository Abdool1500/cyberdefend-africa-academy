import { Megaphone } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { PublishAnnouncementDialog } from "@/components/admin/publish-announcement-dialog";

const AUDIENCE_STYLES: Record<string, string> = {
  all: "bg-cyan-500/10 text-cyan-300",
  students: "bg-blue-500/10 text-blue-300",
  instructors: "bg-violet-500/10 text-violet-300",
};

export default async function AnnouncementsPage() {
  const supabase = await createClient();

  const { data: announcements } = await supabase
    .from("announcements")
    .select("id, title, body, audience, published_at")
    .order("published_at", { ascending: false });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300">
            <Megaphone className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-heading text-xl font-bold">Announcements</h1>
            <p className="text-sm text-muted-foreground">Publish updates to students and instructors.</p>
          </div>
        </div>
        <PublishAnnouncementDialog />
      </div>

      <div className="flex flex-col gap-3">
        {(announcements ?? []).length === 0 ? (
          <p className="glass rounded-2xl p-6 text-center text-sm text-muted-foreground">
            No announcements published yet.
          </p>
        ) : (
          announcements!.map((announcement) => (
            <div key={announcement.id} className="glass flex flex-col gap-2 rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">{announcement.title}</p>
                <Badge className={AUDIENCE_STYLES[announcement.audience]}>{announcement.audience}</Badge>
              </div>
              {announcement.body && <p className="text-sm text-muted-foreground">{announcement.body}</p>}
              <p className="text-xs text-muted-foreground">
                {new Date(announcement.published_at).toLocaleDateString(undefined, { dateStyle: "medium" })}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
