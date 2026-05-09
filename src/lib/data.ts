// Deterministic, tasteful mock data generators for the Lumen Analytics demo.
// All series are derived from a seeded PRNG so server and client agree.

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function rand() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type RevenuePoint = {
  date: string;
  mrr: number;
  arr: number;
  newMrr: number;
  churnedMrr: number;
};

export type UsersPoint = {
  date: string;
  total: number;
  active: number;
  signups: number;
  churned: number;
};

export type ChurnPoint = {
  date: string;
  churnRate: number;
  netRevenueRetention: number;
};

export type PlanShare = {
  plan: "Starter" | "Growth" | "Scale" | "Enterprise";
  customers: number;
  revenue: number;
};

export type CountryRevenue = {
  country: string;
  flag: string;
  customers: number;
  revenue: number;
};

export type ActivityEvent = {
  id: string;
  type:
    | "signup"
    | "subscription_started"
    | "subscription_upgraded"
    | "subscription_downgraded"
    | "subscription_cancelled"
    | "invoice_paid"
    | "invoice_failed"
    | "alert_triggered";
  user: { name: string; email: string; avatar: string };
  metadata: Record<string, string | number>;
  amount?: number;
  plan?: PlanShare["plan"];
  source: "web" | "ios" | "android" | "api" | "stripe";
  status: "success" | "warning" | "danger" | "info";
  timestamp: string;
};

export type Customer = {
  id: string;
  name: string;
  email: string;
  company: string;
  plan: PlanShare["plan"];
  mrr: number;
  status: "active" | "trialing" | "paused" | "churned";
  joined: string;
  country: string;
  flag: string;
};

export type DashboardSummary = {
  generatedAt: string;
  kpis: {
    mrr: { value: number; delta: number };
    activeUsers: { value: number; delta: number };
    churnRate: { value: number; delta: number };
    arpu: { value: number; delta: number };
    nrr: { value: number; delta: number };
    ltv: { value: number; delta: number };
  };
  revenue: RevenuePoint[];
  users: UsersPoint[];
  churn: ChurnPoint[];
  plans: PlanShare[];
  geography: CountryRevenue[];
  activity: ActivityEvent[];
  customers: Customer[];
};

const FIRST_NAMES = [
  "Mira",
  "Theo",
  "Ines",
  "Aiko",
  "Noah",
  "Yuki",
  "Lior",
  "Mateo",
  "Sasha",
  "Camila",
  "Felix",
  "Anya",
  "Omar",
  "Priya",
  "Soren",
  "Eliza",
  "Jonas",
  "Nadia",
  "Ravi",
  "Hana",
];

const LAST_NAMES = [
  "Okafor",
  "Lindqvist",
  "Tanaka",
  "Reyes",
  "Volkov",
  "Singh",
  "Marchetti",
  "Andersen",
  "Khoury",
  "Park",
  "Mendez",
  "Yamamoto",
  "Costa",
  "Schultz",
  "Devereux",
  "Rashid",
  "Nakamura",
  "O'Hara",
  "Petrov",
  "Bauer",
];

const COMPANIES = [
  "Northwind Labs",
  "Helix Cloud",
  "Atlas Robotics",
  "Vega Therapeutics",
  "Orbit Studio",
  "Lumen IO",
  "Pulse Mobility",
  "Mosaic Finance",
  "Polaris AI",
  "Forge Capital",
  "Quanta Health",
  "Nimbus Logistics",
  "Tessera Bank",
  "Aurora Climate",
  "Radian Energy",
  "Stratos Travel",
  "Helios Media",
  "Beacon Robotics",
  "Praxis Retail",
  "Echo Defense",
];

const COUNTRIES: { country: string; flag: string }[] = [
  { country: "United States", flag: "🇺🇸" },
  { country: "United Kingdom", flag: "🇬🇧" },
  { country: "Germany", flag: "🇩🇪" },
  { country: "France", flag: "🇫🇷" },
  { country: "Japan", flag: "🇯🇵" },
  { country: "Canada", flag: "🇨🇦" },
  { country: "Australia", flag: "🇦🇺" },
  { country: "Brazil", flag: "🇧🇷" },
  { country: "Sweden", flag: "🇸🇪" },
  { country: "Singapore", flag: "🇸🇬" },
];

