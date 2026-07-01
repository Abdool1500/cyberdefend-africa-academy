"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";

export type EnrollmentDatum = {
  course: string;
  students: number;
};

const chartConfig = {
  students: {
    label: "Students",
    color: "oklch(0.65 0.2 300)",
  },
} satisfies ChartConfig;

export function EnrollmentChart({ data }: { data: EnrollmentDatum[] }) {
  if (data.length === 0) {
    return (
      <div className="glass flex min-h-[220px] flex-col items-center justify-center gap-2 rounded-2xl p-6 text-center">
        <h2 className="font-heading text-base font-semibold">Enrollment by Course</h2>
        <p className="text-sm text-muted-foreground">No enrollments recorded yet.</p>
      </div>
    );
  }

  return (
    <div className="glass flex flex-col gap-4 rounded-2xl p-6">
      <h2 className="font-heading text-base font-semibold">Enrollment by Course</h2>
      <ChartContainer config={chartConfig} className="h-[260px] w-full">
        <BarChart data={data} margin={{ left: -20 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis dataKey="course" tickLine={false} axisLine={false} tickMargin={8} className="text-xs" />
          <YAxis tickLine={false} axisLine={false} allowDecimals={false} className="text-xs" />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar dataKey="students" fill="var(--color-students)" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ChartContainer>
    </div>
  );
}
