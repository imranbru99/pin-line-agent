import type { Metadata } from "next";
import Link from "next/link";
import { DeskHeader } from "@/components/bits";
import { Flash } from "@/components/flash";
import { prisma } from "@/lib/db";
import { readQuery } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Lines" };

export default async function LinesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await readQuery(searchParams);
  const seeAll = can(user, "lines.read") || can(user, "lines.write");
  const lines = await prisma.line.findMany({
    where: seeAll ? {} : { published: true },
    orderBy: { createdAt: "asc" },
    include: { author: true, _count: { select: { pins: true } } },
  });
  return (
    <div className="stack">
      <DeskHeader
        kicker="Board"
        title="Lines"
        action={
          can(user, "lines.write") ? (
            <Link className="btn btn-coral" href="/lines/new">
              Add a line
            </Link>
          ) : null
        }
      />
      <Flash query={query} />
      <p>These are the house’s sentences. Members pin them. The desk does not write a new one for you.</p>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Line</th>
              <th>Author</th>
              <th>Shelf</th>
              <th>Pins</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line) => (
              <tr key={line.id}>
                <td>
                  <Link href={`/lines/${line.id}`}>{line.text}</Link>
                </td>
                <td>{line.author.name}</td>
                <td>{line.published ? "Published" : "Hidden"}</td>
                <td>{line._count.pins}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
