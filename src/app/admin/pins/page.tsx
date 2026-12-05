import type { Metadata } from "next";
import Link from "next/link";
import { DeskHeader } from "@/components/bits";
import { Flash } from "@/components/flash";
import { prisma } from "@/lib/db";
import { formatDay, readQuery } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "All pins" };

export default async function AdminPinsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("pins.read.all");
  const query = await readQuery(searchParams);
  const pins = await prisma.pin.findMany({
    include: { line: true, user: true },
    orderBy: [{ pinnedOn: "desc" }, { user: { name: "asc" } }],
    take: 200,
  });
  return (
    <div className="stack">
      <DeskHeader
        kicker="Days"
        title="Every pin"
        action={
          <Link className="btn btn-pin" href="/pins/new">
            Pin a line
          </Link>
        }
      />
      <Flash query={query} />
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Member</th>
              <th>Day</th>
              <th>Line</th>
            </tr>
          </thead>
          <tbody>
            {pins.map((pin) => (
              <tr key={pin.id}>
                <td>{pin.user.name}</td>
                <td>
                  <Link href={`/admin/pins/${pin.id}`}>{formatDay(pin.pinnedOn)}</Link>
                </td>
                <td>{pin.line.text}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
