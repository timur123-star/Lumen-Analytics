"use client";

import * as React from "react";

import { Button, type ButtonProps } from "@/components/ui/button";
import { useAiChat } from "@/components/dashboard/ai-chat";

type Props = Omit<ButtonProps, "onClick"> & {
  prompt?: string;
};

export function AiChatTrigger({
  prompt,
  children,
  type = "button",
  ...rest
}: Props) {
  const { open } = useAiChat();
  return (
    <Button {...rest} type={type} onClick={() => open(prompt)}>
      {children}
    </Button>
  );
}
