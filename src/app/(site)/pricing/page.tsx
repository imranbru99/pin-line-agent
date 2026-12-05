import type { Metadata } from "next";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Listed Pin Line prices for planning. This install does not take payment.",
};

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <article className="wrap stack">
      <p className="kicker">Pricing</p>
      <h1>Prices for planning</h1>
      <p className="lede">
        These tiers describe the desk. There is no checkout, no card form, and no invoice on this install.
      </p>
      <div className="grid-3">
        {plans.map((plan) => (
          <article key={plan.id} className="paper" style={plan.highlighted ? { outline: "2px solid var(--pin)" } : undefined}>
            <h2>{plan.name}</h2>
            <p className="stat-num" style={{ fontSize: "2.2rem" }}>
              {plan.price}
            </p>
            <p className="muted">{plan.period}</p>
            <p>{plan.description}</p>
            <ul>
              {plan.features.split("\n").map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </article>
  );
}
