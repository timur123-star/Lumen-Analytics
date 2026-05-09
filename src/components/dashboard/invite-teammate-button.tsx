"use client";

import * as React from "react";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useT } from "@/components/locale-provider";
import { format } from "@/lib/i18n/format";

export function InviteTeammateButton() {
  const t = useT();
  const [open, setOpen] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [role, setRole] = React.useState("viewer");
  const [sending, setSending] = React.useState(false);

  function reset() {
    setEmail("");
    setRole("viewer");
    setSending(false);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || sending) return;
    setSending(true);
    window.setTimeout(() => {
      toast.success(t.customersPage.inviteToast, {
        description: format(t.customersPage.inviteToastDesc, { email }),
      });
      setOpen(false);
      reset();
    }, 600);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm">
          <UserPlus className="h-4 w-4" />
          {t.customersPage.inviteCta}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t.customersPage.inviteDialogTitle}</DialogTitle>
          <DialogDescription>
            {t.customersPage.inviteDialogDesc}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="invite-email">
              {t.customersPage.inviteEmailLabel}
            </Label>
            <Input
              id="invite-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.customersPage.inviteEmailPlaceholder}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>{t.customersPage.inviteRoleLabel}</Label>
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="viewer">
                  {t.customersPage.inviteRoleViewer}
                </SelectItem>
                <SelectItem value="editor">
                  {t.customersPage.inviteRoleEditor}
                </SelectItem>
                <SelectItem value="admin">
                  {t.customersPage.inviteRoleAdmin}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={sending}>
              <UserPlus className="h-4 w-4" />
              {sending
                ? t.customersPage.inviteSending
                : t.customersPage.inviteSubmit}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
