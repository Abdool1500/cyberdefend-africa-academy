import { CalendarDays } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { TrainingCalendarView } from "@/components/dashboard/training-calendar-view";

export default async function TrainingCalendarPage() {
  const supabase = await createClient();
  const { data: events } = await supabase
    .from("calendar_events")
    .select("id, title, description, event_type, course_id, starts_at, ends_at, created_at")
    .order("starts_at", { ascending: true });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
          <CalendarDays className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold">Training Calendar</h1>
          <p className="text-sm text-muted-foreground">Classes, exams, deadlines, and events at a glance.</p>
        </div>
      </div>

      <TrainingCalendarView events={events ?? []} />
    </div>
  );
}
