import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";

import { authOptions } from "@/lib/auth";
import { getDashboardData } from "@/lib/data";

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const limit = Math.min(
    200,
    Math.max(1, Number(searchParams.get("limit") ?? 50)),
  );
  const type = searchParams.get("type");
  const source = searchParams.get("source");
  const events = getDashboardData()
    .activity.filter((event) => {
      if (type && event.type !== type) return false;
      if (source && event.source !== source) return false;
      return true;
    })
    .slice(0, limit);
  return NextResponse.json({ data: events });
}