const PLAN_PRICE: Record<PlanShare["plan"], number> = {
  Starter: 49,
  Growth: 149,
  Scale: 449,
  Enterprise: 1290,
};

const ACTIVITY_TYPES: ActivityEvent["type"][] = [
  "signup",
  "subscription_started",
  "subscription_upgraded",
  "subscription_downgraded",
  "subscription_cancelled",
  "invoice_paid",
  "invoice_failed",
  "alert_triggered",
];

const ACTIVITY_STATUS: Record<ActivityEvent["type"], ActivityEvent["status"]> = {
  signup: "info",
  subscription_started: "success",
  subscription_upgraded: "success",
  subscription_downgraded: "warning",
  subscription_cancelled: "danger",
  invoice_paid: "success",
  invoice_failed: "danger",
  alert_triggered: "warning",
};

const SOURCES: ActivityEvent["source"][] = [
  "web",
  "ios",
  "android",
  "api",
  "stripe",
];

function pick<T>(rand: () => number, arr: readonly T[]): T {
  return arr[Math.floor(rand() * arr.length)];
}

function avatarFor(name: string) {
  // initials-only, deterministic gradient based on name length
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return initials || "??";
}

function isoDay(daysAgo: number, anchor: Date) {
  const d = new Date(anchor);
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return d.toISOString();
}

function buildRevenueSeries(
  rand: () => number,
  days: number,
  anchor: Date,
): RevenuePoint[] {
  const points: RevenuePoint[] = [];
  let mrr = 86_000;
  for (let i = days - 1; i >= 0; i--) {
    const trend = 1 + (0.0042 + (rand() - 0.45) * 0.006);
    const newMrr = Math.round(1500 + rand() * 3200);
    const churnedMrr = Math.round(400 + rand() * 1600);
    mrr = Math.max(60_000, Math.round(mrr * trend + newMrr - churnedMrr));
    points.push({
      date: isoDay(i, anchor).slice(0, 10),
      mrr,
      arr: mrr * 12,
      newMrr,
      churnedMrr,
    });
  }
  return points;
}

function buildUsersSeries(
  rand: () => number,
  days: number,
  anchor: Date,
): UsersPoint[] {
  const points: UsersPoint[] = [];
  let total = 12_400;
  for (let i = days - 1; i >= 0; i--) {
    const signups = Math.round(80 + rand() * 220);
    const churned = Math.round(20 + rand() * 90);
    total = Math.max(8_000, total + signups - churned);
    const active = Math.round(total * (0.62 + rand() * 0.12));
    points.push({
      date: isoDay(i, anchor).slice(0, 10),
      total,
      active,
      signups,
      churned,
    });
  }
  return points;
}

function buildChurnSeries(
  rand: () => number,
  days: number,
  anchor: Date,
): ChurnPoint[] {
  const points: ChurnPoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const churnRate = 1.6 + rand() * 1.8;
    const netRevenueRetention = 104 + rand() * 14 - churnRate * 0.8;
    points.push({
      date: isoDay(i, anchor).slice(0, 10),
      churnRate: +churnRate.toFixed(2),
      netRevenueRetention: +netRevenueRetention.toFixed(1),
    });
  }
  return points;
}

function buildPlanShare(rand: () => number): PlanShare[] {
  const plans: PlanShare["plan"][] = [
    "Starter",
    "Growth",
    "Scale",
    "Enterprise",
  ];
  const distribution = [0.42, 0.32, 0.18, 0.08];
  const totalCustomers = 1820;
  return plans.map((plan, idx) => {
    const customers = Math.round(
      totalCustomers * distribution[idx] * (0.92 + rand() * 0.16),
    );
    const revenue = customers * PLAN_PRICE[plan];
    return { plan, customers, revenue };
  });
}

