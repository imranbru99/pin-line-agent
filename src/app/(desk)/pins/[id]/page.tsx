import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { DeskHeader } from "@/components/bits";
import { Flash } from "@/components/flash";
import { PinForm } from "@/components/forms";
import { isoDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { formatDay, readQuery } from "@/lib/format";
import { can } from "@/lib/permissions";
import { deletePin } from "@/server/pin-actions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Pin" };

export default async function PinDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await readQuery(searchParams);
  const pin = await prisma.pin.findUnique({ where: { id }, include: { line: true, user: true } });
  if (!pin) notFound();
  const canAssign = can(user, "pins.write.all");
  if (pin.userId !== user.id && !can(user, "pins.read.all") && !canAssign) redirect("/forbidden");
  const lines = await prisma.line.findMany({
    where: can(user, "lines.write") ? {} : { published: true },
    orderBy: { text: "asc" },
  });
  const lineChoices = lines.some((line) => line.id === pin.lineId) ? lines : [pin.line, ...lines];
  const people = canAssign
    ? await prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, email: true } })
    : [];
  const canEdit = pin.userId === user.id || canAssign;
  return (
    <div className="stack">
      <DeskHeader kicker="Days" title={formatDay(pin.pinnedOn)} />
      <Flash query={query} />
      <p>
        {pin.user.name} pinned this day. The line is the house’s sentence, not a generated script.
      </p>
      {canEdit ? (
        <PinForm
          returnTo="/pins"
          lines={lineChoices.map((line) => ({ id: line.id, text: line.text, published: line.published }))}
          people={people}
          canAssign={canAssign}
          defaultDay={isoDate(pin.pinnedOn)}
          initial={{
            id: pin.id,
            lineId: pin.lineId,
            pinnedOn: isoDate(pin.pinnedOn),
            note: pin.note,
            userId: pin.userId,
          }}
        />
      ) : (
        <article className="pin-card">
          <p className="pin-text">{pin.line.text}</p>
          <p className="muted">{pin.note}</p>
        </article>
      )}
      {canEdit ? (
        <form action={deletePin} className="paper">
          <input type="hidden" name="id" value={pin.id} />
          <input type="hidden" name="returnTo" value="/pins" />
          <label className="check">
            <input type="checkbox" name="confirm" />
            <span>Remove this pin. The day will drop out of the next count.</span>
          </label>
          <button className="btn btn-danger" type="submit">
            Remove pin
          </button>
        </form>
      ) : null}
    </div>
  );
}
