import { NextResponse } from "next/server";
import { toCsv } from "@/lib/csv";
import { isoDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required.", { status: 401 });
  const all = new URL(request.url).searchParams.get("scope") === "all";
  if (all && !can(user, "export.pins")) return new NextResponse("Export is closed.", { status: 403 });
  const rows = await prisma.weekPinCount.findMany({
    where: all ? {} : { userId: user.id },
    include: { user: true },
    orderBy: { weekStart: "asc" },
  });
  const headers = all ? ["member", "email", "week_start", "days_with_a_pin"] : ["week_start", "days_with_a_pin"];
  const body = rows.map((row) => {
    const base = [isoDate(row.weekStart), row.count];
    return all ? [row.user.name, row.user.email, ...base] : base;
  });
  return new NextResponse(toCsv(headers, body), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="pin-line-counts.csv"',
      "Cache-Control": "no-store",
    },
  });
}
