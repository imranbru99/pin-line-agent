import type { Metadata } from "next";
import Link from "next/link";
import { BoundaryNote } from "@/components/bits";
import { BOUNDARY } from "@/lib/copy";

export const metadata: Metadata = {
  title: "The board",
  description: "How Pin Line files one line per day and counts the days in the Monday week.",
};

export default function BoardPage() {
  return (
    <article className="wrap narrow stack prose">
      <p className="kicker">The board</p>
      <h1>Three moves, then a number.</h1>
      <h2>1. The house writes a line</h2>
      <p>
        An admin saves one sentence. It has to be short, it has to end once, and it is stored as typed. Staff may add
        lines. Unpublished lines stay off the member shelf.
      </p>
      <h2>2. A member pins a day</h2>
      <p>
        Choose a published line and a calendar day. The board allows one pin for that member on that date. Pin a
        different line on the same date and the first sentence leaves the day. The row stays one row.
      </p>
      <h2>3. PIN_COUNT files the week</h2>
      <p>
        The week starts on Monday. The job counts distinct dates in that week that have a pin. The seed data has pins
        on three different days, including one day whose line was replaced, and the filed count is 3. A pin from the
        previous week stays in the log and stays out of this file.
      </p>
      <p>
        The job runs from the admin button or from <code>npm run jobs</code>. Both use the same runner. If pinEnabled
        is off, the job stops and files nothing.
      </p>
      <p>
        <Link href="/day">Read the one-day rule</Link> or <Link href="/written">read why lines are written, not generated</Link>.
      </p>
      <BoundaryNote text={BOUNDARY} />
    </article>
  );
}
