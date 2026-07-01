import { createClient } from "@/lib/supabase/server";
import { NotificationsView } from "@/components/dashboard/notifications-view";

export default async function NotificationsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: notifications } = await supabase
    .from("notifications")
    .select("id, user_id, title, message, type, read_at, created_at")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  return (
    <div className="flex flex-col gap-6">
      <NotificationsView userId={user!.id} initialNotifications={notifications ?? []} />
    </div>
  );
}
