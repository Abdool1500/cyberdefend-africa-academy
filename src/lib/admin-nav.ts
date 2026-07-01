import type { LucideIcon } from "lucide-react";
import {
  Award,
  BookOpenCheck,
  ClipboardCheck,
  CreditCard,
  FileBarChart,
  FileEdit,
  GraduationCap,
  LayoutDashboard,
  LineChart,
  LogOut,
  Mail,
  Megaphone,
  QrCode,
  ScrollText,
  Settings,
  ShieldAlert,
  UserCog,
  Users,
} from "lucide-react";

export type AdminNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

// Exact order from the product spec. `/admin` is the only route the Admin
// Shell builds out fully — the rest are scaffolded with a shared "coming
// soon" placeholder and get replaced batch-by-batch (Batches A-D).
export const adminNavItems: AdminNavItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Student Management", href: "/admin/students", icon: Users },
  { label: "Instructor Management", href: "/admin/instructors", icon: GraduationCap },
  { label: "Admissions", href: "/admin/admissions", icon: ClipboardCheck },
  { label: "Course Management", href: "/admin/courses", icon: BookOpenCheck },
  { label: "Payments", href: "/admin/payments", icon: CreditCard },
  { label: "Attendance", href: "/admin/attendance", icon: QrCode },
  { label: "Reports", href: "/admin/reports", icon: FileBarChart },
  { label: "Certificates", href: "/admin/certificates", icon: Award },
  { label: "Announcements", href: "/admin/announcements", icon: Megaphone },
  { label: "Analytics", href: "/admin/analytics", icon: LineChart },
  { label: "Website Settings", href: "/admin/settings", icon: Settings },
  { label: "Role Management", href: "/admin/roles", icon: UserCog },
  { label: "Security Center", href: "/admin/security-center", icon: ShieldAlert },
  { label: "Audit Logs", href: "/admin/audit-logs", icon: ScrollText },
  { label: "Email Broadcast", href: "/admin/email-broadcast", icon: Mail },
  { label: "CMS", href: "/admin/cms", icon: FileEdit },
];

// Rendered separately in the sidebar footer (it's an action, not a route).
export const adminLogoutNavItem: AdminNavItem = { label: "Logout", href: "#logout", icon: LogOut };
