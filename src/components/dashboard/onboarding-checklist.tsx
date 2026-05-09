"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowUpRight,
  Check,
  CreditCard,
  KeyRound,
  Sparkles,
  UserPlus,
  Webhook,
  X,
} from "lucide-react";

import { useT, useLocale } from "@/components/locale-provider";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

type StepId = "stripe" | "team" | "apikey" | "webhook" | "askai";

type Step = {
  id: StepId;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  titleKey:
    | "step1Title"
    | "step2Title"
    | "step3Title"
    | "step4Title"
    | "step5Title";
  descKey: "step1Desc" | "step2Desc" | "step3Desc" | "step4Desc" | "step5Desc";
};

const STEPS: Step[] = [
  {
    id: "stripe",
    href: "/settings#integrations",
    icon: CreditCard,
    titleKey: "step1Title",
    descKey: "step1Desc",
  },
  {
    id: "team",
    href: "/team",
    icon: UserPlus,
    titleKey: "step2Title",
    descKey: "step2Desc",
  },
  {
    id: "apikey",
    href: "/developers",
    icon: KeyRound,
    titleKey: "step3Title",
    descKey: "step3Desc",
  },
  {
    id: "webhook",
    href: "/webhooks",
    icon: Webhook,
    titleKey: "step4Title",
    descKey: "step4Desc",
  },
  {
    id: "askai",
    href: "/insights",
    icon: Sparkles,
    titleKey: "step5Title",
    descKey: "step5Desc",
  },
];

const STORAGE_KEY = "lumen-onboarding";
export const ONBOARDING_RESET_EVENT = "lumen-onboarding:reset";

type State = {
  done: Record<StepId, boolean>;
  dismissed: boolean;
};

const INITIAL_STATE: State = {
  done: {
    stripe: false,
    team: false,
    apikey: false,
    webhook: false,
    askai: false,
  },
  dismissed: false,
};

function safeRead(): State {
  if (typeof window === "undefined") return INITIAL_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<State>;
    return {
      done: { ...INITIAL_STATE.done, ...(parsed.done ?? {}) },
      dismissed: parsed.dismissed ?? false,
    };
  } catch {
    return INITIAL_STATE;
  }
}

export function OnboardingChecklist() {
  const t = useT();
  const { format } = useLocale();
  const [state, setState] = React.useState<State>(INITIAL_STATE);
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    setState(safeRead());
    setHydrated(true);
  }, []);

  React.useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state, hydrated]);

  React.useEffect(() => {
    function onReset() {
      setState(INITIAL_STATE);
    }
    window.addEventListener(ONBOARDING_RESET_EVENT, onReset);
    return () => window.removeEventListener(ONBOARDING_RESET_EVENT, onReset);
  }, []);

  if (!hydrated || state.dismissed) return null;

  const total = STEPS.length;
  const doneCount = STEPS.filter((s) => state.done[s.id]).length;
  const allDone = doneCount === total;
  const pct = Math.round((doneCount / total) * 100);

  function toggle(id: StepId) {
    setState((prev) => ({
      ...prev,
      done: { ...prev.done, [id]: !prev.done[id] },
    }));
  }

  function dismiss() {
    setState((prev) => ({ ...prev, dismissed: true }));
    toast(t.onboarding.dismissed, { description: t.onboarding.dismissedDesc });
  }

  return (
    <Card className="relative overflow-hidden border-primary/30 bg-gradient-to-br from-primary/8 via-card to-card">
      <button
        type="button"
        onClick={dismiss}
        aria-label={t.onboarding.dismiss}
        className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <X className="h-3.5 w-3.5" />
      </button>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">
          {allDone ? t.onboarding.completeAll : t.onboarding.title}
        </CardTitle>
        <CardDescription>
          {allDone
            ? t.onboarding.completeAllDesc
            : t.onboarding.description}
        </CardDescription>
        <div className="mt-2 flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="text-[11px] font-medium tabular-nums text-muted-foreground">
            {format(t.onboarding.progress, { done: doneCount, total })}
          </span>
        </div>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
        {STEPS.map((s) => {
          const Icon = s.icon;
          const done = state.done[s.id];
          return (
            <div
              key={s.id}
              className={cn(
                "group flex flex-col gap-2 rounded-xl border p-3 transition-colors",
                done
                  ? "border-success/30 bg-success/5"
                  : "border-border/60 bg-card/60 hover:border-primary/30",
              )}
            >
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => toggle(s.id)}
                  aria-pressed={done}
                  className={cn(
                    "grid h-7 w-7 place-items-center rounded-md transition-colors",
                    done
                      ? "bg-success text-success-foreground"
                      : "bg-muted text-foreground/80 hover:bg-primary/10 hover:text-primary",
                  )}
                >
                  {done ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Icon className="h-3.5 w-3.5" />
                  )}
                </button>
                <Link
                  href={s.href}
                  className="text-muted-foreground hover:text-foreground"
                  aria-label={t.onboarding[s.titleKey]}
                >
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div>
                <p
                  className={cn(
                    "text-[12px] font-semibold leading-tight",
                    done && "text-muted-foreground line-through",
                  )}
                >
                  {t.onboarding[s.titleKey]}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                  {t.onboarding[s.descKey]}
                </p>
              </div>
            </div>
          );
        })}
        {allDone ? (
          <div className="col-span-full mt-1 flex justify-end">
            <Button variant="ghost" size="sm" onClick={dismiss}>
              {t.onboarding.dismiss}
            </Button>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
