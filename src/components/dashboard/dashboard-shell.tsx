"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { DashboardSidebar } from "./sidebar";
import { DashboardTopbar } from "./topbar";
import { CommandMenuProvider } from "@/components/dashboard/command-menu";
import { ShortcutsDialogProvider } from "@/components/dashboard/shortcuts-dialog";
import { AiChatProvider } from "@/components/dashboard/ai-chat";
import { useT } from "@/components/locale-provider";
import { BackToTop } from "@/components/back-to-top";
import type {
  ActivityEvent,
  CountryRevenue,
  Customer,
  PlanShare,
} from "@/lib/data";

export function DashboardShell({
  children,
  commandIndex,
}: {
  children: React.ReactNode;
  commandIndex: {
    customers: Customer[];
    countries: Pick<CountryRevenue, "country" | "flag">[];
    plans: Pick<PlanShare, "plan">[];
    recentEvents: ActivityEvent[];
  };
}) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const router = useRouter();
  const { setTheme, resolvedTheme } = useTheme();
  const t = useT();

  React.useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <AiChatProvider>
    <CommandMenuProvider index={commandIndex}>
      <ShortcutsDialogProvider
        onNavigate={(path) => router.push(path)}
        onToggleTheme={() =>
          setTheme(resolvedTheme === "dark" ? "light" : "dark")
        }
        onRefresh={() =>
          toast.success(t.toasts.refresh, {
            description: t.toasts.refreshDesc,
          })
        }
      >
      <div className="flex min-h-screen bg-background text-foreground">
        <div className="hidden lg:flex">
          <DashboardSidebar />
        </div>

        <div
          className={cn(
            "fixed inset-0 z-40 flex lg:hidden",
            mobileOpen ? "pointer-events-auto" : "pointer-events-none",
          )}
        >
          <div
            className={cn(
              "absolute inset-0 bg-background/70 backdrop-blur-sm transition-opacity",
              mobileOpen ? "opacity-100" : "opacity-0",
            )}
            onClick={() => setMobileOpen(false)}
          />
          <div
            className={cn(
              "relative h-full w-72 max-w-[85%] -translate-x-full transition-transform",
              mobileOpen && "translate-x-0",
            )}
          >
            <DashboardSidebar onNavigate={() => setMobileOpen(false)} />
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-2 top-2"
              onClick={() => setMobileOpen(false)}
              aria-label={t.common.close}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <DashboardTopbar onOpenSidebar={() => setMobileOpen(true)} />
          <main
            id="main"
            className="container-app flex-1 py-5 sm:py-8"
          >
            {children}
          </main>
        </div>
        <BackToTop />
      </div>
      </ShortcutsDialogProvider>
    </CommandMenuProvider>
    </AiChatProvider>
  );
}
