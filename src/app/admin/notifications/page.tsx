import type { Metadata } from "next";
import { DeskHeader } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatStamp } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "All notices" };

export default async function AdminNotificationsPage() {
  await requirePermission("notifications.read");
  const notes = await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    take: 80,
    include: { user: true },
  });
  return (
    <div className="stack">
      <DeskHeader kicker="Notices" title="Every notice" />
      {notes.map((note) => (
        <article key={note.id} className="paper">
          <h2>{note.title}</h2>
          <p>{note.body}</p>
          <p className="muted small">
            {note.user.name} · {formatStamp(note.createdAt)} · {note.read ? "Read" : "Unread"}
          </p>
        </article>
      ))}
      {notes.length === 0 ? <p>No notices yet.</p> : null}
    </div>
  );
}
