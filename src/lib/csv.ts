export function toCsv<T>(
  rows: T[],
  columns: { header: string; accessor: (row: T) => string | number | null | undefined }[],
): string {
  const escape = (raw: string | number | null | undefined) => {
    if (raw === null || raw === undefined) return "";
    const value = String(raw);
    if (/[",\n]/.test(value)) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  };
  const header = columns.map((c) => escape(c.header)).join(",");
  const body = rows
    .map((row) =>
      columns.map((c) => escape(c.accessor(row))).join(","),
    )
    .join("\n");
  return `${header}\n${body}`;
}

export function downloadCsv(filename: string, csv: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
