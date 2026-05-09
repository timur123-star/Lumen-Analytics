"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import {
  Activity,
  ArrowRight,
  Github,
  HelpCircle,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Moon,
  Receipt,
  Settings,
  ShieldAlert,
  Sparkles,
  Sun,
  Tag,
  Target,
  UserPlus,
  Users,
  Wallet,
  Webhook,
} from "lucide-react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import type { Customer, ActivityEvent } from "@/lib/data";
import { formatCurrency } from "@/lib/utils";
import { useAiChat } from "@/components/dashboard/ai-chat";
import { useLocale } from "@/components/locale-provider";

type CommandIndex = {
  customers: Customer[];
  countries: { country: string; flag: string }[];
  plans: { plan: string }[];
  recentEvents: ActivityEvent[];
};

const CommandMenuContext = React.createContext<{
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
} | null>(null);

export function useCommandMenu() {
  const ctx = React.useContext(CommandMenuContext);
  if (!ctx) {
    throw new Error("useCommandMenu must be used inside <CommandMenuProvider>");
  }
  return ctx;
}

/**
 * True if the keyboard event currently targets an editable surface (input,
 * textarea, contentEditable). Used to bail out of the global "/" hotkey for
 * non-modifier keystrokes — but ⌘K itself still works inside inputs.
 */
function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (target.isContentEditable) return true;
  return false;
}

/**
 * Layout-independent detection for the "K" key. Some Linux + RU/UK keyboards
 * report `key: "л"` (Cyrillic) and `code: "KeyK"`, others report `key: "k"`.
 * Spanish layouts are fine with `key: "k"` but we normalise just in case.
 */
function isKKey(event: KeyboardEvent): boolean {
  if (event.code === "KeyK") return true;
  const k = event.key.toLowerCase();
  return k === "k" || k === "л";
}

/**
 * Linear-style "go-to" navigation. Press `g`, then a second letter within
 * 1.5s to jump: g d → /dashboard, g r → /revenue, g g → /growth, g i →
 * /insights, g a → /activity, g c → /customers, g t → /team, g k →
 * /developers, g w → /webhooks, g l → /audit, g b → /billing, g s →
 * /settings.
 *
 * Map is keyed off `KeyboardEvent.code` so it works on any keyboard
 * layout (RU/UK/ES/EN). The leading "g" itself is also matched by
 * `code === "KeyG"`.
 */
const GOTO_MAP: Record<string, string> = {
  KeyD: "/dashboard",
  KeyR: "/revenue",
  KeyG: "/growth",
  KeyI: "/insights",
  KeyA: "/activity",
  KeyC: "/customers",
  KeyT: "/team",
  KeyK: "/developers",
  KeyW: "/webhooks",
  KeyL: "/audit",
  KeyB: "/billing",
  KeyS: "/settings",
};

