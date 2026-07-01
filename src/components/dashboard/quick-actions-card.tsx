import Link from "next/link";
import { BookOpenCheck, FlaskConical, LifeBuoy, Video } from "lucide-react";

const ACTIONS = [
  { label: "Register a Course", href: "/dashboard/course-registration", icon: BookOpenCheck },
  { label: "Join Virtual Classroom", href: "/dashboard/virtual-classroom", icon: Video },
  { label: "View Lab Assignments", href: "/dashboard/lab-assignment", icon: FlaskConical },
  { label: "Contact Support", href: "/dashboard/support-center", icon: LifeBuoy },
];

export function QuickActionsCard() {
  return (
    <div className="glass flex flex-col gap-4 rounded-2xl p-6">
      <h2 className="font-heading text-base font-semibold">Quick Actions</h2>
      <div className="grid grid-cols-2 gap-3">
        {ACTIONS.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="flex flex-col items-start gap-2 rounded-xl border border-white/10 p-3 outline-none transition-colors hover:border-cyan-400/40 hover:bg-white/5 focus-visible:border-cyan-400/40 focus-visible:ring-2 focus-visible:ring-cyan-400/40"
          >
            <action.icon className="h-4 w-4 text-cyan-400" />
            <span className="text-xs font-medium">{action.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
