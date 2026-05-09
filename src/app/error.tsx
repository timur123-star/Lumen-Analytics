"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Magnetic } from "@/components/magnetic";
import { useT } from "@/components/locale-provider";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useT();
  React.useEffect(() => {
    console.error("Unhandled application error", error);
  }, [error]);

  return (
    <main className="relative min-h-screen overflow-hidden bg-background">
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_20%_-10%,hsl(var(--destructive)/0.16),transparent_60%),radial-gradient(circle_at_85%_110%,hsl(var(--primary)/0.14),transparent_60%)]"
        aria-hidden
      />
      <div className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center gap-8 px-6 py-16 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-destructive/40 bg-destructive/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-destructive">
          <AlertTriangle className="h-3.5 w-3.5" />
          {t.errors.crashTitle}
        </span>
        <div className="flex flex-col gap-3">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {t.errors.crashTitle}
          </h1>
          <p className="mx-auto max-w-xl text-sm text-muted-foreground sm:text-base">
            {t.errors.crashDesc}
          </p>
          {error?.digest ? (
            <code className="mx-auto inline-block rounded-md bg-muted/40 px-2 py-1 font-mono text-[11px] text-muted-foreground">
              digest · {error.digest}
            </code>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Magnetic strength={12} radius={70}>
            <Button onClick={() => reset()}>
              <RefreshCw className="h-4 w-4" />
              {t.errors.crashRetry}
            </Button>
          </Magnetic>
          <Button asChild variant="outline">
            <Link href="/dashboard">
              <Home className="h-4 w-4" />
              {t.errors.crashGoHome}
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
