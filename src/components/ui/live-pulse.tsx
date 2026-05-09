import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * A small "live" indicator: a pulsing green dot followed by an
 * optional label.  Used in card headers, the topbar and metric
 * footers to communicate that the data is updating.
 */
export function LivePulse({
  label,
  className,
}: {
  label?: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground",
        className,
      )}
    >
      <span className="live-pulse" aria-hidden />
      {label ? <span>{label}</span> : null}
    </span>
  );
}
