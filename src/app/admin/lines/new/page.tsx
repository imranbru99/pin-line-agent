import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DeskHeader } from "@/components/bits";
import { LineForm } from "@/components/forms";
import { can } from "@/lib/permissions";
import { requireDesk } from "@/server/session";

export const metadata: Metadata = { title: "New line" };

export default async function AdminNewLinePage() {
  const actor = await requireDesk();
  if (!can(actor, "lines.write")) redirect("/forbidden");
  return (
    <div className="stack">
      <DeskHeader kicker="Board" title="Add a line" />
      <LineForm returnTo="/admin/lines" />
    </div>
  );
}
