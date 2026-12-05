import type { Metadata } from "next";
import Link from "next/link";
import { DeskHeader } from "@/components/bits";
import { Flash } from "@/components/flash";
import { prisma } from "@/lib/db";
import { readQuery, roleLabel } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "People" };

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("users.read");
  const query = await readQuery(searchParams);
  const q = query.q?.trim();
  const users = await prisma.user.findMany({
    where: q
      ? { OR: [{ name: { contains: q } }, { email: { contains: q } }] }
      : {},
    include: { role: true, _count: { select: { pins: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <div className="stack">
      <DeskHeader
        kicker="People"
        title="Accounts"
        action={
          can(actor, "users.write") ? (
            <Link className="btn btn-coral" href="/admin/users/new">
              Add a person
            </Link>
          ) : null
        }
      />
      <Flash query={query} />
      <form className="cluster" method="get">
        <label className="field" style={{ margin: 0 }}>
          <span className="sr-only">Search</span>
          <input name="q" defaultValue={q || ""} placeholder="Name or email" aria-label="Search people" />
        </label>
        <button className="btn btn-line" type="submit">
          Search
        </button>
      </form>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Pins</th>
              <th>Active</th>
            </tr>
          </thead>
          <tbody>
            {users.map((person) => (
              <tr key={person.id}>
                <td>
                  <Link href={`/admin/users/${person.id}`}>{person.name}</Link>
                </td>
                <td>{person.email}</td>
                <td>{roleLabel(person.role.name)}</td>
                <td>{person._count.pins}</td>
                <td>{person.active ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
