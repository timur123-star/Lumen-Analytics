"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Crown,
  Eye,
  Mail,
  RefreshCcw,
  ShieldCheck,
  Trash2,
  UserCog,
  UserPlus,
  Wallet,
} from "lucide-react";

import { cn, formatNumber } from "@/lib/utils";
import { useT, useLocale } from "@/components/locale-provider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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

type Role = "owner" | "admin" | "member" | "billing" | "auditor";
type Status = "active" | "invited" | "suspended";

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: Status;
  initials: string;
  avatarTone: string;
  lastSeenMinutes: number;
  isYou?: boolean;
};

const ROLE_ICON: Record<Role, React.ComponentType<{ className?: string }>> = {
  owner: Crown,
  admin: ShieldCheck,
  member: UserCog,
  billing: Wallet,
  auditor: Eye,
};

function relativeTime(
  minutes: number,
  t: ReturnType<typeof useT>["teamPage"],
  formatStr: ReturnType<typeof useLocale>["format"],
) {
  if (minutes < 2) return t.just;
  if (minutes < 60) return formatStr(t.minutesAgo, { n: minutes });
  if (minutes < 60 * 24)
    return formatStr(t.hoursAgo, { n: Math.round(minutes / 60) });
  return formatStr(t.daysAgo, { n: Math.round(minutes / (60 * 24)) });
}

