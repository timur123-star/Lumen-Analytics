import type { Metadata } from "next";

import { PageHeader } from "@/components/dashboard/page-header";
import { Breadcrumbs } from "@/components/dashboard/breadcrumbs";
import { TeamBoard, type TeamMember } from "@/components/dashboard/team-board";
import { getServerDictionary } from "@/lib/i18n/dictionary";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = getServerDictionary();
  return {
    title: t.pageMeta.teamTitle,
    description: t.pageMeta.teamDescription,
  };
}

const SEED_MEMBERS: TeamMember[] = [
  {
    id: "u_demo",
    name: "Mira Okafor",
    email: "demo@lumenanalytics.io",
    role: "owner",
    status: "active",
    initials: "MO",
    avatarTone: "from-brand-400/60 to-brand-700/60",
    lastSeenMinutes: 1,
    isYou: true,
  },
  {
    id: "u_2",
    name: "Daniel Petrov",
    email: "daniel@lumenanalytics.io",
    role: "admin",
    status: "active",
    initials: "DP",
    avatarTone: "from-emerald-400/40 to-emerald-700/40",
    lastSeenMinutes: 18,
  },
  {
    id: "u_3",
    name: "Aiko Tanaka",
    email: "aiko@lumenanalytics.io",
    role: "member",
    status: "active",
    initials: "AT",
    avatarTone: "from-pink-400/40 to-pink-700/40",
    lastSeenMinutes: 42,
  },
  {
    id: "u_4",
    name: "Lukas Becker",
    email: "lukas@lumenanalytics.io",
    role: "billing",
    status: "active",
    initials: "LB",
    avatarTone: "from-amber-400/40 to-amber-700/40",
    lastSeenMinutes: 60 * 4,
  },
  {
    id: "u_5",
    name: "Priya Iyer",
    email: "priya@lumenanalytics.io",
    role: "auditor",
    status: "active",
    initials: "PI",
    avatarTone: "from-indigo-400/40 to-indigo-700/40",
    lastSeenMinutes: 60 * 26,
  },
  {
    id: "u_6",
    name: "alex@nordstack.dev",
    email: "alex@nordstack.dev",
    role: "member",
    status: "invited",
    initials: "AN",
    avatarTone: "from-zinc-400/40 to-zinc-700/40",
    lastSeenMinutes: 0,
  },
  {
    id: "u_7",
    name: "sofia@unstable.studio",
    email: "sofia@unstable.studio",
    role: "member",
    status: "invited",
    initials: "SU",
    avatarTone: "from-zinc-400/40 to-zinc-700/40",
    lastSeenMinutes: 0,
  },
];

export default function TeamPage() {
  const { t } = getServerDictionary();

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs items={[{ label: t.sidebar.team }]} />
      <PageHeader
        eyebrow={t.teamPage.eyebrow}
        title={t.teamPage.title}
        description={t.teamPage.description}
      />
      <TeamBoard initial={SEED_MEMBERS} />
    </div>
  );
}
