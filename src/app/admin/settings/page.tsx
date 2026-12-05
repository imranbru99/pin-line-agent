import type { Metadata } from "next";
import { DeskHeader } from "@/components/bits";
import { Flash } from "@/components/flash";
import { readQuery } from "@/lib/format";
import { getSettings } from "@/lib/settings";
import { saveSettings } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Settings" };

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("settings.write");
  const [query, brand] = await Promise.all([readQuery(searchParams), getSettings()]);
  return (
    <div className="stack">
      <DeskHeader kicker="Install" title="Settings" />
      <Flash query={query} />
      <form action={saveSettings} className="paper">
        <label className="field">
          <span>Company name</span>
          <input name="companyName" defaultValue={brand.companyName} required />
        </label>
        <label className="field">
          <span>Studio name</span>
          <input name="studioName" defaultValue={brand.studioName} required />
        </label>
        <label className="field">
          <span>Support email</span>
          <input name="supportEmail" type="email" defaultValue={brand.supportEmail} required />
        </label>
        <label className="check">
          <input type="checkbox" name="pinEnabled" defaultChecked={brand.pinEnabled} />
          <span>pinEnabled — PIN_COUNT may file how many days this week have a pin</span>
        </label>
        <button className="btn btn-coral" type="submit">
          Save settings
        </button>
      </form>
    </div>
  );
}
