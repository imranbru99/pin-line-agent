import type { Metadata } from "next";
import Link from "next/link";
import { DeskHeader } from "@/components/bits";
import { prisma } from "@/lib/db";
import { requireDesk } from "@/server/session";

export const metadata: Metadata = { title: "Roles" };

export default async function RolesPage() {
  await requireDesk();
  const roles = await prisma.role.findMany({
    include: { _count: { select: { permissions: true, users: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <div className="stack">
      <DeskHeader kicker="Access" title="Roles" />
      <p>Staff cannot edit roles. The save action refuses anyone who is not an admin.</p>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Role</th>
              <th>People</th>
              <th>Permissions</th>
            </tr>
          </thead>
          <tbody>
            {roles.map((role) => (
              <tr key={role.id}>
                <td>
                  <Link href={`/admin/roles/${role.id}`}>{role.name}</Link>
                  <div className="muted small">{role.description}</div>
                </td>
                <td>{role._count.users}</td>
                <td>{role._count.permissions}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
