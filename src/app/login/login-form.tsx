"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useT } from "@/components/locale-provider";

export function LoginForm({
  demoEmail,
  demoPassword,
}: {
  demoEmail: string;
  demoPassword: string;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") || "/dashboard";
  const [email, setEmail] = React.useState(demoEmail);
  const [password, setPassword] = React.useState(demoPassword);
  const [showPassword, setShowPassword] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const t = useT();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
      callbackUrl,
    });
    setLoading(false);
    if (!res || res.error) {
      const message = t.login.error;
      setError(message);
      toast.error(t.login.signInFailed, { description: message });
      return;
    }
    toast.success(t.login.welcome, {
      description: t.login.loadingWorkspace,
    });
    router.replace(res.url ?? callbackUrl);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <div
        className="flex animate-fade-in-up flex-col gap-1.5"
        style={{ animationDelay: "60ms" }}
      >
        <Label htmlFor="email">{t.login.emailLabel}</Label>
        <div className="relative group">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary" />
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t.login.emailPlaceholder}
            className="pl-9 transition-all focus-visible:border-primary/40"
            required
          />
        </div>
      </div>
      <div
        className="flex animate-fade-in-up flex-col gap-1.5"
        style={{ animationDelay: "120ms" }}
      >
        <div className="flex items-center justify-between">
          <Label htmlFor="password">{t.login.passwordLabel}</Label>
          <button
            type="button"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground"
            onClick={() =>
              toast(t.login.forgotToast, {
                description: t.login.forgotToastDesc,
              })
            }
          >
            {t.login.forgot}
          </button>
        </div>
        <div className="relative group">
          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary" />
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="pl-9 pr-9 transition-all focus-visible:border-primary/40"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={
              showPassword ? t.login.hidePassword : t.login.showPassword
            }
            className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {error ? (
        <p className="animate-fade-in rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
          {error}
        </p>
      ) : null}

      <Button
        type="submit"
        size="lg"
        disabled={loading}
        className="animate-fade-in-up"
        style={{ animationDelay: "180ms" }}
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {loading ? t.login.signingIn : t.login.signInCta}
      </Button>

      <p
        className="animate-fade-in-up text-center text-xs text-muted-foreground"
        style={{ animationDelay: "240ms" }}
      >
        {t.login.ssoNote}
      </p>
    </form>
  );
}
