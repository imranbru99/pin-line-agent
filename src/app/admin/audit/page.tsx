import type { Metadata } from "next";
import { DeskHeader } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatStamp } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Audit" };

export default async function AuditPage() {
  await requirePermission("audit.read");
  const rows = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 80,
    include: { actor: true },
  });
  return (
    <div className="stack">
      <DeskHeader kicker="Audit" title="What changed" />
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>When</th>
              <th>Who</th>
              <th>Action</th>
              <th>Detail</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{formatStamp(row.createdAt)}</td>
                <td>{row.actor?.name || "—"}</td>
                <td>{row.action}</td>
                <td>{row.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
