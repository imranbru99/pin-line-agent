import type { Metadata } from "next";
import { DeskHeader } from "@/components/bits";
import { Flash } from "@/components/flash";
import { prisma } from "@/lib/db";
import { formatStamp, readQuery } from "@/lib/format";
import { markAllNotificationsRead, markNotificationRead } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Notices" };

export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await readQuery(searchParams);
  const notes = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return (
    <div className="stack">
      <DeskHeader
        kicker="Notices"
        title="In-desk notices"
        action={
          <form action={markAllNotificationsRead}>
            <button className="btn btn-line" type="submit">
              Mark all read
            </button>
          </form>
        }
      />
      <Flash query={query} />
      <p>A notice appears when PIN_COUNT files a number that differs from the last file, and only if you asked for it.</p>
      {notes.map((note) => (
        <article key={note.id} className="paper">
          <h2>{note.title}</h2>
          <p>{note.body}</p>
          <p className="muted small">
            {formatStamp(note.createdAt)} · {note.read ? "Read" : "Unread"}
          </p>
          {note.read ? null : (
            <form action={markNotificationRead}>
              <input type="hidden" name="id" value={note.id} />
              <button className="btn btn-line" type="submit">
                Mark read
              </button>
            </form>
          )}
        </article>
      ))}
      {notes.length === 0 ? <p>No notices yet.</p> : null}
    </div>
  );
}
