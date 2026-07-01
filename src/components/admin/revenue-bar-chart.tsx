"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";

export type RevenueDatum = {
  provider: string;
  amount: number;
};

const chartConfig = {
  amount: {
    label: "Revenue ($)",
    color: "oklch(0.789 0.154 211.53)",
  },
} satisfies ChartConfig;

export function RevenueBarChart({ data }: { data: RevenueDatum[] }) {
  if (data.length === 0) {
    return (
      <div className="glass flex min-h-[220px] flex-col items-center justify-center gap-2 rounded-2xl p-6 text-center">
        <h2 className="font-heading text-base font-semibold">Revenue by Provider</h2>
        <p className="text-sm text-muted-foreground">No payments recorded yet.</p>
      </div>
    );
  }

  return (
    <div className="glass flex flex-col gap-4 rounded-2xl p-6">
      <h2 className="font-heading text-base font-semibold">Revenue by Provider</h2>
      <ChartContainer config={chartConfig} className="h-[220px] w-full">
        <BarChart data={data} margin={{ left: -20 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis dataKey="provider" tickLine={false} axisLine={false} tickMargin={8} className="text-xs" />
          <YAxis tickLine={false} axisLine={false} className="text-xs" />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar dataKey="amount" fill="var(--color-amount)" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ChartContainer>
    </div>
  );
}
