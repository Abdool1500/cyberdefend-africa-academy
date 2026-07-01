"use client";

import { Cell, Pie, PieChart } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";

export type StatusDatum = {
  status: string;
  count: number;
};

const COLORS = ["oklch(0.789 0.154 211.53)", "oklch(0.623 0.214 259.815)", "oklch(0.72 0.19 149)", "oklch(0.63 0.24 25)"];

export function StatusPieChart({ title, data }: { title: string; data: StatusDatum[] }) {
  const chartConfig = data.reduce((config, d, i) => {
    config[d.status] = { label: d.status, color: COLORS[i % COLORS.length] };
    return config;
  }, {} as ChartConfig);

  if (data.length === 0 || data.every((d) => d.count === 0)) {
    return (
      <div className="glass flex min-h-[220px] flex-col items-center justify-center gap-2 rounded-2xl p-6 text-center">
        <h2 className="font-heading text-base font-semibold">{title}</h2>
        <p className="text-sm text-muted-foreground">No data yet.</p>
      </div>
    );
  }

  return (
    <div className="glass flex flex-col gap-4 rounded-2xl p-6">
      <h2 className="font-heading text-base font-semibold">{title}</h2>
      <ChartContainer config={chartConfig} className="mx-auto h-[220px] w-full max-w-[280px]">
        <PieChart>
          <ChartTooltip content={<ChartTooltipContent />} />
          <Pie data={data} dataKey="count" nameKey="status" innerRadius={50} outerRadius={80} strokeWidth={2}>
            {data.map((entry, index) => (
              <Cell key={entry.status} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
        </PieChart>
      </ChartContainer>
      <div className="flex flex-wrap justify-center gap-3 text-xs text-muted-foreground">
        {data.map((d, i) => (
          <span key={d.status} className="flex items-center gap-1.5 capitalize">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
            {d.status.replace("_", " ")} ({d.count})
          </span>
        ))}
      </div>
    </div>
  );
}
