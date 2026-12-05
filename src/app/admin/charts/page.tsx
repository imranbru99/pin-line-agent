import type { Metadata } from "next";
import { DeskHeader } from "@/components/bits";
import { WEEKDAYS, addDays, isoDate, todayStamp, weekEnd, weekStartOf } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requireDesk } from "@/server/session";

export const metadata: Metadata = { title: "Charts" };

export default async function ChartsPage() {
  await requireDesk();
  const start = weekStartOf(todayStamp());
  const pins = await prisma.pin.findMany({
    where: { pinnedOn: { gte: start, lt: weekEnd(start) } },
    select: { pinnedOn: true },
  });
  const counts = WEEKDAYS.map((label, index) => {
    const iso = isoDate(addDays(start, index));
    const count = pins.filter((pin) => isoDate(pin.pinnedOn) === iso).length;
    return { label, iso, count };
  });
  const max = Math.max(1, ...counts.map((row) => row.count));
  return (
    <div className="stack">
      <DeskHeader kicker="Charts" title="Days with a pin this week" />
      <p>Each bar is the number of members who have a pin on that date. A replaced pin still occupies one day.</p>
      {counts.map((row) => (
        <div key={row.iso} className="bar-row">
          <span>
            {row.label} {row.iso.slice(5)}
          </span>
          <div className="bar" aria-hidden="true">
            <span style={{ width: `${(row.count / max) * 100}%` }} />
          </div>
          <strong>{row.count}</strong>
        </div>
      ))}
    </div>
  );
}
