"use client";

import * as React from "react";
import { toast } from "sonner";
import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useT } from "@/components/locale-provider";
import { ONBOARDING_RESET_EVENT } from "@/components/dashboard/onboarding-checklist";

const STORAGE_KEY = "lumen-onboarding";

export function ResetOnboarding() {
  const t = useT();

  function handleReset() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore quota / sandboxed errors
    }
    window.dispatchEvent(new Event(ONBOARDING_RESET_EVENT));
    toast(t.settingsPage.onboardingResetToast, {
      description: t.settingsPage.onboardingResetToastDesc,
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          {t.settingsPage.onboardingTitle}
        </CardTitle>
        <CardDescription>{t.settingsPage.onboardingDesc}</CardDescription>
      </CardHeader>
      <CardContent>
        <Button variant="outline" size="sm" onClick={handleReset}>
          <RefreshCw className="h-4 w-4" />
          {t.settingsPage.onboardingReset}
        </Button>
      </CardContent>
    </Card>
  );
}
