"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import type { HeatmapCell } from "@/lib/data";

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function ActivityHeatmap({ data }: { data: HeatmapCell[] }) {
  const max = Math.max(1, ...data.map((c) => c.count));
  const grid: HeatmapCell[][] = Array.from({ length: 7 }, () => []);
  for (const cell of data) grid[cell.day][cell.hour] = cell;

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-[44px_repeat(24,minmax(0,1fr))] gap-px text-[10px]">
        <div />
        {Array.from({ length: 24 }, (_, h) => (
          <div
            key={h}
            className="text-center text-muted-foreground"
            aria-hidden
          >
            {h % 3 === 0 ? h : ""}
          </div>
        ))}
        {grid.map((row, dayIdx) => (
          <React.Fragment key={dayIdx}>
            <div className="flex items-center text-[11px] font-medium text-muted-foreground">
              {DAY_LABELS[dayIdx]}
            </div>
            {row.map((cell) => {
              const intensity = cell ? cell.count / max : 0;
              const opacity = 0.08 + intensity * 0.82;
              return (
                <div
                  key={`${dayIdx}-${cell?.hour ?? 0}`}
                  className={cn(
                    "h-5 rounded-sm bg-primary transition-all duration-150",
                    "hover:scale-110 hover:shadow-[0_0_0_2px_hsl(var(--primary)/0.35)]",
                    "focus-visible:scale-110 focus-visible:outline-none",
                  )}
                  style={{ opacity }}
                  tabIndex={cell ? 0 : -1}
                  title={
                    cell
                      ? `${DAY_LABELS[dayIdx]} · ${cell.hour
                          .toString()
                          .padStart(2, "0")}:00 — ${cell.count} events`
                      : undefined
                  }
                />
              );
            })}
          </React.Fragment>
        ))}
      </div>
      <div className="flex items-center gap-2 self-end text-[10px] text-muted-foreground">
        Less
        {[0.12, 0.3, 0.55, 0.78, 0.95].map((o) => (
          <span
            key={o}
            className="h-3 w-3 rounded-sm bg-primary"
            style={{ opacity: o }}
          />
        ))}
        More
      </div>
    </div>
  );
}
