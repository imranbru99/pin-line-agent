import type { Metadata } from "next";
import Link from "next/link";
import { BoundaryNote, LineCard } from "@/components/bits";
import { BOUNDARY } from "@/lib/copy";
import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "One line on a warm card",
  description: "Pin one house-written line to a calendar day. PIN_COUNT files how many days this week have a pin.",
};

export default async function HomePage() {
  const [lines, quotes, plans, brand] = await Promise.all([
    prisma.line.findMany({ where: { published: true }, orderBy: { createdAt: "asc" }, take: 5 }),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } }),
    getSettings(),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: brand.companyName,
    applicationCategory: "LifestyleApplication",
    description: BOUNDARY,
    offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
  };

  return (
    <div className="wrap stack">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="hero">
        <div>
          <p className="kicker">{brand.studioName}</p>
          <h1>Pin one line to the day.</h1>
          <p className="lede">
            The house writes the sentences. A member pins one of them to a calendar day. A second pin on that day
            replaces the first. PIN_COUNT files how many days this week have a pin.
          </p>
          <div className="cluster">
            <Link className="btn btn-coral" href="/register">
              Open a member desk
            </Link>
            <Link className="btn btn-line" href="/board">
              See the rule
            </Link>
          </div>
          <BoundaryNote text={BOUNDARY} />
        </div>
        <div className="stack">
          {lines.slice(0, 3).map((line) => (
            <LineCard key={line.id} text={line.text} href="/shelf" meta="House line" />
          ))}
        </div>
      </section>

      <section className="grid-3">
        <article className="paper">
          <h2>Write</h2>
          <p>An admin types a short sentence. Staff may add lines. The card keeps those words and nothing generated after them.</p>
        </article>
        <article className="paper">
          <h2>Pin</h2>
          <p>One line per calendar day. Pin again and the new sentence takes the pin. The day still counts once.</p>
        </article>
        <article className="paper">
          <h2>File</h2>
          <p>
            When pinEnabled is on, PIN_COUNT stores the number of days this week that have a pin. The seed week files 3.
          </p>
        </article>
      </section>

      <section>
        <div className="split">
          <h2>From the shelf</h2>
          <Link href="/shelf">All published lines</Link>
        </div>
        <div className="grid-2">
          {lines.map((line) => (
            <LineCard key={line.id} text={line.text} />
          ))}
        </div>
      </section>

      <section>
        <h2>What people say about the filing</h2>
        <div className="grid-3">
          {quotes.map((quote) => (
            <blockquote key={quote.id} className="paper">
              <p>“{quote.quote}”</p>
              <p className="muted small">
                {quote.name}, {quote.role}
              </p>
            </blockquote>
          ))}
        </div>
      </section>

      <section>
        <div className="split">
          <h2>Listed prices, no checkout</h2>
          <Link href="/pricing">Pricing</Link>
        </div>
        <div className="grid-3">
          {plans.map((plan) => (
            <article key={plan.id} className="paper">
              <h3>{plan.name}</h3>
              <p className="stat-num" style={{ fontSize: "2rem" }}>
                {plan.price}
              </p>
              <p className="muted small">{plan.period}</p>
              <p>{plan.description}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
