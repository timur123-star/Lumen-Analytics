"use client";

import * as React from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useT } from "@/components/locale-provider";
import { format } from "@/lib/i18n/format";
import { downloadCsv, toCsv } from "@/lib/csv";

export function BillingYearlyButton({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const t = useT();
  return (
    <Button
      variant="outline"
      size="sm"
      className={className}
      onClick={() =>
        toast.success(t.billingExtras.yearlyToast, {
          description: t.billingExtras.yearlyToastDesc,
        })
      }
    >
      {children}
    </Button>
  );
}

export function BillingUpdatePaymentButton() {
  const t = useT();
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() =>
        toast(t.billingExtras.paymentToast, {
          description: t.billingExtras.paymentToastDesc,
        })
      }
    >
      {t.billingPage.paymentChange}
    </Button>
  );
}

export type BillingInvoice = {
  id: string;
  number: string;
  date: string;
  amount: number;
  status: "paid" | "open" | "failed";
  period: string;
};

export function BillingExportButton({
  invoices,
}: {
  invoices: BillingInvoice[];
}) {
  const t = useT();
  function handleExport() {
    const csv = toCsv(invoices, [
      { header: "Invoice", accessor: (i) => i.number },
      { header: "Date", accessor: (i) => i.date },
      { header: "Period", accessor: (i) => i.period },
      { header: "Amount (USD)", accessor: (i) => i.amount },
      { header: "Status", accessor: (i) => i.status },
    ]);
    downloadCsv(`lumen-invoices-${new Date().toISOString().slice(0, 10)}.csv`, csv);
    toast.success(t.billingPage.exportToast, {
      description: format(t.billingPage.exportToastDesc, {
        n: invoices.length.toLocaleString(),
      }),
    });
  }
  return (
    <Button variant="outline" size="sm" onClick={handleExport}>
      <Download className="h-4 w-4" />
      {t.common.export}
    </Button>
  );
}

export function BillingReceiptButton({
  invoice,
  amountFormatted,
  statusLabel,
}: {
  invoice: BillingInvoice;
  amountFormatted: string;
  statusLabel: string;
}) {
  const t = useT();
  function handleDownload() {
    const lines = [
      t.billingPage.receiptHeader,
      "",
      `${t.billingPage.receiptInvoiceLabel}: ${invoice.number}`,
      `${t.billingPage.receiptDateLabel}: ${invoice.date}`,
      `${t.billingPage.receiptPeriodLabel}: ${invoice.period}`,
      `${t.billingPage.receiptAmountLabel}: ${amountFormatted}`,
      `${t.billingPage.receiptStatusLabel}: ${statusLabel}`,
      `${t.billingPage.receiptWorkspaceLabel}: ${t.billingPage.receiptWorkspaceValue}`,
      "",
      t.billingPage.receiptFooter,
      "",
    ];
    const blob = new Blob([lines.join("\n")], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${invoice.number}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(t.billingPage.receiptToast, {
      description: format(t.billingPage.receiptToastDesc, {
        number: invoice.number,
      }),
    });
  }
  return (
    <Button
      variant="ghost"
      size="sm"
      className="h-7 gap-1 text-[11px]"
      onClick={handleDownload}
    >
      <Download className="h-3 w-3" />
      PDF
    </Button>
  );
}
