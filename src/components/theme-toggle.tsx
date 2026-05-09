"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { cn } from "@/lib/utils";
import { useT } from "@/components/locale-provider";
import { useRadialTheme } from "@/components/radial-theme";

/**
 * NOVA-style theme toggle — single tap that flips between dark and light with
 * a radial reveal animation centered at the click origin. The icon swaps with
 * a CSS rotate/scale transition (no framer-motion dep needed).
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  const radial = useRadialTheme();
  const t = useT();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted ? resolvedTheme === "dark" : true;

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    const next = isDark ? "light" : "dark";
    if (radial) {
      radial.trigger(next, { x: event.clientX, y: event.clientY });
    } else {
      setTheme(next);
    }
  };

  return (
    <button
      type="button"
      aria-label={t.theme.toggle}
      title={t.theme.toggle}
      onClick={handleClick}
      className={cn(
        "relative inline-flex size-9 items-center justify-center rounded-full border border-border/70 bg-background/60 backdrop-blur transition-colors hover:border-primary/40 hover:bg-accent",
        className,
      )}
    >
      <Sun
        className={cn(
          "absolute h-[18px] w-[18px] transition-all duration-300",
          isDark
            ? "rotate-90 scale-0 opacity-0"
            : "rotate-0 scale-100 opacity-100",
        )}
      />
      <Moon
        className={cn(
          "absolute h-[18px] w-[18px] transition-all duration-300",
          isDark
            ? "rotate-0 scale-100 opacity-100"
            : "-rotate-90 scale-0 opacity-0",
        )}
      />
    </button>
  );
}
