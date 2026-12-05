import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeskHeader } from "@/components/bits";
import { Flash } from "@/components/flash";
import { PinForm } from "@/components/forms";
import { isoDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { formatDay, readQuery } from "@/lib/format";
import { deletePin } from "@/server/pin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Pin" };

export default async function AdminPinPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("pins.write.all");
  const { id } = await params;
  const query = await readQuery(searchParams);
  const pin = await prisma.pin.findUnique({ where: { id }, include: { line: true, user: true } });
  if (!pin) notFound();
  const [lines, people] = await Promise.all([
    prisma.line.findMany({ orderBy: { text: "asc" } }),
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, email: true } }),
  ]);
  return (
    <div className="stack">
      <DeskHeader kicker="Days" title={`${pin.user.name} · ${formatDay(pin.pinnedOn)}`} />
      <Flash query={query} />
      <PinForm
        returnTo="/admin/pins"
        lines={lines}
        people={people}
        canAssign
        defaultDay={isoDate(pin.pinnedOn)}
        initial={{ id: pin.id, lineId: pin.lineId, pinnedOn: isoDate(pin.pinnedOn), note: pin.note, userId: pin.userId }}
      />
      <form action={deletePin} className="paper">
        <input type="hidden" name="id" value={pin.id} />
        <input type="hidden" name="returnTo" value="/admin/pins" />
        <label className="check">
          <input type="checkbox" name="confirm" />
          <span>Remove this pin</span>
        </label>
        <button className="btn btn-danger" type="submit">
          Remove pin
        </button>
      </form>
    </div>
  );
}
