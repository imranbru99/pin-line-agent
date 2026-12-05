import type { Metadata } from "next";
import { BoundaryNote } from "@/components/bits";
import { BOUNDARY } from "@/lib/copy";

export const metadata: Metadata = {
  title: "One day",
  description: "A member may pin one line per calendar day. A second pin replaces the first and still counts as one day.",
};

export default function DayPage() {
  return (
    <article className="wrap narrow stack prose">
      <p className="kicker">One day</p>
      <h1>One pin, then a replacement if you pin again.</h1>
      <p>
        The calendar day is the unit. Nora can pin “One coat on the hook is enough for the walk.” on Tuesday. If she
        later pins “The desk lamp stays on until the list is short.” on that same Tuesday, Tuesday now carries the lamp
        sentence. Tuesday is still a single day in the week file.
      </p>
      <p>
        The desk enforces this with one row per member per date. The second save updates that row. It does not insert
        another pin that the count could add up. PIN_COUNT reads the dates, not the number of times someone pressed the
        button.
      </p>
      <p>
        You can pin today, a recent day, or a later day that is still inside this Monday-to-Sunday week. You cannot pin
        a day in next week from the form. Removing a pin takes that date out of the next count.
      </p>
      <p>
        A note under the pin is optional. It can say where the card sat. It does not change the line, and it is not
        scored.
      </p>
      <BoundaryNote text={BOUNDARY} />
    </article>
  );
}
