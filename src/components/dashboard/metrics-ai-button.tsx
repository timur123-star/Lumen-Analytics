"use client";

import * as React from "react";
import { Sparkles } from "lucide-react";

import { type ButtonProps } from "@/components/ui/button";
import { AiChatTrigger } from "@/components/dashboard/ai-chat-trigger";
import { useT } from "@/components/locale-provider";

type Props = Omit<ButtonProps, "onClick" | "children"> & {
  /** Pre-filled prompt to send when the chat opens. */
  prompt: string;
  /** Optional override for the button label. Defaults to t.dashboard.aiSummary. */
  label?: React.ReactNode;
  /** Optional icon override. */
  icon?: React.ReactNode;
};

/**
 * Page-level "AI summary" trigger — opens the in-app Lumen AI chat with a
 * page-specific prompt already queued. The chat reuses the global provider so
 * follow-up turns work across the whole app without losing context.
 */
export function MetricsAiButton({
  prompt,
  label,
  icon,
  variant = "ai",
  size = "sm",
  ...rest
}: Props) {
  const t = useT();
  return (
    <AiChatTrigger
      prompt={prompt}
      variant={variant}
      size={size}
      {...rest}
    >
      {icon ?? <Sparkles className="h-4 w-4" />}
      {label ?? t.dashboard.aiSummary}
    </AiChatTrigger>
  );
}
