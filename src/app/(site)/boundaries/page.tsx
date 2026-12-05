import type { Metadata } from "next";
import { BoundaryNote } from "@/components/bits";
import { BOUNDARY } from "@/lib/copy";

export const metadata: Metadata = {
  title: "Boundaries",
  description: "Pin Line does not claim a mental-health result and does not generate therapy scripts.",
};

export default function BoundariesPage() {
  return (
    <article className="wrap narrow stack prose">
      <p className="kicker">Boundaries</p>
      <h1>What this desk will not say</h1>
      <BoundaryNote text={BOUNDARY} />
      <p>
        Pin Line is not a clinic, a crisis service, or a mood tracker. It does not score feelings, diagnose anything,
        or tell you that a week of pins changed your health. If you need urgent help, contact local emergency services.
        Do not put that request into a pin note and wait for the desk.
      </p>
      <p>
        The lines are ordinary sentences from the house. They are not exercises, affirmations generated for you, or a
        treatment plan. Staff and admins are responsible for the words they type. Members are responsible for which day
        they attach a line to.
      </p>
      <p>
        The count is arithmetic. Three days with a pin file as 3. Replacing Monday’s line does not make Monday count as
        2. Turning pinEnabled off stops the filing. It does not erase the pins, and it does not produce a substitute
        result.
      </p>
    </article>
  );
}
