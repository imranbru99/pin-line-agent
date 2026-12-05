import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { DeskHeader } from "@/components/bits";
import { Flash } from "@/components/flash";
import { LineForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { readQuery } from "@/lib/format";
import { can, isAdmin } from "@/lib/permissions";
import { deleteLine } from "@/server/line-actions";
import { requireDesk } from "@/server/session";

export const metadata: Metadata = { title: "Edit line" };

export default async function AdminLinePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requireDesk();
  if (!can(actor, "lines.write")) redirect("/forbidden");
  const { id } = await params;
  const query = await readQuery(searchParams);
  const line = await prisma.line.findUnique({ where: { id } });
  if (!line) notFound();
  return (
    <div className="stack">
      <DeskHeader kicker="Board" title="Edit line" />
      <Flash query={query} />
      <LineForm returnTo="/admin/lines" initial={{ id: line.id, text: line.text, published: line.published }} />
      {isAdmin(actor) ? (
        <form action={deleteLine} className="paper">
          <input type="hidden" name="id" value={line.id} />
          <label className="check">
            <input type="checkbox" name="confirm" />
            <span>Delete this line if no day is pinning it</span>
          </label>
          <button className="btn btn-danger" type="submit">
            Delete line
          </button>
        </form>
      ) : null}
    </div>
  );
}
