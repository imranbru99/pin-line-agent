import type { Metadata } from "next";
import { DeskHeader } from "@/components/bits";
import { prisma } from "@/lib/db";
import { requireDesk } from "@/server/session";

export const metadata: Metadata = { title: "Permissions" };

export default async function PermissionsPage() {
  await requireDesk();
  const [permissions, roles] = await Promise.all([
    prisma.permission.findMany({ orderBy: { key: "asc" }, include: { roles: { include: { role: true } } } }),
    prisma.role.findMany({ orderBy: { name: "asc" } }),
  ]);
  return (
    <div className="stack">
      <DeskHeader kicker="Access" title="Permissions" />
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Permission</th>
              {roles.map((role) => (
                <th key={role.id}>{role.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {permissions.map((permission) => {
              const names = new Set(permission.roles.map((row) => row.role.name));
              return (
                <tr key={permission.id}>
                  <td>
                    {permission.name}
                    <div className="muted small">{permission.key}</div>
                  </td>
                  {roles.map((role) => (
                    <td key={role.id}>{names.has(role.name) ? "Yes" : "—"}</td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
