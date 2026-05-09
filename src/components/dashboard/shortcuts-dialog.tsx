"use client";

import * as React from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useT } from "@/components/locale-provider";

type ShortcutKey = keyof ReturnType<typeof useT>["shortcuts"];

const SHORTCUT_GROUPS: {
  groupKey: "sectionNav" | "sectionActions";
  items: { keys: string[]; labelKey: ShortcutKey }[];
}[] = [
  {
    groupKey: "sectionNav",
    items: [
      { keys: ["⌘", "K"], labelKey: "openCommand" },
      { keys: ["⌘", "J"], labelKey: "askAi" },
      { keys: ["G", "D"], labelKey: "goDashboard" },
      { keys: ["G", "R"], labelKey: "goRevenue" },
      { keys: ["G", "G"], labelKey: "goGrowth" },
      { keys: ["G", "I"], labelKey: "goInsights" },
      { keys: ["G", "A"], labelKey: "goActivity" },
      { keys: ["G", "C"], labelKey: "goCustomers" },
      { keys: ["G", "B"], labelKey: "goBilling" },
      { keys: ["G", "S"], labelKey: "goSettings" },
    ],
  },
  {
    groupKey: "sectionActions",
    items: [
      { keys: ["?"], labelKey: "openShortcuts" },
      { keys: ["T"], labelKey: "toggleTheme" },
      { keys: ["R"], labelKey: "refreshData" },
      { keys: ["Esc"], labelKey: "closeOverlays" },
    ],
  },
];

const NAV_MAP: Record<string, string> = {
  d: "/dashboard",
  r: "/revenue",
  g: "/growth",
  i: "/insights",
  a: "/activity",
  c: "/customers",
  b: "/billing",
  s: "/settings",
};

const ShortcutsContext = React.createContext<{
  setOpen: (open: boolean) => void;
} | null>(null);

export function useShortcutsDialog() {
  const ctx = React.useContext(ShortcutsContext);
  if (!ctx) {
    throw new Error("useShortcutsDialog must be used inside <ShortcutsDialogProvider>");
  }
  return ctx;
}

export function ShortcutsDialogProvider({
  children,
  onNavigate,
  onToggleTheme,
  onRefresh,
}: {
  children: React.ReactNode;
  onNavigate: (path: string) => void;
  onToggleTheme: () => void;
  onRefresh: () => void;
}) {
  const [open, setOpen] = React.useState(false);
  const lastG = React.useRef(0);
  const t = useT();

  React.useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (event.key === "?") {
        event.preventDefault();
        setOpen(true);
        return;
      }

      const k = event.key.toLowerCase();
      const now = Date.now();

      // "g <key>" sequences for navigation
      if (k === "g") {
        lastG.current = now;
        return;
      }
      if (now - lastG.current < 1200 && NAV_MAP[k]) {
        lastG.current = 0;
        event.preventDefault();
        onNavigate(NAV_MAP[k]);
        return;
      }

      if (k === "t") {
        event.preventDefault();
        onToggleTheme();
        return;
      }
      if (k === "r") {
        event.preventDefault();
        onRefresh();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onNavigate, onToggleTheme, onRefresh]);

  return (
    <ShortcutsContext.Provider value={{ setOpen }}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{t.shortcuts.title}</DialogTitle>
            <DialogDescription>{t.shortcuts.description}</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {SHORTCUT_GROUPS.map((group) => (
              <div key={group.groupKey} className="flex flex-col gap-2">
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                  {t.shortcuts[group.groupKey]}
                </p>
                <ul className="flex flex-col gap-1.5">
                  {group.items.map((item) => (
                    <li
                      key={item.labelKey}
                      className="flex items-center justify-between gap-3 rounded-md px-2 py-1 text-xs"
                    >
                      <span className="text-muted-foreground">
                        {t.shortcuts[item.labelKey]}
                      </span>
                      <span className="flex items-center gap-1">
                        {item.keys.map((k) => (
                          <kbd
                            key={k}
                            className="inline-flex h-5 min-w-5 items-center justify-center rounded border border-border bg-muted px-1.5 text-[10px] font-medium tabular-nums text-foreground"
                          >
                            {k}
                          </kbd>
                        ))}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </ShortcutsContext.Provider>
  );
}
