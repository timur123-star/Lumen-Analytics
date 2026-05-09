"use client";

import * as React from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useT } from "@/components/locale-provider";

export function SettingsSaveBar() {
  const t = useT();
  const [saving, setSaving] = React.useState(false);
  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() =>
          toast(t.settingsPage.cancelToast, {
            description: t.settingsPage.cancelToastDesc,
          })
        }
      >
        {t.settingsPage.cancelCta}
      </Button>
      <Button
        size="sm"
        disabled={saving}
        onClick={() => {
          setSaving(true);
          window.setTimeout(() => {
            setSaving(false);
            toast.success(t.settingsPage.saveToast, {
              description: t.settingsPage.saveToastDesc,
            });
          }, 600);
        }}
      >
        {saving ? t.settingsPage.savingCta : t.settingsPage.saveCta}
      </Button>
    </>
  );
}

export function NotificationToggleHint() {
  return null;
}
