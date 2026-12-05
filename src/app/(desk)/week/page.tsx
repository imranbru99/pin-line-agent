import type { Metadata } from "next";
import Link from "next/link";
import { DeskHeader, Stat } from "@/components/bits";
import { PrintButton } from "@/components/print-button";
import { currentWeek } from "@/lib/count";
import { WEEKDAYS, addDays, isoDate } from "@/lib/dates";
import { filedLabel, formatWeek } from "@/lib/format";
import { getSettings } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "This week" };

export default async function WeekPage() {
  const user = await requireUser();
  const [week, brand] = await Promise.all([currentWeek(user.id), getSettings()]);
  const byDay = new Map(week.pins.map((pin) => [isoDate(pin.pinnedOn), pin]));
  return (
    <div className="stack">
      <DeskHeader kicker="Week" title={formatWeek(week.start)} action={<PrintButton />} />
      <div className="grid-3">
        <Stat label="Filed count" value={week.filed === null ? "—" : week.filed} hint={filedLabel(week.filed)} />
        <Stat label="Live days" value={week.live} hint="Dates with a pin right now" />
        <Stat label="pinEnabled" value={brand.pinEnabled ? "On" : "Off"} hint="The job files only when this is on" />
      </div>
      <p>
        Filed on {week.filedAt ? week.filedAt.toISOString().slice(0, 16).replace("T", " ") + " UTC" : "not yet"}. A
        replaced pin still counts as one day.
      </p>
      <div className="stack">
        {WEEKDAYS.map((label, index) => {
          const day = addDays(week.start, index);
          const pin = byDay.get(isoDate(day));
          return (
            <article key={label} className="pin-card">
              <p className="muted small">
                {label} · {isoDate(day)}
              </p>
              {pin ? (
                <>
                  <p className="pin-text">{pin.line.text}</p>
                  <p className="small">
                    <Link href={`/pins/${pin.id}`}>{pin.note || "Open the pin"}</Link>
                  </p>
                </>
              ) : (
                <p>
                  No pin. <Link href={`/pins/new?day=${isoDate(day)}`}>Pin a line</Link>
                </p>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
