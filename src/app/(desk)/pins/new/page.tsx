import type { Metadata } from "next";
import { DeskHeader } from "@/components/bits";
import { PinForm } from "@/components/forms";
import { isoDate, parseDay, todayStamp } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { readQuery } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Pin a line" };

export default async function NewPinPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  if (!can(user, "pins.write.own") && !can(user, "pins.write.all")) redirect("/forbidden");
  const query = await readQuery(searchParams);
  const canAssign = can(user, "pins.write.all");
  const lines = await prisma.line.findMany({
    where: can(user, "lines.write") ? {} : { published: true },
    orderBy: { text: "asc" },
  });
  const people = canAssign
    ? await prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, email: true } })
    : [];
  const requested = parseDay(query.day || "");
  const defaultDay = isoDate(requested || todayStamp());
  const defaultLineId = lines.some((line) => line.id === query.line) ? query.line : undefined;
  return (
    <div className="stack">
      <DeskHeader kicker="Days" title="Pin a line" />
      {lines.length === 0 ? (
        <p>The shelf has no published lines yet.</p>
      ) : (
        <PinForm
          returnTo="/pins"
          lines={lines}
          people={people}
          canAssign={canAssign}
          defaultDay={defaultDay}
          defaultLineId={defaultLineId}
        />
      )}
    </div>
  );
}
