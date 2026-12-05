import type { Metadata } from "next";
import { LineCard } from "@/components/bits";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "Shelf",
  description: "Published lines on the Pin Line shelf. Each sentence was typed by the house.",
};

export default async function ShelfPage() {
  const lines = await prisma.line.findMany({
    where: { published: true },
    orderBy: { createdAt: "asc" },
    include: { author: true },
  });
  return (
    <article className="wrap stack">
      <p className="kicker">Shelf</p>
      <h1>Lines on the board</h1>
      <p className="lede">These sentences are published as written. Pin Line did not compose them.</p>
      <div className="grid-2">
        {lines.map((line) => (
          <LineCard key={line.id} text={line.text} meta={`Written by ${line.author.name}`} />
        ))}
      </div>
      {lines.length === 0 ? <p>The shelf is empty until an admin publishes a line.</p> : null}
    </article>
  );
}
