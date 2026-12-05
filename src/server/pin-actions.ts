"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { dayInRange, isoDate, parseDay, weekStartOf } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { enqueuePinCount } from "@/lib/jobs";
import { can } from "@/lib/permissions";
import { placePin } from "@/lib/pins";
import type { FormState } from "@/lib/types";
import { cleanText, pinReturn } from "@/lib/validators";
import { requireUser } from "@/server/session";

function refreshPins() {
  revalidatePath("/pins");
  revalidatePath("/week");
  revalidatePath("/calendar");
  revalidatePath("/dashboard");
  revalidatePath("/admin/pins");
  revalidatePath("/admin/counts");
  revalidatePath("/admin/jobs");
  revalidatePath("/admin/charts");
}

async function queueWeek(userId: string, day: Date, actorId: string) {
  await enqueuePinCount(userId, isoDate(weekStartOf(day)), actorId);
}

export async function savePin(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  const lineId = String(formData.get("lineId") || "");
  const pinnedOn = parseDay(String(formData.get("pinnedOn") || ""));
  const note = cleanText(formData.get("note"), 400);
  const returnTo = pinReturn(formData.get("returnTo"));
  const requestedUser = String(formData.get("userId") || actor.id);

  if (!pinnedOn) return { error: "Choose a valid day." };
  if (!dayInRange(pinnedOn)) {
    return { error: "Choose a day from the last two years through Sunday of this week." };
  }

  const line = await prisma.line.findUnique({ where: { id: lineId } });
  if (!line) return { error: "Choose a line from the board." };
  if (!line.published && !can(actor, "lines.write")) return { error: "That line is not on the member shelf." };

  const canAssign = can(actor, "pins.write.all");
  if (!canAssign && !can(actor, "pins.write.own")) redirect("/forbidden");
  const ownerId = canAssign ? requestedUser : actor.id;
  const owner = await prisma.user.findUnique({ where: { id: ownerId } });
  if (!owner || !owner.active) return { error: "Choose an active member." };

  let previous: { id: string; userId: string; pinnedOn: Date; lineId: string } | null = null;
  if (id) {
    previous = await prisma.pin.findUnique({ where: { id } });
    if (!previous) return { error: "That pin is not on the board." };
    if (previous.userId !== actor.id && !canAssign) redirect("/forbidden");
  }

  const placed = await placePin({ userId: ownerId, lineId, pinnedOn, note });
  if (previous && previous.id !== placed.pin.id) {
    await prisma.pin.delete({ where: { id: previous.id } });
  }
  if (previous) await queueWeek(previous.userId, previous.pinnedOn, actor.id);
  await queueWeek(ownerId, pinnedOn, actor.id);

  const actionName = placed.replaced ? "pin.replace" : previous ? "pin.update" : "pin.create";
  await writeAudit(
    actor.id,
    actionName,
    "Pin",
    placed.pin.id,
    `${placed.replaced ? "Replaced" : "Pinned"} ${isoDate(pinnedOn)}: ${line.text}`,
  );
  refreshPins();
  redirect(`${returnTo}/${placed.pin.id}?saved=1${placed.replaced ? "&replaced=1" : ""}`);
}

export async function deletePin(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  const returnTo = pinReturn(formData.get("returnTo"));
  if (formData.get("confirm") !== "on") redirect(`${returnTo}/${id}?error=confirm`);
  const existing = await prisma.pin.findUnique({ where: { id } });
  if (!existing) redirect(returnTo);
  if (existing.userId !== actor.id && !can(actor, "pins.write.all")) redirect("/forbidden");
  await prisma.pin.delete({ where: { id } });
  await queueWeek(existing.userId, existing.pinnedOn, actor.id);
  await writeAudit(actor.id, "pin.delete", "Pin", id, `Removed the pin on ${isoDate(existing.pinnedOn)}.`);
  refreshPins();
  redirect(`${returnTo}?saved=1`);
}
