import type { Metadata } from "next";
import { DeskHeader } from "@/components/bits";
import { LineForm } from "@/components/forms";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Add a line" };

export default async function NewLinePage() {
  const user = await requireUser();
  if (!can(user, "lines.write")) redirect("/forbidden");
  return (
    <div className="stack">
      <DeskHeader kicker="Board" title="Add a line" />
      <p>Type one short sentence. Staff may add lines. The words stay yours.</p>
      <LineForm returnTo="/lines" />
    </div>
  );
}
