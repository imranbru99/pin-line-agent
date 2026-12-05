import type { Metadata } from "next";
import Link from "next/link";
import { DeskHeader, LineCard, Stat } from "@/components/bits";
import { currentWeek } from "@/lib/count";
import { isoDate, todayStamp } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { filedLabel, formatDay } from "@/lib/format";
import { can } from "@/lib/permissions";
import { getSettings } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireUser();
  const today = todayStamp();
  const [week, lines, brand, todayPin] = await Promise.all([
    currentWeek(user.id),
    prisma.line.findMany({ where: { published: true }, orderBy: { createdAt: "asc" }, take: 5 }),
    getSettings(),
    prisma.pin.findUnique({
      where: { userId_pinnedOn: { userId: user.id, pinnedOn: today } },
      include: { line: true },
    }),
  ]);

  return (
    <div className="stack">
      <DeskHeader
        kicker="Desk"
        title={`Hello, ${user.name.split(" ")[0]}`}
        action={
          <Link className="btn btn-pin" href="/pins/new">
            Pin a line
          </Link>
        }
      />
      <p>
        {brand.studioName}. pinEnabled is {brand.pinEnabled ? "on" : "off"}. A second pin on the same day replaces the
        first and still counts as one day.
      </p>
      <div className="grid-3">
        <Stat label="Filed this week" value={week.filed === null ? "—" : week.filed} hint={filedLabel(week.filed)} />
        <Stat label="Live days with a pin" value={week.live} hint="Before or after the job" />
        <Stat label="Today" value={todayPin ? "Pinned" : "Open"} hint={formatDay(today)} />
      </div>
      {todayPin ? (
        <LineCard text={todayPin.line.text} href={`/pins/${todayPin.id}`} meta={`Pinned ${isoDate(todayPin.pinnedOn)}`} />
      ) : (
        <p className="paper">Today has no pin yet. Choose a line from the shelf.</p>
      )}
      <div className="split">
        <h2>Shelf</h2>
        {can(user, "lines.write") ? <Link href="/lines/new">Add a line</Link> : null}
      </div>
      <div className="grid-2">
        {lines.map((line) => (
          <LineCard key={line.id} text={line.text} href={`/pins/new?line=${line.id}&day=${isoDate(today)}`} meta="Pin today" />
        ))}
      </div>
    </div>
  );
}
