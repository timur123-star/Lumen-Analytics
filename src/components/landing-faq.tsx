"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";
import { useT } from "@/components/locale-provider";

function FaqItem({
  q,
  a,
  index,
}: {
  q: string;
  a: React.ReactNode;
  index: number;
}) {
  const [open, setOpen] = React.useState(false);
  const id = React.useId();
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-border/70 bg-card/60 backdrop-blur-sm transition-colors",
        open && "border-primary/30 bg-card"
      )}
    >
      <button
        id={`${id}-trigger`}
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left outline-none transition-colors hover:bg-accent/40 focus-visible:bg-accent/40 focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="flex items-center gap-3 text-sm font-medium tracking-tight sm:text-[15px]">
          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-[11px] text-primary">
            {String(index + 1).padStart(2, "0")}
          </span>
          {q}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300 ease-out",
            open && "rotate-180 text-primary"
          )}
        />
      </button>
      {/* CSS grid trick — animates between 0fr / 1fr to reveal content height */}
      <div
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-trigger`}
        className="grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none"
        style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden">
          <div className="px-5 pb-5 pt-1 text-sm leading-relaxed text-muted-foreground">
            {a}
          </div>
        </div>
      </div>
    </div>
  );
}

export function LandingFaq() {
  const t = useT();
  const items = t.landingFaqContent.items;
  return (
    <div className="mx-auto grid max-w-3xl gap-3">
      {items.map((item, i) => (
        <FaqItem key={item.q} index={i} q={item.q} a={item.a} />
      ))}
    </div>
  );
}
