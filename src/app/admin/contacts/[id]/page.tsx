import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeskHeader } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatStamp } from "@/lib/format";
import { deleteMessage } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Message" };

export default async function ContactPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("messages.read");
  const { id } = await params;
  const message = await prisma.contactMessage.findUnique({ where: { id } });
  if (!message) notFound();
  return (
    <div className="stack">
      <DeskHeader kicker="Mail" title={message.subject} />
      <article className="paper">
        <p>
          {message.name} · {message.email}
        </p>
        <p className="muted small">{formatStamp(message.createdAt)}</p>
        {message.message.split("\n").map((line) => (
          <p key={line}>{line}</p>
        ))}
      </article>
      <form action={deleteMessage}>
        <input type="hidden" name="id" value={message.id} />
        <button className="btn btn-danger" type="submit">
          Remove message
        </button>
      </form>
    </div>
  );
}