export function TeamBoard({ initial }: { initial: TeamMember[] }) {
  const t = useT();
  const { format, locale } = useLocale();
  const [members, setMembers] = React.useState<TeamMember[]>(initial);
  const [inviteOpen, setInviteOpen] = React.useState(false);
  const [confirmRemove, setConfirmRemove] = React.useState<TeamMember | null>(
    null,
  );
  const [pendingEmail, setPendingEmail] = React.useState("");
  const [pendingRole, setPendingRole] = React.useState<Role>("member");

  const active = members.filter((m) => m.status === "active");
  const invited = members.filter((m) => m.status === "invited");
  const totalSeats = 12;
  const used = members.length;
  const free = Math.max(0, totalSeats - used);

  function submitInvite(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!pendingEmail.trim()) return;
    const initials = pendingEmail.slice(0, 2).toUpperCase();
    const newMember: TeamMember = {
      id: `inv_${Date.now()}`,
      name: pendingEmail.split("@")[0] ?? pendingEmail,
      email: pendingEmail,
      role: pendingRole,
      status: "invited",
      initials,
      avatarTone: "from-amber-400/40 to-amber-700/40",
      lastSeenMinutes: 0,
    };
    setMembers((prev) => [newMember, ...prev]);
    toast.success(t.teamPage.inviteSent, {
      description: format(t.teamPage.inviteSentDesc, { email: pendingEmail }),
    });
    setPendingEmail("");
    setPendingRole("member");
    setInviteOpen(false);
  }

  function handleRemove(member: TeamMember) {
    setMembers((prev) => prev.filter((m) => m.id !== member.id));
    toast(t.teamPage.removed, {
      description: format(t.teamPage.removedDesc, { name: member.name }),
    });
    setConfirmRemove(null);
  }

  function handleResend(member: TeamMember) {
    toast(t.teamPage.resentInvite, {
      description: format(t.teamPage.resentInviteDesc, { email: member.email }),
    });
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-[10px] font-medium uppercase tracking-[0.16em]">
              {t.teamPage.seatsTitle}
            </CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {formatNumber(used, false, locale)}{" "}
              <span className="text-sm font-medium text-muted-foreground">
                / {totalSeats}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-xs text-muted-foreground">
              {format(t.teamPage.seatsHint, {
                used,
                total: totalSeats,
                free,
              })}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${Math.min(100, (used / totalSeats) * 100)}%` }}
              />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-[10px] font-medium uppercase tracking-[0.16em]">
              {t.teamPage.activeMembers}
            </CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {formatNumber(active.length, false, locale)}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 text-xs text-muted-foreground">
            {format(t.teamPage.seatsHint, {
              used: active.length,
              total: totalSeats,
              free: totalSeats - active.length,
            })}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-[10px] font-medium uppercase tracking-[0.16em]">
              {t.teamPage.pendingInvites}
            </CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {formatNumber(invited.length, false, locale)}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 text-xs text-muted-foreground">
            {t.teamPage.pendingInvitesHint}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
          <div>
            <CardTitle className="text-base">{t.teamPage.title}</CardTitle>
            <CardDescription>{t.teamPage.description}</CardDescription>
          </div>
          <Button size="sm" onClick={() => setInviteOpen(true)}>
            <UserPlus className="h-4 w-4" />
            {t.teamPage.invite}
          </Button>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr className="border-b border-border/60">
                <th className="px-2 py-2 font-medium">
                  {t.teamPage.columnMember}
                </th>
                <th className="px-2 py-2 font-medium">
                  {t.teamPage.columnRole}
                </th>
                <th className="px-2 py-2 font-medium">
                  {t.teamPage.columnLastActive}
                </th>
                <th className="px-2 py-2 font-medium">
                  {t.teamPage.columnStatus}
                </th>
                <th className="px-2 py-2 text-right font-medium" />
              </tr>
            </thead>
            <tbody>
              {members.map((member) => {
                const RoleIcon = ROLE_ICON[member.role];
                return (
                  <tr
                    key={member.id}
                    className="border-b border-border/40 last:border-b-0"
                  >
                    <td className="px-2 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            "grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br text-xs font-semibold text-foreground/90",
                            member.avatarTone,
                          )}
                        >
                          {member.initials}
                        </span>
                        <div className="flex flex-col leading-tight">
                          <span className="flex items-center gap-1.5 text-sm font-medium">
                            {member.name}
                            {member.isYou ? (
                              <Badge
                                variant="muted"
                                className="px-1.5 py-0 text-[9px] uppercase tracking-wider"
                              >
                                {t.teamPage.youBadge}
                              </Badge>
                            ) : null}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {member.email}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-2 py-2.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card px-2 py-0.5 text-[11px] font-medium">
                        <RoleIcon className="h-3 w-3 opacity-80" />
                        {t.teamPage[
                          `role${member.role.charAt(0).toUpperCase()}${member.role.slice(1)}` as keyof typeof t.teamPage
                        ] as string}
                      </span>
                    </td>
                    <td className="px-2 py-2.5 text-xs tabular-nums text-muted-foreground">
                      {member.status === "invited"
                        ? "—"
                        : relativeTime(
                            member.lastSeenMinutes,
                            t.teamPage,
                            format,
                          )}
                    </td>
                    <td className="px-2 py-2.5">
                      <Badge
                        variant={
                          member.status === "active"
                            ? "success"
                            : member.status === "invited"
                              ? "muted"
                              : "warning"
                        }
                        className="text-[10px]"
                      >
                        {member.status === "active"
                          ? t.teamPage.statusActive
                          : member.status === "invited"
                            ? t.teamPage.statusInvited
                            : t.teamPage.statusSuspended}
                      </Badge>
                    </td>
                    <td className="px-2 py-2.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        {member.status === "invited" ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 gap-1 text-[11px]"
                            onClick={() => handleResend(member)}
                          >
                            <RefreshCcw className="h-3 w-3" />
                            {t.teamPage.actionResend}
                          </Button>
                        ) : null}
                        {!member.isYou && member.role !== "owner" ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 gap-1 text-[11px] text-muted-foreground hover:text-destructive"
                            onClick={() => setConfirmRemove(member)}
                          >
                            <Trash2 className="h-3 w-3" />
                            {t.teamPage.actionRemove}
                          </Button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t.teamPage.rolesTitle}</CardTitle>
          <CardDescription>{t.teamPage.rolesDesc}</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {(
            [
              {
                role: "owner" as const,
                label: t.teamPage.roleOwner,
                perms: t.teamPage.rolePermsOwner,
              },
              {
                role: "admin" as const,
                label: t.teamPage.roleAdmin,
                perms: t.teamPage.rolePermsAdmin,
              },
              {
                role: "member" as const,
                label: t.teamPage.roleMember,
                perms: t.teamPage.rolePermsMember,
              },
              {
                role: "billing" as const,
                label: t.teamPage.roleBilling,
                perms: t.teamPage.rolePermsBilling,
              },
              {
                role: "auditor" as const,
                label: t.teamPage.roleAuditor,
                perms: t.teamPage.rolePermsAuditor,
              },
            ] as const
          ).map((r) => {
            const RoleIcon = ROLE_ICON[r.role];
            return (
              <div
                key={r.role}
                className="flex flex-col gap-2 rounded-xl border border-border/60 bg-card/60 p-3"
              >
                <div className="flex items-center gap-2">
                  <span className="grid h-7 w-7 place-items-center rounded-md bg-muted text-foreground/80">
                    <RoleIcon className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-sm font-semibold">{r.label}</span>
                </div>
                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  {r.perms}
                </p>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Invite dialog */}
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t.teamPage.invite}</DialogTitle>
            <DialogDescription>
              {format(t.teamPage.inviteDesc, { workspace: "Lumen" })}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitInvite} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="invite-email">
                {t.teamPage.inviteEmailLabel}
              </Label>
              <Input
                id="invite-email"
                type="email"
                required
                value={pendingEmail}
                onChange={(e) => setPendingEmail(e.target.value)}
                placeholder={t.teamPage.inviteEmailPlaceholder}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{t.teamPage.inviteRoleLabel}</Label>
              <Select
                value={pendingRole}
                onValueChange={(v) => setPendingRole(v as Role)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">{t.teamPage.roleAdmin}</SelectItem>
                  <SelectItem value="member">
                    {t.teamPage.roleMember}
                  </SelectItem>
                  <SelectItem value="billing">
                    {t.teamPage.roleBilling}
                  </SelectItem>
                  <SelectItem value="auditor">
                    {t.teamPage.roleAuditor}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="submit">
                <Mail className="h-4 w-4" />
                {t.teamPage.inviteSubmit}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Remove confirm */}
      <Dialog
        open={!!confirmRemove}
        onOpenChange={(o) => {
          if (!o) setConfirmRemove(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {confirmRemove
                ? format(t.teamPage.confirmRemoveTitle, {
                    name: confirmRemove.name,
                  })
                : ""}
            </DialogTitle>
            <DialogDescription>
              {t.teamPage.confirmRemoveBody}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setConfirmRemove(null)}
              type="button"
            >
              {t.common.cancel}
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (confirmRemove) handleRemove(confirmRemove);
              }}
              type="button"
            >
              <Trash2 className="h-4 w-4" />
              {t.teamPage.confirmRemoveCta}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
