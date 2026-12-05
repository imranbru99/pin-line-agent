"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { can, isAdmin } from "@/lib/permissions";
import type { FormState } from "@/lib/types";
import { cleanText, lineError, lineReturn } from "@/lib/validators";
import { requireDesk } from "@/server/session";

function refreshLines() {
  revalidatePath("/lines");
  revalidatePath("/admin/lines");
  revalidatePath("/shelf");
  revalidatePath("/");
  revalidatePath("/dashboard");
}

export async function saveLine(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireDesk();
  if (!can(actor, "lines.write")) redirect("/forbidden");

  const id = String(formData.get("id") || "");
  const text = cleanText(formData.get("text"), 180);
  const published = formData.get("published") === "on";
  const returnTo = lineReturn(formData.get("returnTo"));
  const problem = lineError(text);
  if (problem) return { error: problem };

  const clash = await prisma.line.findFirst({
    where: { text, ...(id ? { NOT: { id } } : {}) },
  });
  if (clash) return { error: "That sentence is already on the board." };

  if (id) {
    const existing = await prisma.line.findUnique({ where: { id } });
    if (!existing) return { error: "That line is not on the board." };
    await prisma.line.update({ where: { id }, data: { text, published } });
    await writeAudit(actor.id, "line.update", "Line", id, text);
    refreshLines();
    redirect(`${returnTo}/${id}?saved=1`);
  }

  const created = await prisma.line.create({
    data: { text, published, authorId: actor.id },
  });
  await writeAudit(actor.id, "line.create", "Line", created.id, text);
  refreshLines();
  redirect(`${returnTo}/${created.id}?saved=1`);
}

export async function deleteLine(formData: FormData) {
  const actor = await requireDesk();
  if (!isAdmin(actor)) redirect("/forbidden");
  const id = String(formData.get("id") || "");
  if (formData.get("confirm") !== "on") redirect(`/admin/lines/${id}?error=confirm`);
  const line = await prisma.line.findUnique({ where: { id }, include: { _count: { select: { pins: true } } } });
  if (!line) redirect("/admin/lines");
  if (line._count.pins > 0) redirect(`/admin/lines/${id}?error=in-use`);
  await prisma.line.delete({ where: { id } });
  await writeAudit(actor.id, "line.delete", "Line", id, `Deleted a line.`);
  refreshLines();
  redirect("/admin/lines?saved=1");
}
