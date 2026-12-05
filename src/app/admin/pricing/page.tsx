import type { Metadata } from "next";
import { DeskHeader } from "@/components/bits";
import { Flash } from "@/components/flash";
import { prisma } from "@/lib/db";
import { readQuery } from "@/lib/format";
import { deletePlan, savePlan } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Pricing admin" };

export default async function AdminPricingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.write");
  const query = await readQuery(searchParams);
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="stack">
      <DeskHeader kicker="Site" title="Pricing" />
      <Flash query={query} />
      <p>These prices are listed only. The desk does not take payment.</p>
      {plans.map((plan) => (
        <form key={plan.id} action={savePlan} className="paper">
          <input type="hidden" name="id" value={plan.id} />
          <label className="field">
            <span>Name</span>
            <input name="name" defaultValue={plan.name} required />
          </label>
          <label className="field">
            <span>Price</span>
            <input name="price" defaultValue={plan.price} required />
          </label>
          <label className="field">
            <span>Period</span>
            <input name="period" defaultValue={plan.period} />
          </label>
          <label className="field">
            <span>Description</span>
            <textarea name="description" defaultValue={plan.description} required />
          </label>
          <label className="field">
            <span>Features, one per line</span>
            <textarea name="features" defaultValue={plan.features} required />
          </label>
          <label className="field">
            <span>Order</span>
            <input name="sortOrder" type="number" defaultValue={plan.sortOrder} />
          </label>
          <label className="check">
            <input type="checkbox" name="highlighted" defaultChecked={plan.highlighted} />
            <span>Highlight</span>
          </label>
          <button className="btn btn-coral" type="submit">
            Save tier
          </button>
        </form>
      ))}
      {plans.map((plan) => (
        <form key={`${plan.id}-delete`} action={deletePlan}>
          <input type="hidden" name="id" value={plan.id} />
          <button className="btn btn-danger" type="submit">
            Remove {plan.name}
          </button>
        </form>
      ))}
    </div>
  );
}
