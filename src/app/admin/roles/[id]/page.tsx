import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeskHeader } from "@/components/bits";
import { Flash } from "@/components/flash";
import { prisma } from "@/lib/db";
import { readQuery } from "@/lib/format";
import { isAdmin } from "@/lib/permissions";
import { saveRole } from "@/server/admin-actions";
import { requireDesk } from "@/server/session";

export const metadata: Metadata = { title: "Role" };

export default async function RoleDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requireDesk();
  const { id } = await params;
  const query = await readQuery(searchParams);
  const [role, permissions] = await Promise.all([
    prisma.role.findUnique({ where: { id }, include: { permissions: true } }),
    prisma.permission.findMany({ orderBy: { key: "asc" } }),
  ]);
  if (!role) notFound();
  const held = new Set(role.permissions.map((row) => row.permissionId));
  const admin = isAdmin(actor);
  return (
    <div className="stack">
      <DeskHeader kicker="Access" title={role.name} />
      <Flash query={query} />
      {admin ? (
        <form action={saveRole} className="paper">
          <input type="hidden" name="id" value={role.id} />
          <label className="field">
            <span>Description</span>
            <textarea name="description" defaultValue={role.description} required />
          </label>
          {permissions.map((permission) => (
            <label key={permission.id} className="check">
              <input type="checkbox" name="permissionId" value={permission.id} defaultChecked={held.has(permission.id)} />
              <span>
                {permission.name}
                <span className="muted"> — {permission.description}</span>
              </span>
            </label>
          ))}
          <button className="btn btn-coral" type="submit">
            Save role
          </button>
        </form>
      ) : (
        <div className="paper">
          <p>Staff accounts cannot edit roles. The permissions below are read-only.</p>
          <p>{role.description}</p>
          <ul>
            {permissions
              .filter((permission) => held.has(permission.id))
              .map((permission) => (
                <li key={permission.id}>{permission.name}</li>
              ))}
          </ul>
        </div>
      )}
    </div>
  );
}
