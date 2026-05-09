import {
  getCohorts,
  getDashboardData,
  getFunnel,
  getInsights,
  getTopCustomersByMrr,
  getCustomerById,
  type CustomerDetail,
} from "@/lib/data";
import type { Locale } from "@/lib/i18n/locales";
import { getDictionary } from "@/lib/i18n/dictionary";

/**
 * A deterministic, data-grounded "offline" answer used when GROQ_API_KEY is
 * not configured. The point is that the demo experience still works: the user
 * clicks "AI summary" and sees a useful, page-aware summary computed from the
 * seeded dashboard snapshot, in their own language. When GROQ is configured,
 * this is bypassed and a real LLM response streams instead.
 */
type OfflineKind =
  | "dashboard"
  | "revenue"
  | "growth"
  | "customer"
  | "insights"
  | "billing"
  | "generic";

const CUR = (v: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(v);

const NUM = (v: number, compact = false) =>
  new Intl.NumberFormat("en-US", {
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: 1,
  }).format(v);

const PCT = (v: number, digits = 1) =>
  `${v >= 0 ? "+" : ""}${v.toFixed(digits)}%`;

function detectKind(prompt: string): { kind: OfflineKind; customerId?: string } {
  const lower = prompt.toLowerCase();
  const idMatch = prompt.match(/cus_[a-z0-9_-]+/i);
  if (idMatch) return { kind: "customer", customerId: idMatch[0] };
  if (/mrr|arr|revenue|expansion|churned mrr|выруч|доход|ingres|дохід/.test(lower))
    return { kind: "revenue" };
  if (/cohort|funnel|signup|acquisition|growth|conversi|воронк|когорт|регистр|когорти|воронки/.test(lower))
    return { kind: "growth" };
  if (/insight|anomal|risk|forecast|прогноз|анома|риски|инсайт|інсайт|прогно|riesgo|alerta|incidenc/.test(lower))
    return { kind: "insights" };
  if (/billing|invoice|plan|upgrade|оплат|план|тариф|підписк|подписк|factur|ascender/.test(lower))
    return { kind: "billing" };
  if (/dashboard|overview|обзор|огляд|resumen|summary/.test(lower))
    return { kind: "dashboard" };
  return { kind: "generic" };
}

const STRINGS: Record<
  Locale,
  {
    badge: string;
    fallbackHeader: string;
    sections: {
      dashboard: string;
      revenue: string;
      growth: string;
      insights: string;
      billing: string;
      customer: string;
      generic: string;
    };
    labels: {
      mrr: string;
      arr: string;
      activeCustomers: string;
      churn: string;
      arpu: string;
      nrr: string;
      ltv: string;
      newMrr30: string;
      churnedMrr30: string;
      netNew30: string;
      topCustomers: string;
      topMarkets: string;
      planMix: string;
      cohorts: string;
      funnel: string;
      activeInsights: string;
      currentPlan: string;
      lifetimeSpend: string;
      nextStep: string;
      reply: string;
    };
    hint: string;
  }
> = {
  en: {
    badge: "Demo mode · grounded in seeded dashboard data",
    fallbackHeader:
      "Lumen AI is running in demo mode (no GROQ_API_KEY set). Here is a snapshot of the workspace, computed locally:",
    sections: {
      dashboard: "Workspace summary",
      revenue: "Revenue summary",
      growth: "Growth & funnel summary",
      insights: "Active insights",
      billing: "Billing snapshot",
      customer: "Customer snapshot",
      generic: "What I can see in this workspace",
    },
    labels: {
      mrr: "MRR",
      arr: "ARR",
      activeCustomers: "Active users",
      churn: "Churn rate",
      arpu: "ARPU",
      nrr: "NRR",
      ltv: "LTV",
      newMrr30: "New MRR (30d)",
      churnedMrr30: "Churned MRR (30d)",
      netNew30: "Net new (30d)",
      topCustomers: "Top customers by MRR",
      topMarkets: "Top markets",
      planMix: "Plan mix",
      cohorts: "Recent cohorts",
      funnel: "Signup funnel (last 30 days)",
      activeInsights: "Insights surfaced for this week",
      currentPlan: "Current plan",
      lifetimeSpend: "Lifetime spend",
      nextStep: "Next step",
      reply: "Tip",
    },
    hint: "Add `GROQ_API_KEY` to your environment to switch this to a real-time LLM-powered answer.",
  },
  ru: {
    badge: "Демо-режим · данные из посеянного дашборда",
    fallbackHeader:
      "Lumen AI работает в демо-режиме (GROQ_API_KEY не задан). Вот срез рабочего пространства, посчитанный локально:",
    sections: {
      dashboard: "Сводка по воркспейсу",
      revenue: "Сводка по выручке",
      growth: "Рост и воронка",
      insights: "Активные инсайты",
      billing: "Биллинг — кратко",
      customer: "Клиент — кратко",
      generic: "Что видно в воркспейсе",
    },
    labels: {
      mrr: "MRR",
      arr: "ARR",
      activeCustomers: "Активные пользователи",
      churn: "Churn rate",
      arpu: "ARPU",
      nrr: "NRR",
      ltv: "LTV",
      newMrr30: "Новый MRR (30д)",
      churnedMrr30: "Ушедший MRR (30д)",
      netNew30: "Net new (30д)",
      topCustomers: "Топ клиентов по MRR",
      topMarkets: "Топ рынков",
      planMix: "Распределение планов",
      cohorts: "Последние когорты",
      funnel: "Воронка регистраций (30д)",
      activeInsights: "Что подсветили инсайты на этой неделе",
      currentPlan: "Текущий план",
      lifetimeSpend: "Заплатили всего",
      nextStep: "Следующий шаг",
      reply: "Подсказка",
    },
    hint: "Чтобы переключить ответ на реальный LLM, добавьте `GROQ_API_KEY` в окружение.",
  },
  uk: {
    badge: "Демо-режим · дані з посіяного дашборду",
    fallbackHeader:
      "Lumen AI працює у демо-режимі (GROQ_API_KEY не задано). Ось зріз робочого простору, порахований локально:",
    sections: {
      dashboard: "Зведення по воркспейсу",
      revenue: "Зведення по виручці",
      growth: "Ріст і воронка",
      insights: "Активні інсайти",
      billing: "Білінг — коротко",
      customer: "Клієнт — коротко",
      generic: "Що видно у воркспейсі",
    },
    labels: {
      mrr: "MRR",
      arr: "ARR",
      activeCustomers: "Активні користувачі",
      churn: "Churn rate",
      arpu: "ARPU",
      nrr: "NRR",
      ltv: "LTV",
      newMrr30: "Новий MRR (30д)",
      churnedMrr30: "Втрачений MRR (30д)",
      netNew30: "Net new (30д)",
      topCustomers: "Топ клієнтів за MRR",
      topMarkets: "Топ ринків",
      planMix: "Розподіл планів",
      cohorts: "Останні когорти",
      funnel: "Воронка реєстрацій (30д)",
      activeInsights: "Що підсвітили інсайти цього тижня",
      currentPlan: "Поточний план",
      lifetimeSpend: "Сплачено за весь час",
      nextStep: "Наступний крок",
      reply: "Підказка",
    },
    hint: "Щоб переключитися на справжню LLM-відповідь, додай `GROQ_API_KEY` у середовище.",
  },
  es: {
    badge: "Modo demo · basado en los datos seedeados del dashboard",
    fallbackHeader:
      "Lumen AI funciona en modo demo (no hay GROQ_API_KEY). Aquí va una foto del workspace, calculada localmente:",
    sections: {
      dashboard: "Resumen del workspace",
      revenue: "Resumen de ingresos",
      growth: "Crecimiento y embudo",
      insights: "Insights activos",
      billing: "Facturación rápida",
      customer: "Cliente rápido",
      generic: "Lo que veo en este workspace",
    },
    labels: {
      mrr: "MRR",
      arr: "ARR",
      activeCustomers: "Usuarios activos",
      churn: "Churn rate",
      arpu: "ARPU",
      nrr: "NRR",
      ltv: "LTV",
      newMrr30: "Nuevo MRR (30d)",
      churnedMrr30: "MRR perdido (30d)",
      netNew30: "Net new (30d)",
      topCustomers: "Top clientes por MRR",
      topMarkets: "Top mercados",
      planMix: "Mix de planes",
      cohorts: "Cohortes recientes",
      funnel: "Embudo de signup (30d)",
      activeInsights: "Insights destacados esta semana",
      currentPlan: "Plan actual",
      lifetimeSpend: "Total facturado",
      nextStep: "Siguiente paso",
      reply: "Tip",
    },
    hint: "Para cambiar a una respuesta real de LLM, añade `GROQ_API_KEY` al entorno.",
  },
};

function fmtCustomerSection(detail: CustomerDetail, l: Locale): string {
  const { customer, health, ltv, arpu, invoices } = detail;
  const labels = STRINGS[l].labels;
  const lines: string[] = [];
  lines.push(`### ${customer.name} · ${customer.company}`);
  lines.push("");
  lines.push(
    `- ${labels.currentPlan}: **${customer.plan}** · ${CUR(customer.mrr)}/mo`,
  );
  lines.push(`- Health: **${health.label}** (score ${health.score})`);
  lines.push(
    `- ${labels.ltv}: ${CUR(ltv)} · ${labels.arpu}: ${CUR(arpu)}`,
  );
  lines.push(`- Country: ${customer.flag} ${customer.country}`);
  lines.push(`- Status: ${customer.status}`);
  if (invoices.length > 0) {
    const paid = invoices.filter((i) => i.status === "paid");
    const failed = invoices.filter((i) => i.status === "failed");
    lines.push(
      `- Invoices: ${paid.length} paid · ${failed.length} failed · last ${
        invoices[0]?.number ?? "—"
      }`,
    );
  }
  return lines.join("\n");
}

export function buildOfflineAnswer(
  prompt: string,
  locale: Locale,
): string {
  const data = getDashboardData();
  const k = data.kpis;
  const top = getTopCustomersByMrr(5);
  const insights = getInsights(getDictionary(locale).insightsContent).slice(0, 3);
  const cohorts = getCohorts().slice(-3);
  const funnel = getFunnel();
  const last30Revenue = data.revenue.slice(-30);
  const newMrr30 = last30Revenue.reduce((acc, p) => acc + p.newMrr, 0);
  const churnedMrr30 = last30Revenue.reduce((acc, p) => acc + p.churnedMrr, 0);
  const netNew30 = newMrr30 - churnedMrr30;
  const totalPlanCustomers =
    data.plans.reduce((acc, p) => acc + p.customers, 0) || 1;

  const s = STRINGS[locale] ?? STRINGS.en;
  const labels = s.labels;
  const detected = detectKind(prompt);

  const lines: string[] = [];
  lines.push(`> ${s.badge}`);
  lines.push("");
  lines.push(s.fallbackHeader);
  lines.push("");

  switch (detected.kind) {
    case "customer": {
      const detail = detected.customerId
        ? getCustomerById(detected.customerId)
        : null;
      lines.push(`## ${s.sections.customer}`);
      lines.push("");
      if (detail) {
        lines.push(fmtCustomerSection(detail, locale));
      } else {
        lines.push(`### ${s.sections.dashboard}`);
        lines.push("");
        lines.push(
          `- ${labels.mrr}: **${CUR(k.mrr.value)}** (${PCT(k.mrr.delta)})`,
        );
        lines.push(
          `- ${labels.activeCustomers}: ${NUM(k.activeUsers.value)} (${PCT(k.activeUsers.delta)})`,
        );
        lines.push(
          `- ${labels.churn}: ${k.churnRate.value.toFixed(2)}% (${k.churnRate.delta >= 0 ? "+" : ""}${k.churnRate.delta.toFixed(2)}pp)`,
        );
      }
      break;
    }
    case "revenue": {
      lines.push(`## ${s.sections.revenue}`);
      lines.push("");
      lines.push(
        `- ${labels.mrr}: **${CUR(k.mrr.value)}** (${PCT(k.mrr.delta)})`,
      );
      lines.push(
        `- ${labels.arr}: **${CUR(k.mrr.value * 12)}** · ${labels.arpu}: ${CUR(k.arpu.value)}`,
      );
      lines.push(
        `- ${labels.newMrr30}: ${CUR(newMrr30)} · ${labels.churnedMrr30}: ${CUR(churnedMrr30)}`,
      );
      lines.push(
        `- ${labels.netNew30}: **${CUR(netNew30)}** · ${labels.nrr}: ${k.nrr.value.toFixed(1)}%`,
      );
      lines.push("");
      lines.push(`### ${labels.planMix}`);
      lines.push("");
      for (const p of data.plans) {
        const share = ((p.customers / totalPlanCustomers) * 100).toFixed(1);
        lines.push(
          `- **${p.plan}** — ${NUM(p.customers)} customers · ${share}% · ${CUR(p.revenue)} MRR`,
        );
      }
      lines.push("");
      lines.push(`### ${labels.topMarkets}`);
      lines.push("");
      for (const g of data.geography.slice(0, 4)) {
        lines.push(
          `- ${g.flag} ${g.country} — ${CUR(g.revenue)} · ${g.customers} customers`,
        );
      }
      break;
    }
    case "growth": {
      lines.push(`## ${s.sections.growth}`);
      lines.push("");
      lines.push(
        `- ${labels.activeCustomers}: **${NUM(k.activeUsers.value)}** (${PCT(k.activeUsers.delta)})`,
      );
      lines.push(`- ${labels.netNew30}: ${CUR(netNew30)}`);
      lines.push("");
      lines.push(`### ${labels.cohorts}`);
      lines.push("");
      for (const c of cohorts) {
        const m1 = c.retention[1] ?? 0;
        const m3 = c.retention[3] ?? 0;
        lines.push(
          `- **${c.cohort}** — ${c.size} signups · M1 ${m1.toFixed(0)}% · M3 ${m3.toFixed(0)}%`,
        );
      }
      lines.push("");
      lines.push(`### ${labels.funnel}`);
      lines.push("");
      for (const step of funnel) {
        const conv =
          step.conversionFromPrev !== null
            ? ` (${(step.conversionFromPrev * 100).toFixed(1)}%)`
            : "";
        lines.push(`- **${step.step}** — ${NUM(step.value)}${conv}`);
      }
      break;
    }
    case "insights": {
      lines.push(`## ${s.sections.insights}`);
      lines.push("");
      for (const i of insights) {
        lines.push(`### ${i.title}`);
        lines.push("");
        lines.push(`> ${i.detail}`);
        lines.push("");
      }
      break;
    }
    case "billing": {
      lines.push(`## ${s.sections.billing}`);
      lines.push("");
      lines.push(`- ${labels.currentPlan}: **Growth** · ${CUR(99)}/mo`);
      lines.push(`- ${labels.lifetimeSpend}: ${CUR(99 * 5 + 29)}`);
      lines.push(
        `- ${labels.activeCustomers}: ${NUM(k.activeUsers.value)} · ${labels.mrr}: ${CUR(k.mrr.value)}`,
      );
      lines.push("");
      lines.push(`### ${labels.nextStep}`);
      lines.push("");
      const totalCustomers = data.plans.reduce(
        (acc, p) => acc + p.customers,
        0,
      );
      const planLimit = 10_000;
      const headroom = Math.max(
        0,
        Math.round(((planLimit - totalCustomers) / planLimit) * 100),
      );
      lines.push(
        `Tracked customers are at ${NUM(totalCustomers)} / ${NUM(planLimit)} — you have ~${headroom}% headroom on the Growth plan, no need to upgrade this month.`,
      );
      break;
    }
    case "dashboard":
    case "generic":
    default: {
      lines.push(`## ${s.sections.dashboard}`);
      lines.push("");
      lines.push(
        `- ${labels.mrr}: **${CUR(k.mrr.value)}** (${PCT(k.mrr.delta)}) · ${labels.arr}: ${CUR(k.mrr.value * 12)}`,
      );
      lines.push(
        `- ${labels.activeCustomers}: ${NUM(k.activeUsers.value)} (${PCT(k.activeUsers.delta)})`,
      );
      lines.push(
        `- ${labels.churn}: ${k.churnRate.value.toFixed(2)}% (${k.churnRate.delta >= 0 ? "+" : ""}${k.churnRate.delta.toFixed(2)}pp) · ${labels.nrr}: ${k.nrr.value.toFixed(1)}%`,
      );
      lines.push(
        `- ${labels.arpu}: ${CUR(k.arpu.value)} · ${labels.ltv}: ${CUR(k.ltv.value)}`,
      );
      lines.push(
        `- ${labels.netNew30}: **${CUR(netNew30)}** (new ${CUR(newMrr30)} − churn ${CUR(churnedMrr30)})`,
      );
      lines.push("");
      lines.push(`### ${labels.topCustomers}`);
      lines.push("");
      for (const c of top) {
        lines.push(
          `- ${c.name} (${c.company}) — ${CUR(c.mrr)}/mo · ${c.plan} · ${c.country}`,
        );
      }
      lines.push("");
      lines.push(`### ${labels.activeInsights}`);
      lines.push("");
      for (const i of insights) {
        lines.push(`- **${i.title}** — ${i.detail}`);
      }
      break;
    }
  }

  lines.push("");
  lines.push("---");
  lines.push(`_${labels.reply}: ${s.hint}_`);

  return lines.join("\n");
}

/**
 * Stream the offline answer back to the client as the same NDJSON `{delta}`
 * shape that the real Groq stream uses — so the chat UI doesn't need to
 * special-case demo mode. Tokens are emitted in tiny groups for a typewriter
 * feel.
 */
export function offlineAnswerStream(
  prompt: string,
  locale: Locale,
): Response {
  const text = buildOfflineAnswer(prompt, locale);
  const encoder = new TextEncoder();
  // Split into character groups for a nice typing animation.
  const tokens: string[] = [];
  // Word-level splitting keeps spaces — emit "word " per chunk.
  const re = /(\S+\s*|\s+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) tokens.push(m[0]);

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for (const token of tokens) {
          controller.enqueue(
            encoder.encode(JSON.stringify({ delta: token }) + "\n"),
          );
          // Tiny throttle for typewriter feel without slowing the demo too much.
          await new Promise((r) => setTimeout(r, 6));
        }
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
