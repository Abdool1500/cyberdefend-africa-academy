"use client";

import { useMemo } from "react";
import { Calendar, dateFnsLocalizer, type EventPropGetter } from "react-big-calendar";
import { format, getDay, parse, startOfWeek } from "date-fns";
import { enUS } from "date-fns/locale";
import "react-big-calendar/lib/css/react-big-calendar.css";
import type { CalendarEvent, CalendarEventType } from "@/types/database";

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { locale: enUS }),
  getDay,
  locales: { "en-US": enUS },
});

const TYPE_COLORS: Record<CalendarEventType, string> = {
  class: "#22d3ee",
  exam: "#f87171",
  deadline: "#fbbf24",
  event: "#a78bfa",
};

type CalendarViewEvent = {
  id: string;
  title: string;
  start: Date;
  end: Date;
  type: CalendarEventType;
};

export function TrainingCalendarView({ events }: { events: CalendarEvent[] }) {
  const viewEvents: CalendarViewEvent[] = useMemo(
    () =>
      events.map((event) => ({
        id: event.id,
        title: event.title,
        start: new Date(event.starts_at),
        end: event.ends_at ? new Date(event.ends_at) : new Date(event.starts_at),
        type: event.event_type,
      })),
    [events],
  );

  const eventPropGetter: EventPropGetter<CalendarViewEvent> = (event) => ({
    style: {
      backgroundColor: TYPE_COLORS[event.type],
      color: "#0f172a",
      fontWeight: 600,
    },
  });

  return (
    <div className="rbc-dark-calendar glass rounded-2xl p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
        {(Object.keys(TYPE_COLORS) as CalendarEventType[]).map((type) => (
          <span key={type} className="flex items-center gap-1.5 capitalize">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: TYPE_COLORS[type] }} />
            {type}
          </span>
        ))}
      </div>
      <div style={{ height: 640 }}>
        <Calendar
          localizer={localizer}
          events={viewEvents}
          startAccessor="start"
          endAccessor="end"
          eventPropGetter={eventPropGetter}
          popup
        />
      </div>
    </div>
  );
}
