import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeskHeader } from "@/components/bits";
import { Flash } from "@/components/flash";
import { UserForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { readQuery } from "@/lib/format";
import { isAdmin } from "@/lib/permissions";
import { deleteUser } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Person" };

export default async function UserDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("users.read");
  const { id } = await params;
  const query = await readQuery(searchParams);
  const [person, roles] = await Promise.all([
    prisma.user.findUnique({ where: { id }, include: { role: true } }),
    prisma.role.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!person) notFound();
  const userRole = roles.find((role) => role.name === "USER");
  return (
    <div className="stack">
      <DeskHeader kicker="People" title={person.name} />
      <Flash query={query} />
      <UserForm
        roles={roles}
        canEditRole={isAdmin(actor)}
        userRoleId={userRole?.id || person.roleId}
        initial={{
          id: person.id,
          name: person.name,
          email: person.email,
          phone: person.phone,
          address: person.address,
          roleId: person.roleId,
          active: person.active,
          notifyOnPin: person.notifyOnPin,
        }}
      />
      {isAdmin(actor) ? (
        <form action={deleteUser} className="paper">
          <input type="hidden" name="id" value={person.id} />
          <p>Staff cannot delete users. This button is an admin action and the server checks that again.</p>
          <label className="check">
            <input type="checkbox" name="confirm" />
            <span>Delete this account</span>
          </label>
          <button className="btn btn-danger" type="submit">
            Delete account
          </button>
        </form>
      ) : (
        <p className="muted">Staff accounts cannot delete users.</p>
      )}
    </div>
  );
}
