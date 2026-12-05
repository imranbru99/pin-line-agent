import type { Metadata } from "next";
import { BoundaryNote } from "@/components/bits";
import { BOUNDARY, HOUSE_LINES } from "@/lib/copy";

export const metadata: Metadata = {
  title: "Written lines",
  description: "Pin Line lines are the admin's words. They are not a generated therapy script.",
};

export default function WrittenPage() {
  return (
    <article className="wrap narrow stack prose">
      <p className="kicker">Written lines</p>
      <h1>The sentence on the card is the sentence someone typed.</h1>
      <p>
        Pin Line does not call a model, and it does not keep a hidden draft. When Lila saves “The kettle clicked off
        before the street was loud.”, that is the line. Staff can add another sentence the same way: they type it, they
        save it, the shelf shows it.
      </p>
      <p>The five house lines on a fresh install are:</p>
      <ul>
        {HOUSE_LINES.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <p>
        None of these is a treatment plan. None of them is produced to soothe, diagnose, or track a symptom. They are
        short studio sentences. A member may like one of them enough to pin it to Thursday. The app records Thursday.
        It does not report a mental-health result from that choice.
      </p>
      <p>
        If a line is wrong, an admin edits the text. The edit is a person changing words. Members who already pinned the
        old wording keep the pin pointing at the updated line, because the pin stores the line, not a frozen copy of a
        generated script. Read the line again after an edit if the wording matters to your paper card.
      </p>
      <BoundaryNote text={BOUNDARY} />
    </article>
  );
}
