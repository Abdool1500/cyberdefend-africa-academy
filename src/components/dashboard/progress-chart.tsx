"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";

export type CourseProgressDatum = {
  course: string;
  progress: number;
};

const chartConfig = {
  progress: {
    label: "Progress",
    color: "var(--cyber-cyan)",
  },
} satisfies ChartConfig;

export function ProgressChart({ data }: { data: CourseProgressDatum[] }) {
  if (data.length === 0) {
    return (
      <div className="glass flex min-h-[220px] flex-col items-center justify-center gap-2 rounded-2xl p-6 text-center">
        <h2 className="font-heading text-base font-semibold">Course Progress</h2>
        <p className="text-sm text-muted-foreground">
          Enroll in a course to start tracking your progress here.
        </p>
      </div>
    );
  }

  return (
    <div className="glass flex flex-col gap-4 rounded-2xl p-6">
      <h2 className="font-heading text-base font-semibold">Course Progress</h2>
      <ChartContainer config={chartConfig} className="h-[220px] w-full">
        <BarChart data={data} margin={{ left: -20 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="course"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            className="text-xs"
          />
          <YAxis tickLine={false} axisLine={false} domain={[0, 100]} className="text-xs" />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar dataKey="progress" fill="var(--color-progress)" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ChartContainer>
    </div>
  );
}
