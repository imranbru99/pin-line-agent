import type { Metadata } from "next";
import { FAQ } from "@/lib/copy";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers about lines, the one-pin day, PIN_COUNT, pinEnabled, and what Pin Line does not claim.",
};

export default function FaqPage() {
  return (
    <article className="wrap narrow stack">
      <p className="kicker">FAQ</p>
      <h1>Questions the studio hears</h1>
      {FAQ.map((item) => (
        <section key={item.q} className="paper">
          <h2>{item.q}</h2>
          <p>{item.a}</p>
        </section>
      ))}
    </article>
  );
}