function buildGeography(rand: () => number): CountryRevenue[] {
  const totalCustomers = 1820;
  const weights = [0.34, 0.13, 0.11, 0.08, 0.07, 0.07, 0.06, 0.05, 0.05, 0.04];
  return COUNTRIES.map((c, idx) => {
    const noise = 0.85 + rand() * 0.3;
    const customers = Math.max(
      8,
      Math.round(totalCustomers * weights[idx] * noise),
    );
    const revenue =
      customers * (160 + rand() * 240) * (1 + (idx === 0 ? 0.4 : 0));
    return {
      ...c,
      customers,
      revenue: Math.round(revenue),
    };
  });
}

function buildCustomers(rand: () => number, count: number): Customer[] {
  const customers: Customer[] = [];
  const plans: PlanShare["plan"][] = [
    "Starter",
    "Growth",
    "Scale",
    "Enterprise",
  ];
  const planWeights = [0.42, 0.32, 0.18, 0.08];
  const statuses: Customer["status"][] = [
    "active",
    "active",
    "active",
    "trialing",
    "paused",
    "churned",
  ];
  for (let i = 0; i < count; i++) {
    const first = pick(rand, FIRST_NAMES);
    const last = pick(rand, LAST_NAMES);
    const company = pick(rand, COMPANIES);
    const country = pick(rand, COUNTRIES);
    let plan: PlanShare["plan"] = "Starter";
    const r = rand();
    let acc = 0;
    for (let p = 0; p < plans.length; p++) {
      acc += planWeights[p];
      if (r <= acc) {
        plan = plans[p];
        break;
      }
    }
    const status = pick(rand, statuses);
    const joined = new Date(
      Date.UTC(2024, 0, 1) + Math.floor(rand() * 16 * 30 * 86400_000),
    ).toISOString();
    customers.push({
      id: `cus_${(i + 1).toString().padStart(4, "0")}`,
      name: `${first} ${last}`,
      email: `${first.toLowerCase()}.${last.toLowerCase().replace(/[^a-z]/g, "")}@${company
        .toLowerCase()
        .replace(/[^a-z]/g, "")}.com`,
      company,
      plan,
      mrr: status === "churned" ? 0 : PLAN_PRICE[plan],
      status,
      joined,
      country: country.country,
      flag: country.flag,
    });
  }
  return customers;
}

function buildActivity(
  rand: () => number,
  customers: Customer[],
  count: number,
  anchor: Date,
): ActivityEvent[] {
  const events: ActivityEvent[] = [];
  for (let i = 0; i < count; i++) {
    const type = pick(rand, ACTIVITY_TYPES);
    const customer = pick(rand, customers);
    const minutesAgo = Math.floor(rand() * 60 * 24 * 14);
    const ts = new Date(anchor.getTime() - minutesAgo * 60_000).toISOString();
    const metadata: ActivityEvent["metadata"] = {
      ip: `${20 + Math.floor(rand() * 200)}.${Math.floor(rand() * 256)}.${Math.floor(
        rand() * 256,
      )}.${Math.floor(rand() * 256)}`,
    };
    let amount: number | undefined;
    let plan: PlanShare["plan"] | undefined;
    if (
      type === "subscription_started" ||
      type === "subscription_upgraded" ||
      type === "subscription_downgraded" ||
      type === "invoice_paid" ||
      type === "invoice_failed"
    ) {
      plan = customer.plan;
      amount = PLAN_PRICE[plan];
      metadata.plan = plan;
    }
    if (type === "alert_triggered") {
      metadata.rule = pick(rand, [
        "MRR drop > 5%",
        "Daily churn anomaly",
        "Failed payments spike",
        "Trial-to-paid drop",
      ]);
    }
    events.push({
      id: `evt_${(i + 1).toString().padStart(4, "0")}`,
      type,
      user: {
        name: customer.name,
        email: customer.email,
        avatar: avatarFor(customer.name),
      },
      metadata,
      amount,
      plan,
      source: pick(rand, SOURCES),
      status: ACTIVITY_STATUS[type],
      timestamp: ts,
    });
  }
  return events.sort(
    (a, b) =>
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  );
}

