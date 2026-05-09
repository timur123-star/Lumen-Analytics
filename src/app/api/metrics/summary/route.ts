import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";

import { authOptions } from "@/lib/auth";
import { getDashboardData } from "@/lib/data";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = getDashboardData();
  return NextResponse.json({
    generatedAt: data.generatedAt,
    kpis: data.kpis,
    plans: data.plans,
    geography: data.geography,
  });
}
