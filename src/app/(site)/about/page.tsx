import type { Metadata } from "next";
import { BoundaryNote } from "@/components/bits";
import { BOUNDARY } from "@/lib/copy";

export const metadata: Metadata = {
  title: "About",
  description: "Pin Line is the Harbor Street board: short lines written by the house, and one pin per calendar day.",
};

export default function AboutPage() {
  return (
    <article className="wrap narrow stack prose">
      <p className="kicker">About</p>
      <h1>A board for sentences, not a clinic.</h1>
      <p>
        Pin Line is the desk at 18 Harbor Street, Whitstable. Lila Chen keeps a shelf of short lines. Members pin one
        line to a calendar day. The week file is a count of those days.
      </p>
      <p>
        The studio started the board because the paper cards were getting lost between the till and the window. A line
        such as “Leave the window latch where you found it” is useful on a Tuesday and ordinary on a Friday. The desk
        remembers which day held which sentence. It does not interpret the sentence.
      </p>
      <p>
        Staff may add a line when the house wants a new sentence on the shelf. They cannot change roles, and they
        cannot delete a user. Those actions are refused on the server, even if a form is altered in the browser.
      </p>
      <p>
        The software is a local Next.js install with SQLite. There is no checkout, no outbound email, no file upload,
        and no live model writing lines. If you want a sentence that is not on the shelf, a person types it.
      </p>
      <BoundaryNote text={BOUNDARY} />
    </article>
  );
}