const ANCHOR = new Date(Date.UTC(2026, 4, 8, 12, 0, 0));

let cached: DashboardSummary | null = null;

export function getDashboardData(): DashboardSummary {
  if (cached) return cached;
  const rand = mulberry32(20260508);
  const revenue = buildRevenueSeries(rand, 180, ANCHOR);
  const users = buildUsersSeries(rand, 180, ANCHOR);
  const churn = buildChurnSeries(rand, 90, ANCHOR);
  const plans = buildPlanShare(rand);
  const geography = buildGeography(rand);
  const customers = buildCustomers(rand, 60);
  const activity = buildActivity(rand, customers, 80, ANCHOR);

  const lastRev = revenue[revenue.length - 1];
  const prevRev = revenue[revenue.length - 31] ?? revenue[0];
  const lastUsers = users[users.length - 1];
  const prevUsers = users[users.length - 31] ?? users[0];
  const lastChurn = churn[churn.length - 1];
  const prevChurn = churn[churn.length - 31] ?? churn[0];
  const arpu = Math.round(lastRev.mrr / lastUsers.active);
  const prevArpu = Math.round(prevRev.mrr / prevUsers.active);

  cached = {
    generatedAt: ANCHOR.toISOString(),
    kpis: {
      mrr: {
        value: lastRev.mrr,
        delta: ((lastRev.mrr - prevRev.mrr) / prevRev.mrr) * 100,
      },
      activeUsers: {
        value: lastUsers.active,
        delta:
          ((lastUsers.active - prevUsers.active) / prevUsers.active) * 100,
      },
      churnRate: {
        value: lastChurn.churnRate,
        delta: lastChurn.churnRate - prevChurn.churnRate,
      },
      arpu: {
        value: arpu,
        delta: ((arpu - prevArpu) / prevArpu) * 100,
      },
      nrr: {
        value: lastChurn.netRevenueRetention,
        delta:
          lastChurn.netRevenueRetention - prevChurn.netRevenueRetention,
      },
      ltv: {
        value: Math.round(arpu * (1 / (lastChurn.churnRate / 100)) * 0.42),
        delta: 4.6,
      },
    },
    revenue,
    users,
    churn,
    plans,
    geography,
    activity,
    customers,
  };
  return cached;
}

export function getRevenueWindow(days = 30): RevenuePoint[] {
  const data = getDashboardData().revenue;
  return data.slice(-days);
}

export function getUsersWindow(days = 30): UsersPoint[] {
  const data = getDashboardData().users;
  return data.slice(-days);
}

export function getChurnWindow(days = 30): ChurnPoint[] {
  const data = getDashboardData().churn;
  return data.slice(-days);
}

// ---------------------------------------------------------------------------
// Derived series for /revenue, /growth and /insights pages.
// All functions are pure on top of getDashboardData() so they remain
// deterministic.
// ---------------------------------------------------------------------------

export type CohortRow = {
  cohort: string;
  size: number;
  retention: number[];
};

export function getCohorts(): CohortRow[] {
  const rand = mulberry32(7777);
  const months = [
    "2025-08",
    "2025-09",
    "2025-10",
    "2025-11",
    "2025-12",
    "2026-01",
    "2026-02",
    "2026-03",
    "2026-04",
    "2026-05",
  ];
  return months.map((cohort, idx) => {
    const size = Math.round(220 + rand() * 260 + idx * 28);
    const periods = months.length - idx;
    let retention = 1;
    const series: number[] = [];
    for (let i = 0; i < periods; i++) {
      if (i === 0) {
        retention = 1;
      } else {
        const base = 0.93 - i * 0.022;
        retention = Math.max(0.42, retention * (base + rand() * 0.04));
      }
      series.push(+retention.toFixed(3));
    }
    return { cohort, size, retention: series };
  });
}

export type FunnelStep = {
  step: string;
  description: string;
  value: number;
  conversionFromPrev: number | null;
};

