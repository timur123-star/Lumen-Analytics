"use client";

import * as React from "react";
import { toast } from "sonner";

import { Switch } from "@/components/ui/switch";
import { useT } from "@/components/locale-provider";
import { format } from "@/lib/i18n/format";

export function NotificationToggle({
  title,
  description,
  defaultChecked,
}: {
  title: string;
  description: string;
  defaultChecked?: boolean;
}) {
  const t = useT();
  return (
    <Switch
      defaultChecked={defaultChecked}
      onCheckedChange={(value) => {
        const label = value
          ? format(t.settingsNotifs.onLabel, { title })
          : format(t.settingsNotifs.pausedLabel, { title });
        toast(label, {
          description: value
            ? t.settingsNotifs.onToastDesc
            : format(t.settingsNotifs.pausedToastDesc, { description }),
        });
      }}
    />
  );
}
