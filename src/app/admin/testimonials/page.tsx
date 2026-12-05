import type { Metadata } from "next";
import { DeskHeader } from "@/components/bits";
import { Flash } from "@/components/flash";
import { prisma } from "@/lib/db";
import { readQuery } from "@/lib/format";
import { deleteTestimonial, saveTestimonial } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Quotes" };

export default async function TestimonialsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.write");
  const query = await readQuery(searchParams);
  const quotes = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="stack">
      <DeskHeader kicker="Site" title="Quotes" />
      <Flash query={query} />
      {quotes.map((quote) => (
        <form key={quote.id} action={saveTestimonial} className="paper">
          <input type="hidden" name="id" value={quote.id} />
          <label className="field">
            <span>Name</span>
            <input name="name" defaultValue={quote.name} required />
          </label>
          <label className="field">
            <span>Role</span>
            <input name="role" defaultValue={quote.role} required />
          </label>
          <label className="field">
            <span>Quote</span>
            <textarea name="quote" defaultValue={quote.quote} required />
          </label>
          <label className="field">
            <span>Order</span>
            <input name="sortOrder" type="number" defaultValue={quote.sortOrder} />
          </label>
          <label className="check">
            <input type="checkbox" name="published" defaultChecked={quote.published} />
            <span>Published</span>
          </label>
          <button className="btn btn-coral" type="submit">
            Save quote
          </button>
        </form>
      ))}
      {quotes.map((quote) => (
        <form key={`${quote.id}-delete`} action={deleteTestimonial}>
          <input type="hidden" name="id" value={quote.id} />
          <button className="btn btn-danger" type="submit">
            Remove {quote.name}
          </button>
        </form>
      ))}
      <form action={saveTestimonial} className="paper">
        <h2>New quote</h2>
        <label className="field">
          <span>Name</span>
          <input name="name" required />
        </label>
        <label className="field">
          <span>Role</span>
          <input name="role" required />
        </label>
        <label className="field">
          <span>Quote</span>
          <textarea name="quote" required />
        </label>
        <label className="field">
          <span>Order</span>
          <input name="sortOrder" type="number" defaultValue={quotes.length + 1} />
        </label>
        <label className="check">
          <input type="checkbox" name="published" defaultChecked />
          <span>Published</span>
        </label>
        <button className="btn btn-coral" type="submit">
          Add quote
        </button>
      </form>
    </div>
  );
}
