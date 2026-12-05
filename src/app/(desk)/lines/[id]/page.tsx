import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { DeskHeader, LineCard } from "@/components/bits";
import { Flash } from "@/components/flash";
import { isoDate, todayStamp } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { readQuery } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Line" };

export default async function LineDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await readQuery(searchParams);
  const line = await prisma.line.findUnique({ where: { id }, include: { author: true } });
  if (!line) notFound();
  if (!line.published && !can(user, "lines.read") && !can(user, "lines.write")) redirect("/forbidden");
  const today = isoDate(todayStamp());
  return (
    <div className="stack">
      <DeskHeader
        kicker="Board"
        title="Line"
        action={
          can(user, "lines.write") ? (
            <Link className="btn btn-line" href={`/lines/${line.id}/edit`}>
              Edit
            </Link>
          ) : null
        }
      />
      <Flash query={query} />
      <LineCard text={line.text} meta={`${line.published ? "Published" : "Hidden"} · ${line.author.name}`} />
      <p>
        <Link className="btn btn-pin" href={`/pins/new?line=${line.id}&day=${today}`}>
          Pin this line
        </Link>
      </p>
    </div>
  );
}
