import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { DeskHeader } from "@/components/bits";
import { LineForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Edit line" };

export default async function EditLinePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!can(user, "lines.write")) redirect("/forbidden");
  const { id } = await params;
  const line = await prisma.line.findUnique({ where: { id } });
  if (!line) notFound();
  return (
    <div className="stack">
      <DeskHeader kicker="Board" title="Edit line" />
      <LineForm returnTo="/lines" initial={{ id: line.id, text: line.text, published: line.published }} />
    </div>
  );
}
