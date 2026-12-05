import { NextResponse } from "next/server";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required.", { status: 401 });
  if (!can(user, "lines.read") && !can(user, "export.pins")) {
    return new NextResponse("Export is closed.", { status: 403 });
  }
  const rows = await prisma.line.findMany({ include: { author: true }, orderBy: { createdAt: "asc" } });
  const body = rows.map((row) => [row.text, row.published ? "yes" : "no", row.author.name]);
  return new NextResponse(toCsv(["line", "published", "author"], body), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="pin-line-lines.csv"',
      "Cache-Control": "no-store",
    },
  });
}