export function getFunnel(): FunnelStep[] {
  const visits = 48_200;
  const signups = 9_640;
  const activated = 5_780;
  const trial = 4_120;
  const paid = 1_980;
  const expansion = 612;
  const steps = [
    { step: "Marketing visit", description: "lumenanalytics.app sessions", value: visits },
    { step: "Signup", description: "Workspace created", value: signups },
    { step: "Activated", description: "Connected first data source", value: activated },
    { step: "Trial", description: "Started 14-day Growth trial", value: trial },
    { step: "Paid", description: "Converted to a paid plan", value: paid },
    { step: "Expansion", description: "Upgraded plan within 90 days", value: expansion },
  ];
  let prev: number | null = null;
  return steps.map((s) => {
    const conv = prev === null ? null : s.value / prev;
    prev = s.value;
    return { ...s, conversionFromPrev: conv };
  });
}

export type AcquisitionSource = {
  source: string;
  visitors: number;
  signups: number;
  customers: number;
  mrr: number;
};

export function getAcquisitionSources(): AcquisitionSource[] {
  return [
    { source: "Organic search", visitors: 18_900, signups: 4_120, customers: 612, mrr: 92_400 },
    { source: "Direct", visitors: 11_400, signups: 2_840, customers: 488, mrr: 71_300 },
    { source: "Product Hunt", visitors: 6_200, signups: 1_180, customers: 142, mrr: 18_900 },
    { source: "Referral", visitors: 4_800, signups: 920, customers: 168, mrr: 24_700 },
    { source: "Paid", visitors: 4_300, signups: 410, customers: 36, mrr: 5_400 },
    { source: "Newsletter", visitors: 2_600, signups: 170, customers: 24, mrr: 3_500 },
  ];
}

export type InsightId =
  | "ins_mrr_growth"
  | "ins_trial_conv"
  | "ins_invoice_failed"
  | "ins_nrr"
  | "ins_geo"
  | "ins_alert_quiet";

export type InsightContent = {
  title: string;
  detail: string;
  metric: string;
};

export type Insight = InsightContent & {
  id: InsightId;
  severity: "info" | "good" | "warning" | "alert";
  delta: number;
};

const INSIGHT_DATA: ReadonlyArray<{
  id: InsightId;
  severity: Insight["severity"];
  delta: number;
}> = [
  { id: "ins_mrr_growth", severity: "good", delta: 18.4 },
  { id: "ins_trial_conv", severity: "warning", delta: -7 },
  { id: "ins_invoice_failed", severity: "alert", delta: 130 },
  { id: "ins_nrr", severity: "good", delta: 1.2 },
  { id: "ins_geo", severity: "info", delta: 27 },
  { id: "ins_alert_quiet", severity: "info", delta: 0 },
];

const FALLBACK_INSIGHT_CONTENT: Record<InsightId, InsightContent> = {
  ins_mrr_growth: {
    title: "MRR is accelerating",
    detail:
      "Daily new MRR is up 18.4% over the trailing 14 days. Growth tier is the primary driver — ~62% of the lift comes from Starter→Growth upgrades.",
    metric: "+$14,820 net new",
  },
  ins_trial_conv: {
    title: "Trial-to-paid is slipping on Growth",
    detail:
      "Conversion dropped from 31% to 24% over 7 days. Cohorts that reached the 'connect a data source' step still convert at 38%. Consider an in-product nudge on day 3.",
    metric: "−7 pp",
  },
  ins_invoice_failed: {
    title: "Failed payments anomaly",
    detail:
      "Invoice failures spiked 2.3× yesterday vs the trailing 30-day median. 78% are concentrated on cards issued in 🇩🇪 Germany — likely a 3DS challenge change at one issuer.",
    metric: "23 invoices",
  },
  ins_nrr: {
    title: "NRR holding above 110%",
    detail:
      "Net revenue retention is at 112.4% on the 90-day trailing window. Expansion MRR is offsetting a small uptick in voluntary churn at the Starter tier.",
    metric: "112.4%",
  },
  ins_geo: {
    title: "Singapore is your fastest-growing region",
    detail:
      "Customers in 🇸🇬 SG grew 27% MoM and ARPU is 19% above your global average. Worth a tailored landing experiment.",
    metric: "+27% MoM",
  },
  ins_alert_quiet: {
    title: "Slack alerts quiet for 11 days",
    detail:
      "No anomaly alerts have fired in Slack for 11 days. Either thresholds are too loose or the business is unusually steady — review the rules in Settings → Notifications.",
    metric: "11 days",
  },
};

