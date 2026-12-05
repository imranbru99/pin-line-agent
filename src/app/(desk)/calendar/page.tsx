import type { Metadata } from "next";
import Link from "next/link";
import { DeskHeader } from "@/components/bits";
import { WEEKDAYS, isoDate, monthBounds, parseMonth, shiftMonth, todayStamp, weekdayIndex } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { readQuery } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Calendar" };

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await readQuery(searchParams);
  const key = parseMonth(query.month, todayStamp());
  const [year, month] = key.split("-").map(Number);
  const { start, end } = monthBounds(year, month - 1);
  const pins = await prisma.pin.findMany({
    where: { userId: user.id, pinnedOn: { gte: start, lte: end } },
    include: { line: true },
  });
  const byDay = new Map(pins.map((pin) => [isoDate(pin.pinnedOn), pin]));
  const lead = weekdayIndex(start);
  const days = end.getUTCDate();
  const cells: Array<{ iso: string; day: number } | null> = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: days }, (_, index) => {
      const date = new Date(Date.UTC(year, month - 1, index + 1, 12, 0, 0));
      return { iso: isoDate(date), day: index + 1 };
    }),
  ];
  return (
    <div className="stack">
      <DeskHeader
        kicker="Calendar"
        title={new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(start)}
        action={
          <div className="cluster">
            <Link className="btn btn-line" href={`/calendar?month=${shiftMonth(key, -1)}`}>
              Previous
            </Link>
            <Link className="btn btn-line" href={`/calendar?month=${shiftMonth(key, 1)}`}>
              Next
            </Link>
          </div>
        }
      />
      <div className="cal" aria-label="Month of pins">
        {WEEKDAYS.map((label) => (
          <div key={label} className="cal-head">
            {label}
          </div>
        ))}
        {cells.map((cell, index) =>
          cell ? (
            <Link
              key={cell.iso}
              className={byDay.has(cell.iso) ? "cal-day has-pin" : "cal-day"}
              href={byDay.has(cell.iso) ? `/pins/${byDay.get(cell.iso)!.id}` : `/pins/new?day=${cell.iso}`}
            >
              <strong>{cell.day}</strong>
              <span className="small">{byDay.get(cell.iso)?.line.text.slice(0, 42) || "Open"}</span>
            </Link>
          ) : (
            <div key={`empty-${index}`} className="cal-empty" />
          ),
        )}
      </div>
    </div>
  );
}
