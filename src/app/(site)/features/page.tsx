import type { Metadata } from "next";
import { FEATURES } from "@/lib/copy";

export const metadata: Metadata = {
  title: "Features",
  description: "House lines, one pin a day, replacement, PIN_COUNT, the pinEnabled flag, and CSV export.",
};

export default function FeaturesPage() {
  return (
    <article className="wrap stack">
      <p className="kicker">Features</p>
      <h1>What the desk actually does</h1>
      <div className="grid-2">
        {FEATURES.map((feature) => (
          <article key={feature.title} className="paper">
            <h2>{feature.title}</h2>
            <p>{feature.body}</p>
          </article>
        ))}
      </div>
    </article>
  );
}
