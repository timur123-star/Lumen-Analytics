import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { cookies } from "next/headers";

import { authOptions } from "@/lib/auth";
import { AI_SYSTEM_PROMPT, buildAiContext } from "@/lib/ai-context";
import { offlineAnswerStream } from "@/lib/ai-offline";
import {
  LOCALE_COOKIE,
  LOCALE_NAMES,
  isLocale,
  normalizeLocale,
  type Locale,
} from "@/lib/i18n/locales";

export const runtime = "nodejs";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = "llama-3.3-70b-versatile";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}

function languageInstruction(locale: Locale): string {
  const meta = LOCALE_NAMES[locale];
  switch (locale) {
    case "ru":
      return "Отвечай ВСЕГДА на русском языке. Все заголовки, маркеры, заметки и числа на русском, кроме имён клиентов и названий планов.";
    case "uk":
      return "Відповідай ЗАВЖДИ українською мовою. Усі заголовки, маркери, нотатки та підписи — українською, окрім імен клієнтів та назв тарифів.";
    case "es":
      return "Responde SIEMPRE en español. Todos los títulos, viñetas, notas y etiquetas en español, salvo los nombres de clientes y planes.";
    case "en":
    default:
      return `Always reply in ${meta.aiName}.`;
  }
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const apiKey = process.env.GROQ_API_KEY;

  let body: { messages?: ChatMessage[]; locale?: string };
  try {
    body = (await request.json()) as {
      messages?: ChatMessage[];
      locale?: string;
    };
  } catch {
    return badRequest("Body must be valid JSON.");
  }

  const messages = body.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return badRequest("`messages` must be a non-empty array.");
  }
  for (const m of messages) {
    if (
      !m ||
      (m.role !== "user" && m.role !== "assistant") ||
      typeof m.content !== "string" ||
      m.content.length === 0 ||
      m.content.length > 4000
    ) {
      return badRequest(
        "Each message needs role ∈ {user, assistant} and content (1–4000 chars).",
      );
    }
  }

  // Locale priority: request body → cookie → default.
  const fromCookie = cookies().get(LOCALE_COOKIE)?.value;
  const locale: Locale = isLocale(body.locale)
    ? body.locale
    : fromCookie && isLocale(fromCookie)
    ? fromCookie
    : normalizeLocale(undefined);

  // Demo-mode fallback: when GROQ_API_KEY isn't configured we serve a
  // deterministic, data-grounded answer so the demo always works. The shape of
  // the response (NDJSON {delta} stream) is identical to the Groq path so the
  // UI doesn't need to special-case it.
  if (!apiKey) {
    const lastUserPrompt =
      [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
    return offlineAnswerStream(lastUserPrompt, locale);
  }

  const systemPrompt =
    AI_SYSTEM_PROMPT.replace("{{CONTEXT}}", buildAiContext()) +
    `\n\n## Language\n${languageInstruction(locale)}`;

  const groqRes = await fetch(GROQ_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      stream: true,
      temperature: 0.4,
      max_tokens: 700,
      messages: [{ role: "system", content: systemPrompt }, ...messages],
    }),
  });

  if (!groqRes.ok || !groqRes.body) {
    const detail = await groqRes.text().catch(() => "unknown error");
    return NextResponse.json(
      {
        error: `Groq returned ${groqRes.status}.`,
        detail: detail.slice(0, 400),
      },
      { status: 502 },
    );
  }

  // Re-stream Groq's SSE body to the client, but emit just the delta text as
  // newline-delimited JSON so the browser can parse it without an SSE client.
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const reader = groqRes.body!.getReader();
      let buffer = "";
      try {
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const raw of lines) {
            const line = raw.trim();
            if (!line.startsWith("data:")) continue;
            const data = line.slice(5).trim();
            if (!data || data === "[DONE]") continue;
            try {
              const parsed = JSON.parse(data) as {
                choices?: { delta?: { content?: string } }[];
              };
              const delta = parsed.choices?.[0]?.delta?.content;
              if (delta) {
                controller.enqueue(
                  encoder.encode(JSON.stringify({ delta }) + "\n"),
                );
              }
            } catch {
              // ignore malformed chunk
            }
          }
        }
      } catch (err) {
        controller.enqueue(
          encoder.encode(
            JSON.stringify({
              error:
                err instanceof Error ? err.message : "stream interrupted",
            }) + "\n",
          ),
        );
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
