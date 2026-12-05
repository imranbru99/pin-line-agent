import type { Metadata } from "next";
import Link from "next/link";
import { DeskHeader } from "@/components/bits";
import { Flash } from "@/components/flash";
import { prisma } from "@/lib/db";
import { formatDay, readQuery } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Pins" };

export default async function PinsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await readQuery(searchParams);
  const seeAll = can(user, "pins.read.all");
  const pins = await prisma.pin.findMany({
    where: seeAll ? {} : { userId: user.id },
    include: { line: true, user: true },
    orderBy: { pinnedOn: "desc" },
  });
  return (
    <div className="stack">
      <DeskHeader
        kicker="Days"
        title="Pins"
        action={
          <Link className="btn btn-pin" href="/pins/new">
            Pin a line
          </Link>
        }
      />
      <Flash query={query} />
      <p>One row per member per day. A later pin on that day replaces the line and keeps the day.</p>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              {seeAll ? <th>Member</th> : null}
              <th>Day</th>
              <th>Line</th>
              <th>Note</th>
            </tr>
          </thead>
          <tbody>
            {pins.map((pin) => (
              <tr key={pin.id}>
                {seeAll ? <td>{pin.user.name}</td> : null}
                <td>
                  <Link href={`/pins/${pin.id}`}>{formatDay(pin.pinnedOn)}</Link>
                </td>
                <td>{pin.line.text}</td>
                <td>{pin.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pins.length === 0 ? <p>No pins yet.</p> : null}
    </div>
  );
}
