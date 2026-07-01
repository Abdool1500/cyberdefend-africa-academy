"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Bell, CheckCheck, CheckCircle2, Info, XCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Notification, NotificationType } from "@/types/database";

const TYPE_ICON: Record<NotificationType, typeof Info> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  alert: XCircle,
};

const TYPE_STYLES: Record<NotificationType, string> = {
  info: "text-cyan-400",
  success: "text-emerald-400",
  warning: "text-amber-400",
  alert: "text-red-400",
};

export function NotificationsView({
  userId,
  initialNotifications,
}: {
  userId: string;
  initialNotifications: Notification[];
}) {
  const supabase = createClient();
  const [notifications, setNotifications] = useState(initialNotifications);

  useEffect(() => {
    const channel = supabase
      .channel(`notifications-${userId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` },
        (payload) => {
          setNotifications((prev) => [payload.new as Notification, ...prev]);
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- channel only needs (re)creating when the user changes
  }, [userId]);

  const unreadCount = notifications.filter((n) => !n.read_at).length;

  async function markAsRead(id: string) {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read_at: new Date().toISOString() } : n)));
    await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("id", id);
  }

  async function markAllAsRead() {
    const unreadIds = notifications.filter((n) => !n.read_at).map((n) => n.id);
    if (unreadIds.length === 0) return;
    const now = new Date().toISOString();
    setNotifications((prev) => prev.map((n) => (n.read_at ? n : { ...n, read_at: now })));
    await supabase.from("notifications").update({ read_at: now }).in("id", unreadIds);
  }

  return (
    <div className="glass flex flex-col gap-4 rounded-2xl p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-cyan-400" />
          <h2 className="font-heading text-base font-semibold">Notifications</h2>
          {unreadCount > 0 && <Badge className="bg-cyan-500/10 text-cyan-300">{unreadCount} unread</Badge>}
        </div>
        <Button size="sm" variant="outline" className="border-white/15" onClick={markAllAsRead} disabled={unreadCount === 0}>
          <CheckCheck className="h-4 w-4" /> Mark all read
        </Button>
      </div>

      {notifications.length === 0 ? (
        <p className="text-sm text-muted-foreground">You&apos;re all caught up.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {notifications.map((notification) => {
            const Icon = TYPE_ICON[notification.type];
            const isUnread = !notification.read_at;
            return (
              <li
                key={notification.id}
                onClick={() => isUnread && markAsRead(notification.id)}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                  isUnread ? "border-cyan-400/30 bg-cyan-500/5" : "border-white/10"
                }`}
              >
                <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${TYPE_STYLES[notification.type]}`} />
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">{notification.title}</p>
                    {isUnread && <span className="h-2 w-2 shrink-0 rounded-full bg-cyan-400" />}
                  </div>
                  {notification.message && (
                    <p className="text-xs text-muted-foreground">{notification.message}</p>
                  )}
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {new Date(notification.created_at).toLocaleString(undefined, {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
