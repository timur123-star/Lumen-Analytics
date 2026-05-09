"use client";

import * as React from "react";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button, type ButtonProps } from "@/components/ui/button";
import { downloadCsv } from "@/lib/csv";
import { fireConfetti } from "@/lib/confetti";
import { useT } from "@/components/locale-provider";
import { format } from "@/lib/i18n/format";

type CsvCell = string | number | boolean | null | undefined;

type Props = Omit<ButtonProps, "onClick" | "children"> & {
  /** Filename WITHOUT extension. We append `-YYYY-MM-DD.csv`. */
  filenamePrefix: string;
  /** CSV header row. */
  headers: string[];
  /**
   * CSV body rows, already projected to primitives. Same length as `headers`
   * is expected. We accept primitives only (no functions / no class instances)
   * so the prop survives the server → client component boundary in Next.js
   * App Router.
   */
  rows: CsvCell[][];
  /** Label rendered next to the icon. Defaults to t.common.export. */
  label?: React.ReactNode;
  /** Toast title shown on success. Defaults to t.toasts.csvExported. */
  toastTitle?: string;
  /** Toast description template. `{n}` replaced with row count. */
  toastDescription?: string;
};

function escapeCell(value: CsvCell): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (str.includes(",") || str.includes("\"") || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function rowsToCsv(headers: string[], rows: CsvCell[][]): string {
  const lines = [headers.map(escapeCell).join(",")];
  for (const row of rows) {
    lines.push(row.map(escapeCell).join(","));
  }
  return lines.join("\n");
}

/**
 * A reusable, fully-wired CSV export button for the dashboard pages. The
 * caller projects rows to primitives on the server, so the prop is fully
 * serializable across the server/client boundary.
 */
export function MetricsExportButton({
  filenamePrefix,
  headers,
  rows,
  label,
  toastTitle,
  toastDescription,
  className,
  variant = "outline",
  size = "sm",
  ...rest
}: Props) {
  const t = useT();
  const [busy, setBusy] = React.useState(false);
  const buttonRef = React.useRef<HTMLButtonElement | null>(null);

  const handleClick = React.useCallback(() => {
    if (busy) return;
    setBusy(true);
    // Yield a tick so the button can paint the loading state.
    queueMicrotask(() => {
      try {
        const csv = rowsToCsv(headers, rows);
        const date = new Date().toISOString().slice(0, 10);
        downloadCsv(`${filenamePrefix}-${date}.csv`, csv);
        const title = toastTitle ?? t.toasts.csvExported;
        const tplDesc =
          toastDescription ?? t.toasts.csvExportedDesc ?? "{n} rows saved.";
        toast.success(title, {
          description: format(tplDesc, { n: rows.length.toLocaleString() }),
        });
        // Confetti burst from the button itself — small wow moment.
        const node = buttonRef.current;
        if (node && typeof window !== "undefined") {
          const rect = node.getBoundingClientRect();
          fireConfetti({
            origin: {
              x: (rect.left + rect.width / 2) / window.innerWidth,
              y: (rect.top + rect.height / 2) / window.innerHeight,
            },
            particleCount: 70,
            spread: 60,
          });
        }
      } catch (err) {
        toast.error(t.toasts.networkError, {
          description:
            err instanceof Error
              ? err.message
              : t.toasts.networkErrorDesc,
        });
      } finally {
        window.setTimeout(() => setBusy(false), 320);
      }
    });
  }, [busy, headers, rows, filenamePrefix, toastTitle, toastDescription, t]);

  return (
    <Button
      ref={buttonRef}
      type="button"
      variant={variant}
      size={size}
      className={className}
      onClick={handleClick}
      disabled={busy || rows.length === 0}
      aria-busy={busy}
      {...rest}
    >
      {busy ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Download className="h-4 w-4" />
      )}
      {label ?? t.common.export}
    </Button>
  );
}
