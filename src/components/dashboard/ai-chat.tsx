"use client";

import * as React from "react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Loader2,
  Send,
  Sparkles,
  StopCircle,
  Trash2,
  UserRound,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useLocale } from "@/components/locale-provider";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

const AiChatContext = React.createContext<{
  open: (initial?: string) => void;
} | null>(null);

export function useAiChat() {
  const ctx = React.useContext(AiChatContext);
  if (!ctx) {
    throw new Error("useAiChat must be used inside <AiChatProvider>");
  }
  return ctx;
}

let messageIdCounter = 0;
const nextId = () => `m_${++messageIdCounter}_${Date.now()}`;

export function AiChatProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const [pendingInitial, setPendingInitial] = React.useState<string | null>(
    null,
  );
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [input, setInput] = React.useState("");
  const [streaming, setStreaming] = React.useState(false);
  const abortRef = React.useRef<AbortController | null>(null);
  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  const inputRef = React.useRef<HTMLTextAreaElement | null>(null);
  const { locale, t } = useLocale();
  const SUGGESTIONS = [
    t.ai.suggestion1,
    t.ai.suggestion2,
    t.ai.suggestion3,
    t.ai.suggestion4,
  ];

  const openChat = React.useCallback((initial?: string) => {
    if (initial) {
      setPendingInitial(initial);
    }
    setOpen(true);
  }, []);

  // Global ⌘J / Ctrl+J shortcut to open the chat.
  React.useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "j"
      ) {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // Autoscroll on new tokens.
  React.useEffect(() => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, streaming]);

  // Focus input when dialog opens.
  React.useEffect(() => {
    if (open) {
      const t = setTimeout(() => inputRef.current?.focus(), 80);
      return () => clearTimeout(t);
    }
  }, [open]);

  const sendMessage = React.useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || streaming) return;
      const userMsg: ChatMessage = {
        id: nextId(),
        role: "user",
        content: trimmed,
      };
      const assistantId = nextId();
      const conversation = [...messages, userMsg];
      setMessages([
        ...conversation,
        { id: assistantId, role: "assistant", content: "" },
      ]);
      setInput("");
      setStreaming(true);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch("/api/ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            locale,
            messages: conversation.map(({ role, content }) => ({
              role,
              content,
            })),
          }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          let detail = t.ai.errorGeneric;
          try {
            const data = (await res.json()) as { error?: string };
            if (data.error) detail = data.error;
          } catch {
            // ignore parse error
          }
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, content: `⚠ ${detail}` }
                : m,
            ),
          );
          toast.error(t.ai.title, { description: detail });
          return;
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let acc = "";

        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            const trimmedLine = line.trim();
            if (!trimmedLine) continue;
            try {
              const parsed = JSON.parse(trimmedLine) as {
                delta?: string;
                error?: string;
              };
              if (parsed.error) {
                acc += `\n\n⚠ ${parsed.error}`;
              }
              if (parsed.delta) {
                acc += parsed.delta;
              }
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId ? { ...m, content: acc } : m,
                ),
              );
            } catch {
              // ignore malformed line
            }
          }
        }
      } catch (err) {
        if ((err as Error).name === "AbortError") {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    content: m.content || `⚠ ${t.ai.stop}`,
                  }
                : m,
            ),
          );
        } else {
          const message =
            err instanceof Error ? err.message : t.toasts.networkError;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, content: `⚠ ${message}` }
                : m,
            ),
          );
          toast.error(t.ai.title, { description: message });
        }
      } finally {
        abortRef.current = null;
        setStreaming(false);
      }
    },
    [messages, streaming, locale, t],
  );

  // Auto-fire the initial prompt the next time the dialog opens.
  React.useEffect(() => {
    if (open && pendingInitial && !streaming) {
      const prompt = pendingInitial;
      setPendingInitial(null);
      void sendMessage(prompt);
    }
  }, [open, pendingInitial, streaming, sendMessage]);

  function stop() {
    abortRef.current?.abort();
  }

  function reset() {
    if (streaming) stop();
    setMessages([]);
    setInput("");
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage(input);
    }
  }

  const renderContent = (content: string, isUser: boolean) => (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        p: ({ children }) => (
          <p className="leading-relaxed [&:not(:first-child)]:mt-2">
            {children}
          </p>
        ),
        ul: ({ children }) => (
          <ul className="my-1.5 list-disc space-y-1 pl-4">{children}</ul>
        ),
        ol: ({ children }) => (
          <ol className="my-1.5 list-decimal space-y-1 pl-4">{children}</ol>
        ),
        li: ({ children }) => (
          <li className="leading-relaxed marker:text-muted-foreground">
            {children}
          </li>
        ),
        strong: ({ children }) => (
          <strong className="font-semibold">{children}</strong>
        ),
        em: ({ children }) => <em className="italic">{children}</em>,
        h1: ({ children }) => (
          <p className="mt-2 text-[13px] font-semibold">{children}</p>
        ),
        h2: ({ children }) => (
          <p className="mt-2 text-[13px] font-semibold">{children}</p>
        ),
        h3: ({ children }) => (
          <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {children}
          </p>
        ),
        blockquote: ({ children }) => (
          <blockquote className="my-1.5 border-l-2 border-primary/40 pl-2.5 text-[11px] text-muted-foreground">
            {children}
          </blockquote>
        ),
        code: ({ children, className }) => {
          const isBlock = (className ?? "").includes("language-");
          if (isBlock) {
            return (
              <pre
                className={cn(
                  "my-1.5 overflow-x-auto rounded-md border border-border/60 px-2.5 py-1.5 text-[10.5px]",
                  isUser
                    ? "bg-primary-foreground/15"
                    : "bg-background/80",
                )}
              >
                <code>{children}</code>
              </pre>
            );
          }
          return (
            <code
              className={cn(
                "rounded px-1 py-0.5 text-[11px] font-mono",
                isUser
                  ? "bg-primary-foreground/15"
                  : "bg-background/70 text-foreground",
              )}
            >
              {children}
            </code>
          );
        },
        a: ({ children, href }) => (
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="underline decoration-dotted underline-offset-2"
          >
            {children}
          </a>
        ),
        hr: () => <hr className="my-2 border-border/40" />,
        table: ({ children }) => (
          <div className="my-1.5 overflow-x-auto rounded border border-border/60">
            <table className="w-full text-[11px]">{children}</table>
          </div>
        ),
        th: ({ children }) => (
          <th className="border-b border-border/60 bg-muted/50 px-2 py-1 text-left font-medium">
            {children}
          </th>
        ),
        td: ({ children }) => (
          <td className="border-b border-border/30 px-2 py-1">{children}</td>
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  );

  return (
    <AiChatContext.Provider value={{ open: openChat }}>
      {children}
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (!next && streaming) stop();
          setOpen(next);
        }}
      >
        <DialogContent className="flex h-[100dvh] max-w-2xl flex-col gap-0 overflow-hidden p-0 sm:h-auto sm:max-w-3xl">
          <DialogHeader className="relative flex flex-row items-center gap-3 border-b border-border/60 px-4 py-3 pr-14 sm:px-5 sm:py-4 sm:pr-16">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-primary/8 via-fuchsia-400/6 to-transparent dark:from-primary/12 dark:via-fuchsia-400/8"
            />
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-primary/12 text-primary ring-1 ring-inset ring-primary/20">
              <Sparkles className="h-4 w-4" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <DialogTitle className="flex items-center gap-2 text-sm">
                <span className="truncate">{t.ai.title}</span>
                <span
                  aria-hidden
                  className={cn(
                    "inline-block h-1.5 w-1.5 shrink-0 rounded-full",
                    streaming
                      ? "bg-fuchsia-400 animate-ping"
                      : "bg-success/80",
                  )}
                />
              </DialogTitle>
              <DialogDescription className="truncate text-[11px]">
                {t.ai.subtitle} · {t.ai.poweredBy}
              </DialogDescription>
            </div>
            {messages.length > 0 ? (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 shrink-0 text-muted-foreground hover:text-foreground"
                onClick={reset}
                aria-label={t.ai.clear}
                title={t.ai.clear}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            ) : null}
          </DialogHeader>

          <div
            ref={scrollRef}
            className="flex flex-1 flex-col gap-3 overflow-y-auto px-4 py-4 sm:max-h-[460px] sm:min-h-[280px] sm:px-5"
          >
            {messages.length === 0 ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-muted/40 px-2 py-0.5">
                    <span className="h-1.5 w-1.5 animate-ping rounded-full bg-success" />
                    <span className="-ml-2 h-1.5 w-1.5 rounded-full bg-success" />
                    {t.ai.grounded}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {t.ai.suggestionsTitle}
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {SUGGESTIONS.map((s, i) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        void sendMessage(s);
                      }}
                      className="group hover-lift animate-fade-in-up relative overflow-hidden rounded-lg border border-border/60 bg-card px-3 py-2.5 text-left text-xs text-muted-foreground transition-all hover:border-primary/60 hover:text-foreground"
                      style={{ animationDelay: `${i * 40}ms` }}
                    >
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                      />
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {messages.map((m) => (
              <div
                key={m.id}
                className={cn(
                  "flex gap-2.5 text-xs",
                  m.role === "user" && "justify-end",
                )}
              >
                {m.role === "assistant" ? (
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-primary/15 text-primary">
                    <Sparkles className="h-3.5 w-3.5" />
                  </span>
                ) : null}
                <div
                  className={cn(
                    "max-w-[80%] rounded-2xl px-3.5 py-2.5 sm:max-w-[78%]",
                    m.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "border border-border/60 bg-card",
                  )}
                >
                  {m.content ? (
                    <div className="flex flex-col gap-0.5 [&>*:first-child]:mt-0">
                      {renderContent(m.content, m.role === "user")}
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      {t.ai.streaming}
                    </span>
                  )}
                </div>
                {m.role === "user" ? (
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
                    <UserRound className="h-3.5 w-3.5" />
                  </span>
                ) : null}
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-2 border-t border-border/60 bg-background/80 px-4 py-3 sm:px-5"
          >
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t.ai.placeholder}
              rows={2}
              className="w-full resize-none rounded-md border border-border/70 bg-card px-3 py-2 text-xs leading-relaxed outline-none focus:border-primary/60"
              disabled={streaming}
              maxLength={3500}
            />
            <div className="flex items-center justify-between gap-2">
              <span className="hidden text-[10px] text-muted-foreground sm:inline">
                <kbd className="inline-flex h-4 items-center rounded border border-border bg-muted px-1 text-[9px] font-medium">
                  Enter
                </kbd>{" "}
                ·{" "}
                <kbd className="inline-flex h-4 items-center rounded border border-border bg-muted px-1 text-[9px] font-medium">
                  Shift+Enter
                </kbd>
              </span>
              <div className="ml-auto flex items-center gap-1.5">
                {streaming ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 gap-1 text-[11px]"
                    onClick={stop}
                  >
                    <StopCircle className="h-3 w-3" />
                    {t.ai.stop}
                  </Button>
                ) : null}
                <Button
                  type="submit"
                  size="sm"
                  className="h-7 gap-1 text-[11px]"
                  disabled={streaming || input.trim().length === 0}
                >
                  {streaming ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Send className="h-3 w-3" />
                  )}
                  {t.ai.send}
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </AiChatContext.Provider>
  );
}

export type { ChatMessage };
export { AiChatContext };
