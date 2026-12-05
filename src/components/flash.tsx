const ERRORS: Record<string, string> = {
  confirm: "Tick the confirm box before removing that row.",
  self: "You cannot delete the account you are signed in with.",
  lines: "This account still has lines on the board. Move those lines before deleting the person.",
  "last-admin": "Keep at least one active admin.",
  "in-use": "This line is pinned on a day. Remove those pins before deleting the line.",
  description: "Write a longer description for the role.",
  "admin-empty": "The admin role needs at least one permission.",
  email: "Enter a valid support email.",
  member: "Choose a member and a valid day.",
  fields: "Fill in the required fields.",
};

export function Flash({ query }: { query: Record<string, string | undefined> }) {
  const error = query.error ? ERRORS[query.error] || "The desk could not save that." : "";
  const saved = query.saved === "1";
  const replaced = query.replaced === "1";
  const sent = query.sent === "1";
  if (!error && !saved && !sent && !query.processed) return null;
  return (
    <div className={error ? "banner banner-bad" : "banner"} role="status">
      {error ? <p>{error}</p> : null}
      {sent ? <p>Message received. The studio reads it in the admin desk. Nothing is emailed.</p> : null}
      {saved && replaced ? (
        <p>Saved. That day already had a pin, so the new line replaced it. The day still counts once.</p>
      ) : null}
      {saved && !replaced ? <p>Saved.</p> : null}
      {query.processed ? (
        <p>
          Jobs processed {query.processed}, completed {query.completed ?? "0"}, failed {query.failed ?? "0"}.
        </p>
      ) : null}
    </div>
  );
}
