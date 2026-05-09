import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";

import { authOptions } from "@/lib/auth";
import { getRevenueWindow } from "@/lib/data";

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const days = Math.min(180, Math.max(7, Number(searchParams.get("days") ?? 60)));
  return NextResponse.json({ data: getRevenueWindow(days) });
}
