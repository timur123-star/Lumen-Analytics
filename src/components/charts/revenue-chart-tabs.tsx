"use client";

import * as React from "react";

import {
  RevenueChart,
  type RevenueChartMetric,
} from "@/components/charts/revenue-chart";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { RevenuePoint } from "@/lib/data";
import { cn } from "@/lib/utils";

const METRICS: RevenueChartMetric[] = ["mrr", "arr", "net"];

function isMetric(value: string): value is RevenueChartMetric {
  return (METRICS as string[]).includes(value);
}

/**
 * Client wrapper that owns the active metric for the revenue chart.
 * Renders the metric toggle and the chart together so the tabs actually
 * switch what's drawn — dashboard / revenue pages can stay server
 * components and just hand this the data + labels.
 */
export function RevenueChartTabs({
  data,
  labels,
  className,
  initialMetric = "mrr",
}: {
  data: RevenuePoint[];
  labels: Record<RevenueChartMetric, string>;
  className?: string;
  initialMetric?: RevenueChartMetric;
}) {
  const [metric, setMetric] = React.useState<RevenueChartMetric>(initialMetric);
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex justify-end">
        <Tabs
          value={metric}
          onValueChange={(value) => {
            if (isMetric(value)) setMetric(value);
          }}
        >
          <TabsList>
            {METRICS.map((m) => (
              <TabsTrigger key={m} value={m}>
                {labels[m]}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>
      <RevenueChart data={data} metric={metric} />
    </div>
  );
}
