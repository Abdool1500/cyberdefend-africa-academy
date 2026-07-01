import { CreditCard, Download, FileBarChart, GraduationCap, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";

const REPORTS = [
  {
    type: "enrollments",
    title: "Enrollment Report",
    description: "Every student's enrollment status, progress, and registration date, per course.",
    icon: GraduationCap,
  },
  {
    type: "revenue",
    title: "Revenue Report",
    description: "All recorded payments across Stripe, Paystack, and Flutterwave.",
    icon: CreditCard,
  },
  {
    type: "attendance",
    title: "Attendance Report",
    description: "Attendance records for every class session, by student.",
    icon: QrCode,
  },
];

export default function ReportsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300">
          <FileBarChart className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold">Reports</h1>
          <p className="text-sm text-muted-foreground">Export platform data as CSV.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {REPORTS.map((report) => (
          <div key={report.type} className="glass flex flex-col gap-3 rounded-2xl p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300">
              <report.icon className="h-5 w-5" />
            </div>
            <p className="font-heading text-base font-semibold">{report.title}</p>
            <p className="flex-1 text-sm text-muted-foreground">{report.description}</p>
            <Button asChild size="sm" className="w-fit bg-gradient-to-r from-violet-400 to-blue-500 text-slate-950 hover:opacity-90">
              <a href={`/admin/reports/export/${report.type}`} download>
                <Download className="h-4 w-4" /> Download CSV
              </a>
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
