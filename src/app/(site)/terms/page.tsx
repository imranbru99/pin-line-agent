import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms for using the Pin Line desk: lines, pins, and the week file.",
};

export default function TermsPage() {
  return (
    <article className="wrap narrow stack prose">
      <p className="kicker">Terms</p>
      <h1>Using the board</h1>
      <p>
        Pin Line is a record of short lines and the days they are pinned. You may keep a member desk, pin published
        lines, and download your own CSV. Staff may add lines. Admins manage roles, accounts, and the pinEnabled flag.
      </p>
      <p>
        You agree not to treat the filed count as advice. The number is how many days in the Monday week have a pin. A
        second pin on a day replaces the first and still counts as one day. The app does not claim a mental-health
        result, and the lines are not a generated script.
      </p>
      <p>
        Listed prices are descriptive. This install does not take payment. The studio may edit or unpublish a line. If
        a line is unpublished, members can no longer newly pin it, and existing pins remain until someone removes them.
      </p>
      <p>
        Accounts that break the one-day rule by crafting extra rows will still meet the unique constraint: one pin per
        member per date. Attempting to edit roles or delete users as staff is refused.
      </p>
    </article>
  );
}