/**
 * Returns the seeded insight feed. Pass a localized content map (typically
 * `t.insightsContent` from the active dictionary) to translate titles, details
 * and metric labels. Falls back to English when no map is provided or a key is
 * missing.
 */
export function getInsights(
  content?: Partial<Record<InsightId, InsightContent>>,
): Insight[] {
  return INSIGHT_DATA.map((d) => {
    const c = content?.[d.id] ?? FALLBACK_INSIGHT_CONTENT[d.id];
    return { ...d, ...c };
  });
}

export type ForecastPoint = {
  date: string;
  actual: number | null;
  forecast: number;
  upper: number;
  lower: number;
};

export function getForecast(days = 30): ForecastPoint[] {
  const data = getDashboardData().revenue;
  const history = data.slice(-30);
  const last = history[history.length - 1];
  const trend = (last.mrr - history[0].mrr) / history.length;
  const rand = mulberry32(424242);
  const out: ForecastPoint[] = history.map((p) => ({
    date: p.date,
    actual: p.mrr,
    forecast: p.mrr,
    upper: p.mrr,
    lower: p.mrr,
  }));
  let cursor = last.mrr;
  const ANCHOR_DATE = new Date(Date.UTC(2026, 4, 8, 12, 0, 0));
  for (let i = 1; i <= days; i++) {
    const noise = (rand() - 0.5) * 1200;
    cursor = cursor + trend + noise;
    const spread = 1800 + i * 320;
    const d = new Date(ANCHOR_DATE);
    d.setUTCDate(d.getUTCDate() + i);
    out.push({
      date: d.toISOString().slice(0, 10),
      actual: null,
      forecast: Math.round(cursor),
      upper: Math.round(cursor + spread),
      lower: Math.round(cursor - spread),
    });
  }
  return out;
}

export type TopCustomer = Customer & { contribution: number };

export function getTopCustomersByMrr(limit = 8): TopCustomer[] {
  const customers = getDashboardData().customers;
  const sorted = [...customers]
    .filter((c) => c.status !== "churned")
    .sort((a, b) => b.mrr - a.mrr)
    .slice(0, limit);
  const totalMrr = customers.reduce((acc, c) => acc + c.mrr, 0) || 1;
  return sorted.map((c) => ({
    ...c,
    contribution: c.mrr / totalMrr,
  }));
}

// ---------------------------------------------------------------------------
// Customer detail helpers
// ---------------------------------------------------------------------------

export type CustomerMrrPoint = {
  date: string;
  mrr: number;
};

export type CustomerInvoice = {
  id: string;
  date: string;
  amount: number;
  status: "paid" | "failed" | "refunded" | "open";
  number: string;
};

export type CustomerDetail = {
  customer: Customer;
  health: { score: number; label: "excellent" | "good" | "watch" | "at-risk" };
  ltv: number;
  arpu: number;
  events: ActivityEvent[];
  mrrHistory: CustomerMrrPoint[];
  invoices: CustomerInvoice[];
  metrics: {
    sessions30d: number;
    apiCalls30d: number;
    seats: number;
    integrations: number;
  };
};

