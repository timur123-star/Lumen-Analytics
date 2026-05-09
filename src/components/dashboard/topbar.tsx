"use client";

import * as React from "react";
import { signOut, useSession } from "next-auth/react";
import { toast } from "sonner";
import {
  ChevronDown,
  CommandIcon,
  Keyboard,
  LogOut,
  Menu,
  Search,
  Sparkles,
  UserRound,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { useT } from "@/components/locale-provider";
import { useCommandMenu } from "@/components/dashboard/command-menu";
import { NotificationsBell } from "@/components/dashboard/notifications";
import { useShortcutsDialog } from "@/components/dashboard/shortcuts-dialog";
import { useAiChat } from "@/components/dashboard/ai-chat";
import { cn } from "@/lib/utils";

export function DashboardTopbar({
  onOpenSidebar,
}: {
  onOpenSidebar?: () => void;
}) {
  const { data: session } = useSession();
  const { setOpen: openCommandMenu } = useCommandMenu();
  const { setOpen: openShortcuts } = useShortcutsDialog();
  const { open: openAiChat } = useAiChat();
  const t = useT();
  const [scrolled, setScrolled] = React.useState(false);
  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const user = session?.user;
  const initials = (user?.name ?? "Lumen User")
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-14 items-center gap-2 border-b px-3 transition-all duration-200 sm:gap-3 sm:px-6",
        scrolled
          ? "border-border/70 bg-background/90 shadow-[0_8px_24px_-12px_hsl(var(--foreground)/0.18)] backdrop-blur-md"
          : "border-border/40 bg-background/70 backdrop-blur",
      )}
    >
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={onOpenSidebar}
        aria-label={t.topbar.openMenu}
        title={t.tooltips.openMenu}
      >
        <Menu className="h-4 w-4" />
      </Button>

      <div className="hidden flex-1 items-center md:flex">
        <button
          type="button"
          onClick={() => openCommandMenu(true)}
          aria-label={t.topbar.openSearch}
          className="flex h-9 w-full max-w-md items-center gap-2 rounded-full border border-border/70 bg-muted/40 px-3 text-left text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:border-primary/50 focus-visible:bg-background"
        >
          <Search className="h-4 w-4" />
          <span className="flex-1 truncate">{t.topbar.searchPlaceholder}</span>
          <span className="ml-auto inline-flex items-center gap-1 rounded-md border border-border/80 bg-background/80 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
            <CommandIcon className="h-3 w-3" />K
          </span>
        </button>
      </div>

      <div className="flex flex-1 items-center justify-end gap-1.5 md:flex-none md:gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label={t.topbar.openCommand}
          title={t.tooltips.openCommand}
          onClick={() => openCommandMenu(true)}
        >
          <Search className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="group hidden h-9 gap-1.5 rounded-full border-primary/30 bg-primary/5 text-xs hover:border-primary/60 hover:bg-primary/10 sm:inline-flex"
          onClick={() => openAiChat()}
          title={t.tooltips.askAi}
        >
          <Sparkles className="h-3.5 w-3.5 text-primary transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110" />
          <span className="hidden md:inline">{t.topbar.askAi}</span>
          <span className="md:hidden">{t.topbar.askAiShort}</span>
          <span
            className="ml-1 hidden h-1.5 w-1.5 rounded-full bg-success md:inline-block"
            aria-hidden
          >
            <span className="block h-full w-full animate-ping rounded-full bg-success/60" />
          </span>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full sm:hidden"
          onClick={() => openAiChat()}
          aria-label={t.topbar.askAi}
          title={t.tooltips.askAi}
        >
          <Sparkles className="h-4 w-4 text-primary" />
        </Button>
        <NotificationsBell />
        <LocaleSwitcher className="hidden sm:inline-flex" />
        <ThemeToggle />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              aria-label={t.topbar.accountMenu}
              title={t.tooltips.account}
              className="flex h-9 items-center gap-2 rounded-full border border-border/70 bg-card pl-1 pr-1 text-left text-sm transition-colors hover:border-primary/40 hover:bg-accent sm:pr-2"
            >
              <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-brand-400 to-brand-700 text-xs font-semibold text-white">
                {initials}
              </span>
              <span className="hidden flex-col leading-tight md:flex">
                <span className="text-xs font-semibold">
                  {user?.name ?? "Lumen User"}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  {user?.role ?? t.topbar.member} ·{" "}
                  {user?.workspace ?? "Lumen"}
                </span>
              </span>
              <ChevronDown className="hidden h-3.5 w-3.5 text-muted-foreground md:inline" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>{t.topbar.signedInAs}</DropdownMenuLabel>
            <div className="px-2.5 pb-2 text-xs text-muted-foreground">
              {user?.email ?? "demo@lumenanalytics.io"}
            </div>
            <DropdownMenuSeparator />
            <div className="block px-1.5 pb-1.5 sm:hidden">
              <LocaleSwitcher align="start" />
            </div>
            <DropdownMenuItem
              onClick={() =>
                toast(t.topbar.accountPreferences, {
                  description: t.topbar.accountPreferencesHint,
                })
              }
            >
              <UserRound className="h-4 w-4" /> {t.topbar.accountPreferences}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() =>
                toast(t.topbar.whatsNew, {
                  description: t.topbar.whatsNewHint,
                })
              }
            >
              <Sparkles className="h-4 w-4" /> {t.topbar.whatsNew}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => openShortcuts(true)}>
              <Keyboard className="h-4 w-4" /> {t.topbar.keyboardShortcuts}
              <span className="ml-auto inline-flex items-center rounded border border-border bg-muted px-1.5 text-[10px] font-medium">
                ?
              </span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="text-destructive focus:text-destructive"
            >
              <LogOut className="h-4 w-4" /> {t.common.signOut}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
