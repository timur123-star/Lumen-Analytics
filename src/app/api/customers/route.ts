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
  const status = searchParams.get("status");
  const customers = getDashboardData().customers.filter((c) => {
    if (status && c.status !== status) return false;
    return true;
  });
  return NextResponse.json({ data: customers });
}
