import { CalendarDays } from "lucide-react";
import type { CalendarEventType } from "@/types/database";

export type UpcomingEvent = {
  id: string;
  title: string;
  event_type: CalendarEventType;
  starts_at: string;
};

const TYPE_STYLES: Record<CalendarEventType, string> = {
  class: "bg-cyan-500/10 text-cyan-300",
  exam: "bg-red-500/10 text-red-300",
  deadline: "bg-amber-500/10 text-amber-300",
  event: "bg-violet-500/10 text-violet-300",
};

export function UpcomingEventsCard({ events }: { events: UpcomingEvent[] }) {
  return (
    <div className="glass flex flex-col gap-4 rounded-2xl p-6">
      <div className="flex items-center gap-2">
        <CalendarDays className="h-5 w-5 text-cyan-400" />
        <h2 className="font-heading text-base font-semibold">Upcoming Events</h2>
      </div>

      {events.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing scheduled yet — check back soon.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {events.map((event) => {
            const date = new Date(event.starts_at);
            return (
              <li key={event.id} className="flex items-center gap-3">
                <div className="flex w-12 flex-col items-center rounded-lg bg-white/5 py-1.5">
                  <span className="text-[10px] font-medium text-muted-foreground uppercase">
                    {date.toLocaleDateString(undefined, { month: "short" })}
                  </span>
                  <span className="font-heading text-sm font-bold">{date.getDate()}</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{event.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
                  </p>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ${TYPE_STYLES[event.event_type]}`}>
                  {event.event_type}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
