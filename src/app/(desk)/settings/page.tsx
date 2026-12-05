import type { Metadata } from "next";
import { DeskHeader } from "@/components/bits";
import { Flash } from "@/components/flash";
import { readQuery } from "@/lib/format";
import { updatePreferences } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Preferences" };

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await readQuery(searchParams);
  return (
    <div className="stack">
      <DeskHeader kicker="Account" title="Preferences" />
      <Flash query={query} />
      <form action={updatePreferences} className="paper">
        <label className="check">
          <input type="checkbox" name="notifyOnPin" defaultChecked={user.notifyOnPin} />
          <span>Tell me in the desk when my filed week count changes</span>
        </label>
        <button className="btn btn-coral" type="submit">
          Save preferences
        </button>
      </form>
      <p className="muted">The pinEnabled flag is an install setting. Admins change it under admin settings.</p>
    </div>
  );
}
