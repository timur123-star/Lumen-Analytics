import * as React from "react";

import { cn } from "@/lib/utils";

export function LumenMark({
  className,
  size = 32,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden
    >
      <defs>
        <linearGradient id="lumen-grad" x1="0" y1="0" x2="64" y2="64">
          <stop offset="0%" stopColor="#6f7eff" />
          <stop offset="55%" stopColor="#b794f4" />
          <stop offset="100%" stopColor="#f6a3ff" />
        </linearGradient>
      </defs>
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="16"
        fill="url(#lumen-grad)"
        opacity="0.15"
      />
      <path
        d="M18 14h6v28h22v6H18V14Z"
        fill="url(#lumen-grad)"
      />
      <circle cx="46" cy="20" r="5" fill="url(#lumen-grad)" />
    </svg>
  );
}

export function LumenWordmark({
  className,
  size = 28,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LumenMark size={size} />
      <span className="flex flex-col leading-tight">
        <span className="text-[15px] font-semibold tracking-tight">
          Lumen
        </span>
        <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
          Analytics
        </span>
      </span>
    </span>
  );
}