export function getCustomerById(id: string): CustomerDetail | null {
  const data = getDashboardData();
  const customer = data.customers.find((c) => c.id === id);
  if (!customer) return null;

  // Use a per-customer seeded PRNG so each detail page is deterministic.
  const seed = id.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const rand = mulberry32(seed * 7919);

  const events = data.activity
    .filter((e) => e.user.email === customer.email)
    .slice(0, 10);

  const months = 12;
  const mrrHistory: CustomerMrrPoint[] = [];
  let cursor =
    customer.status === "churned"
      ? PLAN_PRICE[customer.plan] * 0.85
      : PLAN_PRICE[customer.plan] * 0.62;
  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(ANCHOR);
    date.setUTCDate(1);
    date.setUTCMonth(date.getUTCMonth() - i);
    if (i === 0 && customer.status === "churned") {
      cursor = 0;
    } else {
      const drift = 1 + (rand() - 0.4) * 0.18;
      cursor = Math.max(0, Math.round(cursor * drift));
    }
    mrrHistory.push({ date: date.toISOString().slice(0, 10), mrr: cursor });
  }
  if (mrrHistory.length > 0 && customer.status !== "churned") {
    mrrHistory[mrrHistory.length - 1].mrr = customer.mrr;
  }

  const invoices: CustomerInvoice[] = [];
  for (let i = 0; i < 8; i++) {
    const d = new Date(ANCHOR);
    d.setUTCDate(d.getUTCDate() - i * 30);
    const status: CustomerInvoice["status"] =
      i === 0 && customer.status === "trialing"
        ? "open"
        : rand() < 0.04
          ? "failed"
          : "paid";
    invoices.push({
      id: `inv_${customer.id}_${(i + 1).toString().padStart(2, "0")}`,
      date: d.toISOString(),
      amount: customer.status === "churned" && i === 0 ? 0 : PLAN_PRICE[customer.plan],
      status,
      number: `LMN-${customer.id.slice(-4).toUpperCase()}-${(8 - i)
        .toString()
        .padStart(4, "0")}`,
    });
  }

  const planMultiplier =
    customer.plan === "Enterprise"
      ? 4
      : customer.plan === "Scale"
        ? 2.6
        : customer.plan === "Growth"
          ? 1.4
          : 1;
  const baseScore =
    customer.status === "active"
      ? 72
      : customer.status === "trialing"
        ? 58
        : customer.status === "paused"
          ? 38
          : 12;
  const score = Math.min(
    99,
    Math.max(2, Math.round(baseScore + rand() * 22 - 6 + planMultiplier * 2)),
  );
  const label: CustomerDetail["health"]["label"] =
    score >= 80
      ? "excellent"
      : score >= 60
        ? "good"
        : score >= 35
          ? "watch"
          : "at-risk";

  const arpu = Math.round(customer.mrr || PLAN_PRICE[customer.plan] / 2);
  const ltv = Math.round(
    mrrHistory.reduce((acc, p) => acc + p.mrr, 0) +
      (customer.status === "active" ? customer.mrr * 12 : 0),
  );

  return {
    customer,
    health: { score, label },
    ltv,
    arpu,
    events,
    mrrHistory,
    invoices,
    metrics: {
      sessions30d: Math.round(40 + rand() * 240 * planMultiplier),
      apiCalls30d: Math.round(800 + rand() * 12_000 * planMultiplier),
      seats: Math.max(
        1,
        Math.round(planMultiplier * (customer.status === "active" ? 4 : 1)),
      ),
      integrations: Math.max(0, Math.round(rand() * 4 * planMultiplier)),
    },
  };
}

// ---------------------------------------------------------------------------
// Activity heatmap (hour-of-day × day-of-week)
// ---------------------------------------------------------------------------

export type HeatmapCell = {
  day: number; // 0 = Mon, 6 = Sun
  hour: number; // 0..23
  count: number;
};

export function getActivityHeatmap(): HeatmapCell[] {
  const rand = mulberry32(99119);
  const cells: HeatmapCell[] = [];
  for (let d = 0; d < 7; d++) {
    for (let h = 0; h < 24; h++) {
      const isWeekend = d >= 5;
      const businessHours = h >= 9 && h <= 18;
      const base = isWeekend ? 4 : businessHours ? 38 : 9;
      const peak = !isWeekend && h >= 13 && h <= 16 ? 18 : 0;
      const noise = rand() * 12;
      cells.push({
        day: d,
        hour: h,
        count: Math.round(base + peak + noise),
      });
    }
  }
  return cells;
}
