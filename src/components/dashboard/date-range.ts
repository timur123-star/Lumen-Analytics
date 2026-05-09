export type RangeKey = "7d" | "30d" | "90d" | "12m";

export const RANGE_OPTIONS: { value: RangeKey; label: string }[] = [
  { value: "7d", label: "7d" },
  { value: "30d", label: "30d" },
  { value: "90d", label: "90d" },
  { value: "12m", label: "12m" },
];

export function rangeToDays(key: string | undefined | null): number {
  switch (key) {
    case "7d":
      return 7;
    case "90d":
      return 90;
    case "12m":
      return 180;
    case "30d":
    default:
      return 30;
  }
}

export function rangeLabel(key: string | undefined | null): string {
  switch (key) {
    case "7d":
      return "Last 7 days";
    case "90d":
      return "Last 90 days";
    case "12m":
      return "Last 12 months";
    case "30d":
    default:
      return "Last 30 days";
  }
}

export function normaliseRange(key: string | undefined | null): RangeKey {
  if (key === "7d" || key === "90d" || key === "12m") return key;
  return "30d";
}
