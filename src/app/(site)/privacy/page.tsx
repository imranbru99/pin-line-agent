import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Pin Line stores in SQLite: accounts, lines, pins, and contact messages.",
};

export default function PrivacyPage() {
  return (
    <article className="wrap narrow stack prose">
      <p className="kicker">Privacy</p>
      <h1>What stays on this install</h1>
      <p>
        Pin Line keeps data in a SQLite file at prisma/dev.db. An account stores a name, email, optional phone and
        address, a bcrypt password hash, a role, and whether you want a notice when your filed count changes. The
        session is an HS256 JWT in an httpOnly cookie named pinline_session. The cookie lasts seven days.
      </p>
      <p>
        Lines store the sentence and the author. Pins store the member, the line, the calendar day, and an optional
        note. Week files store the member, the Monday, and the count of days. Jobs, audit rows, journal posts, pricing
        text, quotes, and contact messages are stored the same way.
      </p>
      <p>
        The app does not sell data, does not send email, and does not upload files. Contact messages are visible to
        staff and admins inside the desk. You can ask the studio to correct your profile from the profile page, or to
        remove a member account that has not written lines. An admin cannot be removed if they are the last active
        admin or if they still author lines.
      </p>
      <p>Passwords are not shown again after they are hashed. A replacement password is optional and must be 8 to 72 characters.</p>
    </article>
  );
}
