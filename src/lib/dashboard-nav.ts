import type { LucideIcon } from "lucide-react";
import {
  BookOpenCheck,
  Bell,
  CalendarDays,
  CalendarOff,
  ClipboardCheck,
  CreditCard,
  FileText,
  FlaskConical,
  IdCard,
  KeyRound,
  LayoutDashboard,
  LayoutList,
  LifeBuoy,
  Library,
  LogOut,
  Newspaper,
  Presentation,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  Star,
  Trophy,
  UserCircle,
  Users,
  Video,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

// Exact order from the product spec. `/dashboard` is the only route Phase 4
// builds out fully — the rest are scaffolded with a shared "coming soon"
// placeholder and get replaced page-by-page across Phase 5's batches.
export const studentNavItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Compliance", href: "/dashboard/compliance", icon: ShieldCheck },
  { label: "Personal Information", href: "/dashboard/personal-information", icon: UserCircle },
  { label: "Admission Letter", href: "/dashboard/admission-letter", icon: FileText },
  { label: "Course Registration", href: "/dashboard/course-registration", icon: BookOpenCheck },
  { label: "Training Calendar", href: "/dashboard/training-calendar", icon: CalendarDays },
  { label: "Training Advisors", href: "/dashboard/training-advisors", icon: Users },
  { label: "Virtual Classroom", href: "/dashboard/virtual-classroom", icon: Video },
  { label: "Generate ID Card", href: "/dashboard/generate-id-card", icon: IdCard },
  { label: "Webinar Registration", href: "/dashboard/webinar-registration", icon: Presentation },
  { label: "Achievements", href: "/dashboard/achievements", icon: Trophy },
  { label: "Competency Exam", href: "/dashboard/competency-exam", icon: ClipboardCheck },
  { label: "Resources", href: "/dashboard/resources", icon: Library },
  { label: "Lab Assignment", href: "/dashboard/lab-assignment", icon: FlaskConical },
  { label: "Leave of Absence", href: "/dashboard/leave-of-absence", icon: CalendarOff },
  { label: "Support Center", href: "/dashboard/support-center", icon: LifeBuoy },
  { label: "Evaluation", href: "/dashboard/evaluation", icon: Star },
  { label: "Research Articles", href: "/dashboard/research-articles", icon: Newspaper },
  { label: "Attendance System", href: "/dashboard/attendance-system", icon: QrCode },
  { label: "Course Allocation", href: "/dashboard/course-allocation", icon: LayoutList },
  { label: "Notifications", href: "/dashboard/notifications", icon: Bell },
  { label: "Payment Manager", href: "/dashboard/payment-manager", icon: CreditCard },
  { label: "Security Logs", href: "/dashboard/security-logs", icon: ShieldAlert },
  { label: "Change Password", href: "/dashboard/change-password", icon: KeyRound },
];

// Rendered separately in the sidebar footer (it's an action, not a route).
export const logoutNavItem: NavItem = { label: "Logout", href: "#logout", icon: LogOut };
