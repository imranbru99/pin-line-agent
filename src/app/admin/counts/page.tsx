import type { Metadata } from "next";
import { DeskHeader } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatStamp, formatWeek } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Week counts" };

export default async function CountsPage() {
  await requirePermission("pins.read.all");
  const rows = await prisma.weekPinCount.findMany({
    include: { user: true },
    orderBy: [{ weekStart: "desc" }, { user: { name: "asc" } }],
  });
  return (
    <div className="stack">
      <DeskHeader kicker="File" title="Week counts" />
      <p>Each number is how many days in that Monday week have a pin. A replaced day counts once.</p>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Member</th>
              <th>Week</th>
              <th>Days</th>
              <th>Filed</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.user.name}</td>
                <td>{formatWeek(row.weekStart)}</td>
                <td>{row.count}</td>
                <td>{formatStamp(row.filedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
