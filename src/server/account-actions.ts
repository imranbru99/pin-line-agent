"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import type { FormState } from "@/lib/types";
import { cleanEmail, cleanText, validEmail } from "@/lib/validators";
import { requireUser } from "@/server/session";

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const name = cleanText(formData.get("name"), 80);
  const phone = cleanText(formData.get("phone"), 40);
  const address = cleanText(formData.get("address"), 180);
  const email = cleanEmail(formData.get("email"));
  const password = String(formData.get("password") || "");
  if (name.length < 2) return { error: "Enter a name." };
  if (!validEmail(email)) return { error: "Enter a valid email." };
  const clash = await prisma.user.findFirst({ where: { email, NOT: { id: user.id } } });
  if (clash) return { error: "That email is already in use." };
  if (password && (password.length < 8 || password.length > 72)) {
    return { error: "A replacement password must be 8 to 72 characters." };
  }
  await prisma.user.update({
    where: { id: user.id },
    data: {
      name,
      phone,
      address,
      email,
      ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
    },
  });
  await writeAudit(user.id, "profile.update", "User", user.id, `Updated profile for ${email}.`);
  revalidatePath("/profile");
  redirect("/profile?saved=1");
}

export async function updatePreferences(formData: FormData) {
  const user = await requireUser();
  const notifyOnPin = formData.get("notifyOnPin") === "on";
  await prisma.user.update({ where: { id: user.id }, data: { notifyOnPin } });
  await writeAudit(user.id, "profile.preferences", "User", user.id, `notifyOnPin=${notifyOnPin}.`);
  revalidatePath("/settings");
  redirect("/settings?saved=1");
}

export async function markNotificationRead(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") || "");
  await prisma.notification.updateMany({ where: { id, userId: user.id }, data: { read: true } });
  revalidatePath("/notifications");
  redirect("/notifications?saved=1");
}

export async function markAllNotificationsRead() {
  const user = await requireUser();
  await prisma.notification.updateMany({ where: { userId: user.id, read: false }, data: { read: true } });
  revalidatePath("/notifications");
  redirect("/notifications?saved=1");
}
