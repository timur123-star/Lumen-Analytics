"use client";

import * as React from "react";
import { Check, Globe } from "lucide-react";

import { cn } from "@/lib/utils";
import { useLocale } from "@/components/locale-provider";
import { LOCALES, LOCALE_NAMES, type Locale } from "@/lib/i18n/locales";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

/**
 * NOVA-style locale switcher: a globe pill on the topbar that opens a popover
 * listing all four locales with a flag emoji, native name, and a check next
 * to the active one. Picking a locale persists the cookie and reloads so SSR
 * pages re-render in the new language.
 */
export function LocaleSwitcher({
  className,
  align = "end",
}: {
  className?: string;
  align?: "start" | "center" | "end";
}) {
  const { locale, setLocale, t } = useLocale();
  const [open, setOpen] = React.useState(false);
  const active = LOCALE_NAMES[locale];

  const handleSelect = (next: Locale) => {
    setOpen(false);
    if (next === locale) return;
    setLocale(next);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={t.locale.switchLanguage}
          title={t.locale.switchLanguage}
          className={cn(
            "inline-flex h-9 items-center gap-1.5 rounded-full border border-border/70 bg-background/60 px-2.5 text-xs font-medium text-foreground/90 backdrop-blur transition-colors hover:border-primary/40 hover:bg-accent",
            className,
          )}
        >
          <Globe className="h-4 w-4" />
          <span aria-hidden className="text-base leading-none">
            {active.flag}
          </span>
          <span className="hidden font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground md:inline">
            {active.code}
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        align={align}
        sideOffset={8}
        className="w-56 p-1.5"
      >
        <p className="px-2 pb-1.5 pt-1 text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          {t.locale.selectLanguage}
        </p>
        <ul className="flex flex-col gap-0.5">
          {LOCALES.map((code) => {
            const meta = LOCALE_NAMES[code];
            const isActive = code === locale;
            return (
              <li key={code}>
                <button
                  type="button"
                  onClick={() => handleSelect(code)}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-xs transition-colors hover:bg-accent",
                    isActive && "bg-accent/60",
                  )}
                >
                  <span aria-hidden className="text-base leading-none">
                    {meta.flag}
                  </span>
                  <span className="flex-1">
                    <span className="block text-sm font-medium leading-tight">
                      {meta.native}
                    </span>
                    <span className="block text-[10px] uppercase tracking-wider text-muted-foreground">
                      {meta.label}
                    </span>
                  </span>
                  {isActive ? (
                    <Check className="h-3.5 w-3.5 text-primary" />
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