export function CommandMenuProvider({
  index,
  children,
}: {
  index: CommandIndex;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const router = useRouter();
  const { setTheme, resolvedTheme } = useTheme();
  const { open: openAiChat } = useAiChat();
  const { t, locale } = useLocale();
  const gotoPendingRef = React.useRef<{ at: number } | null>(null);
  const gotoTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    const clearPending = () => {
      gotoPendingRef.current = null;
      if (gotoTimerRef.current !== null) {
        window.clearTimeout(gotoTimerRef.current);
        gotoTimerRef.current = null;
      }
    };

    const handler = (event: KeyboardEvent) => {
      // ⌘K / Ctrl+K — open the palette. Works across QWERTY/AZERTY and
      // Russian / Ukrainian layouts. Works inside <input>/<textarea>.
      if ((event.metaKey || event.ctrlKey) && !event.altKey && isKKey(event)) {
        event.preventDefault();
        event.stopPropagation();
        setOpen((prev) => !prev);
        clearPending();
        return;
      }
      // Modifier-prefixed shortcuts shouldn't trigger `g`-sequences.
      if (event.metaKey || event.ctrlKey || event.altKey) {
        clearPending();
        return;
      }
      // No `g`-sequences while the user is typing somewhere else.
      if (isEditableTarget(event.target)) {
        clearPending();
        if (
          event.key === "/" &&
          !event.metaKey &&
          !event.ctrlKey &&
          !event.altKey
        ) {
          // "/" inside an input is intentional text — don't intercept.
        }
        return;
      }
      // "/" → open palette only when we're not typing somewhere else.
      if (event.key === "/") {
        event.preventDefault();
        setOpen(true);
        clearPending();
        return;
      }
      // Two-key `g X` go-to sequences (Linear-style).
      if (gotoPendingRef.current) {
        const target = GOTO_MAP[event.code];
        gotoPendingRef.current = null;
        if (gotoTimerRef.current !== null) {
          window.clearTimeout(gotoTimerRef.current);
          gotoTimerRef.current = null;
        }
        if (target) {
          event.preventDefault();
          setOpen(false);
          router.push(target);
        }
        return;
      }
      if (event.code === "KeyG") {
        gotoPendingRef.current = { at: Date.now() };
        // Auto-clear after 1.5s so a stray `g` keypress doesn't hijack
        // the next form input.
        gotoTimerRef.current = window.setTimeout(() => {
          gotoPendingRef.current = null;
          gotoTimerRef.current = null;
        }, 1500);
        return;
      }
    };
    // Use capture so browser/extension shortcuts don't swallow it first.
    window.addEventListener("keydown", handler, { capture: true });
    return () => {
      window.removeEventListener("keydown", handler, { capture: true });
      clearPending();
    };
  }, [router]);

  const navigate = React.useCallback(
    (href: string) => {
      setOpen(false);
      router.push(href);
    },
    [router],
  );

  const toggle = React.useCallback(() => setOpen((prev) => !prev), []);
  const value = React.useMemo(
    () => ({ open, setOpen, toggle }),
    [open, toggle],
  );

  const footer = (
    <>
      <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="inline-flex items-center gap-1">
          <kbd className="inline-flex h-4 min-w-4 items-center justify-center rounded border border-border/80 bg-background/70 px-1 font-mono text-[10px] uppercase">
            ↑
          </kbd>
          <kbd className="inline-flex h-4 min-w-4 items-center justify-center rounded border border-border/80 bg-background/70 px-1 font-mono text-[10px] uppercase">
            ↓
          </kbd>
          <span>{t.commandMenu.hintNavigate}</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <kbd className="inline-flex h-4 items-center justify-center rounded border border-border/80 bg-background/70 px-1 font-mono text-[10px] uppercase">
            ↵
          </kbd>
          <span>{t.commandMenu.hintSelect}</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <kbd className="inline-flex h-4 items-center justify-center rounded border border-border/80 bg-background/70 px-1 font-mono text-[10px] uppercase">
            ESC
          </kbd>
          <span>{t.commandMenu.hintClose}</span>
        </span>
      </span>
      <span className="hidden items-center gap-1.5 sm:inline-flex">
        <Sparkles className="h-3 w-3 text-primary" />
        <span>{t.commandMenu.poweredBy}</span>
      </span>
    </>
  );

  return (
    <CommandMenuContext.Provider value={value}>
      {children}
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        label={t.commandMenu.label}
        description={t.commandMenu.description}
        closeLabel={t.common.close}
        footer={footer}
      >
        <CommandInput placeholder={t.commandMenu.placeholder} />
        <CommandList>
          <CommandEmpty>{t.commandMenu.empty}</CommandEmpty>

          <CommandGroup heading={t.commandMenu.sectionNav}>
            <CommandItem onSelect={() => navigate("/dashboard")}>
              <LayoutDashboard /> {t.sidebar.overview}
              <CommandShortcut>G D</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => navigate("/revenue")}>
              <Wallet /> {t.sidebar.revenue}
              <CommandShortcut>G R</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => navigate("/growth")}>
              <Target /> {t.sidebar.growth}
              <CommandShortcut>G G</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => navigate("/insights")}>
              <Sparkles /> {t.sidebar.aiInsights}
              <CommandShortcut>G I</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => navigate("/activity")}>
              <Activity /> {t.sidebar.activity}
              <CommandShortcut>G A</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => navigate("/customers")}>
              <Users /> {t.sidebar.customers}
              <CommandShortcut>G C</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => navigate("/team")}>
              <UserPlus /> {t.sidebar.team}
              <CommandShortcut>G T</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => navigate("/developers")}>
              <KeyRound /> {t.sidebar.developers}
              <CommandShortcut>G K</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => navigate("/webhooks")}>
              <Webhook /> {t.sidebar.webhooks}
              <CommandShortcut>G W</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => navigate("/audit")}>
              <ShieldAlert /> {t.sidebar.audit}
              <CommandShortcut>G L</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => navigate("/billing")}>
              <Receipt /> {t.sidebar.billing}
              <CommandShortcut>G B</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => navigate("/settings")}>
              <Settings /> {t.sidebar.settings}
              <CommandShortcut>G S</CommandShortcut>
            </CommandItem>
            <CommandItem
              onSelect={() => {
                setOpen(false);
                window.open("/pricing", "_blank");
              }}
            >
              <Tag /> {t.pricingPage.eyebrow}
            </CommandItem>
            <CommandItem onSelect={() => navigate("/help")}>
              <HelpCircle /> {t.sidebar.help}
            </CommandItem>
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading={t.commandMenu.sectionActions}>
            <CommandItem
              onSelect={() => {
                setOpen(false);
                toast.success(t.commandMenu.refreshToast, {
                  description: t.commandMenu.refreshToastDesc,
                });
              }}
            >
              <ArrowRight /> {t.commandMenu.actionRefresh}
            </CommandItem>
            <CommandItem
              onSelect={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
              }
            >
              {resolvedTheme === "dark" ? <Sun /> : <Moon />}
              {t.commandMenu.actionToggleTheme}
            </CommandItem>
            <CommandItem
              onSelect={() => {
                setOpen(false);
                openAiChat();
              }}
            >
              <Sparkles /> {t.commandMenu.actionAskAi}
              <CommandShortcut>⌘ J</CommandShortcut>
            </CommandItem>
            <CommandItem
              onSelect={() => {
                setOpen(false);
                window.open(
                  "https://github.com/timur123-star/Lumen-Analytics",
                  "_blank",
                );
              }}
            >
              <Github /> {t.helpPage.resourcesTitle}
            </CommandItem>
            <CommandItem
              onSelect={() => {
                setOpen(false);
                signOut({ callbackUrl: "/login" });
              }}
            >
              <LogOut /> {t.commandMenu.actionSignOut}
            </CommandItem>
          </CommandGroup>

          {index.customers.length > 0 ? (
            <>
              <CommandSeparator />
              <CommandGroup heading={t.commandMenu.sectionCustomers}>
                {index.customers.slice(0, 8).map((c) => (
                  <CommandItem
                    key={c.id}
                    value={`customer ${c.name} ${c.company} ${c.email} ${c.plan}`}
                    onSelect={() =>
                      navigate(
                        `/customers?status=${
                          c.status
                        }&q=${encodeURIComponent(c.name)}`,
                      )
                    }
                  >
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-400 to-brand-700 text-[10px] font-semibold text-white">
                      {c.name
                        .split(" ")
                        .map((p) => p[0])
                        .filter(Boolean)
                        .slice(0, 2)
                        .join("")
                        .toUpperCase()}
                    </span>
                    <span className="flex flex-col leading-tight">
                      <span className="text-xs font-medium">{c.name}</span>
                      <span className="text-[10px] text-muted-foreground">
                        {c.company} · {c.plan}
                      </span>
                    </span>
                    <CommandShortcut>{formatCurrency(c.mrr, { locale })}</CommandShortcut>
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          ) : null}

          {index.countries.length > 0 ? (
            <>
              <CommandSeparator />
              <CommandGroup heading={t.commandMenu.sectionCountries}>
                {index.countries.map((c) => (
                  <CommandItem
                    key={c.country}
                    value={`country ${c.country}`}
                    onSelect={() =>
                      navigate(
                        `/customers?country=${encodeURIComponent(c.country)}`,
                      )
                    }
                  >
                    <span className="text-base leading-none">{c.flag}</span>
                    {c.country}
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          ) : null}

          {index.plans.length > 0 ? (
            <>
              <CommandSeparator />
              <CommandGroup heading={t.commandMenu.sectionPlans}>
                {index.plans.map((p) => (
                  <CommandItem
                    key={p.plan}
                    value={`plan ${p.plan}`}
                    onSelect={() =>
                      navigate(`/customers?plan=${p.plan.toLowerCase()}`)
                    }
                  >
                    <span className="inline-flex items-center rounded-md border border-border/60 bg-muted/40 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider">
                      {p.plan}
                    </span>
                    {p.plan}
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          ) : null}
        </CommandList>
      </CommandDialog>
    </CommandMenuContext.Provider>
  );
}
