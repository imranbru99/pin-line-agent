import type { Metadata } from "next";
import Link from "next/link";
import { DeskHeader } from "@/components/bits";
import { Flash } from "@/components/flash";
import { prisma } from "@/lib/db";
import { readQuery } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireDesk } from "@/server/session";

export const metadata: Metadata = { title: "Admin lines" };

export default async function AdminLinesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requireDesk();
  const query = await readQuery(searchParams);
  const lines = await prisma.line.findMany({
    orderBy: { createdAt: "asc" },
    include: { author: true, _count: { select: { pins: true } } },
  });
  return (
    <div className="stack">
      <DeskHeader
        kicker="Board"
        title="Lines"
        action={
          can(actor, "lines.write") ? (
            <Link className="btn btn-coral" href="/admin/lines/new">
              Add a line
            </Link>
          ) : null
        }
      />
      <Flash query={query} />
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
                  <Link href={`/admin/lines/${line.id}`}>{line.text}</Link>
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
