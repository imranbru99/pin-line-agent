"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { isoDate, parseDay, weekStartOf } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { enqueuePinCount, processDueJobs } from "@/lib/jobs";
import { can, isAdmin } from "@/lib/permissions";
import type { FormState } from "@/lib/types";
import { cleanEmail, cleanText, slugify, validEmail } from "@/lib/validators";
import { requireDesk, requirePermission, requireUser } from "@/server/session";

function bounce(path: string): never {
  revalidatePath(path);
  revalidatePath("/admin");
  redirect(`${path}?saved=1`);
}

export async function saveUser(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("users.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const email = cleanEmail(formData.get("email"));
  const phone = cleanText(formData.get("phone"), 40);
  const address = cleanText(formData.get("address"), 180);
  const roleId = String(formData.get("roleId") || "");
  const active = formData.get("active") === "on";
  const notifyOnPin = formData.get("notifyOnPin") === "on";
  const password = String(formData.get("password") || "");

  if (name.length < 2) return { error: "Enter a name." };
  if (!validEmail(email)) return { error: "Enter a valid email." };
  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) return { error: "Choose a role." };

  if (!isAdmin(actor)) {
    if (!id && role.name !== "USER") return { error: "Staff accounts cannot edit roles." };
    if (id) {
      const existingRole = await prisma.user.findUnique({ where: { id }, include: { role: true } });
      if (!existingRole) return { error: "Account not found." };
      if (existingRole.role.name === "ADMIN") return { error: "Staff accounts cannot edit an admin." };
      if (existingRole.roleId !== roleId) return { error: "Staff accounts cannot edit roles." };
    }
  }

  if (id) {
    const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
    if (!existing) return { error: "Account not found." };
    const clash = await prisma.user.findFirst({ where: { email, NOT: { id } } });
    if (clash) return { error: "That email is already in use." };
    if (existing.role.name === "ADMIN" && (role.name !== "ADMIN" || !active)) {
      const admins = await prisma.user.count({
        where: { role: { name: "ADMIN" }, active: true, NOT: { id } },
      });
      if (admins < 1) return { error: "Keep at least one active admin." };
    }
    if (password && (password.length < 8 || password.length > 72)) {
      return { error: "A replacement password must be 8 to 72 characters." };
    }
    await prisma.user.update({
      where: { id },
      data: {
        name,
        email,
        phone,
        address,
        roleId,
        active,
        notifyOnPin,
        ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
      },
    });
    await writeAudit(actor.id, "user.update", "User", id, `Updated ${email}.`);
    bounce(`/admin/users/${id}`);
  }

  if (password.length < 8 || password.length > 72) return { error: "Set a password of 8 to 72 characters." };
  const clash = await prisma.user.findUnique({ where: { email } });
  if (clash) return { error: "That email is already in use." };
  const created = await prisma.user.create({
    data: {
      name,
      email,
      phone,
      address,
      roleId,
      active,
      notifyOnPin,
      passwordHash: await bcrypt.hash(password, 10),
    },
  });
  await writeAudit(actor.id, "user.create", "User", created.id, `Created ${email}.`);
  bounce(`/admin/users/${created.id}`);
}

export async function deleteUser(formData: FormData) {
  const actor = await requireUser();
  if (!isAdmin(actor) || !can(actor, "users.delete")) redirect("/forbidden");
  const id = String(formData.get("id") || "");
  if (formData.get("confirm") !== "on") redirect(`/admin/users/${id}?error=confirm`);
  if (actor.id === id) redirect(`/admin/users/${id}?error=self`);
  const target = await prisma.user.findUnique({
    where: { id },
    include: { role: true, _count: { select: { authoredLines: true } } },
  });
  if (!target) redirect("/admin/users");
  if (target._count.authoredLines > 0) redirect(`/admin/users/${id}?error=lines`);
  if (target.role.name === "ADMIN") {
    const admins = await prisma.user.count({ where: { role: { name: "ADMIN" }, active: true } });
    if (admins <= 1) redirect(`/admin/users/${id}?error=last-admin`);
  }
  await prisma.user.delete({ where: { id } });
  await writeAudit(actor.id, "user.delete", "User", id, `Deleted ${target.email}.`);
  revalidatePath("/admin/users");
  redirect("/admin/users?saved=1");
}

export async function saveRole(formData: FormData) {
  const actor = await requireUser();
  if (!isAdmin(actor) || !can(actor, "roles.write")) redirect("/forbidden");
  const id = String(formData.get("id") || "");
  const description = cleanText(formData.get("description"), 400);
  const permissionIds = formData.getAll("permissionId").map((value) => String(value));
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) redirect("/admin/roles");
  if (description.length < 8) redirect(`/admin/roles/${id}?error=description`);
  if (role.name === "ADMIN" && permissionIds.length === 0) {
    redirect(`/admin/roles/${id}?error=admin-empty`);
  }
  if (role.name === "STAFF") {
    const blocked = await prisma.permission.findMany({
      where: { id: { in: permissionIds }, key: { in: ["users.delete", "roles.write"] } },
    });
    if (blocked.length) redirect(`/admin/roles/${id}?error=fields`);
  }

  const permissions = await prisma.permission.findMany({ where: { id: { in: permissionIds } } });
  await prisma.rolePermission.deleteMany({ where: { roleId: id } });
  if (permissions.length) {
    await prisma.rolePermission.createMany({
      data: permissions.map((permission) => ({ roleId: id, permissionId: permission.id })),
    });
  }
  await prisma.role.update({ where: { id }, data: { description } });
  await writeAudit(actor.id, "role.update", "Role", id, `Updated ${role.name} permissions (${permissions.length}).`);
  revalidatePath(`/admin/roles/${id}`);
  revalidatePath("/admin/roles");
  redirect(`/admin/roles/${id}?saved=1`);
}

export async function saveSettings(formData: FormData) {
  const actor = await requirePermission("settings.write");
  const companyName = cleanText(formData.get("companyName"), 80) || "Pin Line";
  const supportEmail = cleanEmail(formData.get("supportEmail")) || "hello@pinline.test";
  const studioName = cleanText(formData.get("studioName"), 80) || "Harbor Street board";
  const pinEnabled = formData.get("pinEnabled") === "on" ? "true" : "false";
  if (!validEmail(supportEmail)) redirect("/admin/settings?error=email");
  const entries: Array<[string, string]> = [
    ["companyName", companyName],
    ["supportEmail", supportEmail],
    ["studioName", studioName],
    ["pinEnabled", pinEnabled],
  ];
  for (const [key, value] of entries) {
    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
  await writeAudit(actor.id, "settings.update", "Setting", null, `pinEnabled=${pinEnabled}.`);
  revalidatePath("/");
  revalidatePath("/admin/settings");
  revalidatePath("/guide");
  revalidatePath("/admin/jobs");
  redirect("/admin/settings?saved=1");
}

export async function enqueueCount(formData: FormData) {
  const actor = await requirePermission("jobs.process");
  const userId = String(formData.get("userId") || "");
  const day = parseDay(String(formData.get("day") || ""));
  const member = await prisma.user.findUnique({ where: { id: userId } });
  if (!member || !day) redirect("/admin/jobs?error=member");
  const weekStart = isoDate(weekStartOf(day));
  const job = await enqueuePinCount(userId, weekStart, actor.id);
  await writeAudit(actor.id, "job.enqueue", "Job", job?.id ?? null, `PIN_COUNT for ${member.email} · ${weekStart}.`);
  revalidatePath("/admin/jobs");
  redirect(job ? `/admin/jobs/${job.id}?saved=1` : "/admin/jobs?saved=1");
}

export async function processJobs() {
  const actor = await requirePermission("jobs.process");
  const summary = await processDueJobs();
  await writeAudit(
    actor.id,
    "job.process",
    "Job",
    null,
    `Processed ${summary.processed}, completed ${summary.completed}, failed ${summary.failed}.`,
  );
  revalidatePath("/admin/jobs");
  revalidatePath("/admin/counts");
  revalidatePath("/admin");
  revalidatePath("/week");
  revalidatePath("/dashboard");
  revalidatePath("/notifications");
  redirect(`/admin/jobs?saved=1&processed=${summary.processed}&completed=${summary.completed}&failed=${summary.failed}`);
}

export async function savePost(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("blog.write");
  const id = String(formData.get("id") || "");
  const title = cleanText(formData.get("title"), 140);
  const excerpt = cleanText(formData.get("excerpt"), 280);
  const content = String(formData.get("content") || "")
    .replace(/\r\n/g, "\n")
    .trim()
    .slice(0, 20000);
  const authorName = cleanText(formData.get("authorName"), 80) || actor.name;
  const published = formData.get("published") === "on";
  const slug = slugify(String(formData.get("slug") || title));
  if (title.length < 4) return { error: "Add a title." };
  if (excerpt.length < 12) return { error: "Add a short excerpt." };
  if (content.length < 80) return { error: "Write the post before saving." };
  const clash = await prisma.blogPost.findFirst({ where: { slug, ...(id ? { NOT: { id } } : {}) } });
  if (clash) return { error: "That slug is already used." };

  if (id) {
    const existing = await prisma.blogPost.findUnique({ where: { id } });
    if (!existing) return { error: "Post not found." };
    await prisma.blogPost.update({
      where: { id },
      data: { title, excerpt, content, authorName, published, slug },
    });
    await writeAudit(actor.id, "blog.update", "BlogPost", id, title);
    revalidatePath("/blog");
    revalidatePath(`/blog/${slug}`);
    bounce(`/admin/blog/${id}`);
  }

  const created = await prisma.blogPost.create({
    data: { title, excerpt, content, authorName, published, slug },
  });
  await writeAudit(actor.id, "blog.create", "BlogPost", created.id, title);
  revalidatePath("/blog");
  bounce(`/admin/blog/${created.id}`);
}

export async function deletePost(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = String(formData.get("id") || "");
  if (formData.get("confirm") !== "on") redirect(`/admin/blog/${id}?error=confirm`);
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) redirect("/admin/blog");
  await prisma.blogPost.delete({ where: { id } });
  await writeAudit(actor.id, "blog.delete", "BlogPost", id, post.title);
  revalidatePath("/blog");
  redirect("/admin/blog?saved=1");
}

export async function saveTestimonial(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const role = cleanText(formData.get("role"), 80);
  const quote = cleanText(formData.get("quote"), 400);
  const sortOrder = Number(formData.get("sortOrder") || 0);
  const published = formData.get("published") === "on";
  if (name.length < 2 || role.length < 2 || quote.length < 12) redirect("/admin/testimonials?error=fields");
  const data = { name, role, quote, published, sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0 };
  if (id) await prisma.testimonial.update({ where: { id }, data });
  else await prisma.testimonial.create({ data });
  await writeAudit(actor.id, "testimonial.save", "Testimonial", id || null, name);
  revalidatePath("/");
  revalidatePath("/admin/testimonials");
  redirect("/admin/testimonials?saved=1");
}

export async function deleteTestimonial(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  await prisma.testimonial.delete({ where: { id } });
  await writeAudit(actor.id, "testimonial.delete", "Testimonial", id, "Removed a quote.");
  revalidatePath("/");
  redirect("/admin/testimonials?saved=1");
}

export async function savePlan(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const price = cleanText(formData.get("price"), 40);
  const period = cleanText(formData.get("period"), 40);
  const description = cleanText(formData.get("description"), 280);
  const features = String(formData.get("features") || "")
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n")
    .slice(0, 800);
  const sortOrder = Number(formData.get("sortOrder") || 0);
  const highlighted = formData.get("highlighted") === "on";
  if (name.length < 2 || price.length < 1 || description.length < 8 || features.length < 3) {
    redirect("/admin/pricing?error=fields");
  }
  const data = {
    name,
    price,
    period: period || "per month",
    description,
    features,
    highlighted,
    sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
  };
  if (id) await prisma.pricingPlan.update({ where: { id }, data });
  else await prisma.pricingPlan.create({ data });
  await writeAudit(actor.id, "pricing.save", "PricingPlan", id || null, name);
  revalidatePath("/pricing");
  redirect("/admin/pricing?saved=1");
}

export async function deletePlan(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  await prisma.pricingPlan.delete({ where: { id } });
  await writeAudit(actor.id, "pricing.delete", "PricingPlan", id, "Removed a tier.");
  revalidatePath("/pricing");
  redirect("/admin/pricing?saved=1");
}

export async function saveMedia(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const path = cleanText(formData.get("path"), 160);
  const mime = cleanText(formData.get("mime"), 80);
  const note = cleanText(formData.get("note"), 280);
  if (name.length < 2 || !path.startsWith("/")) redirect("/admin/media?error=fields");
  const data = { name, path, mime: mime || "image/svg+xml", note };
  if (id) await prisma.mediaAsset.update({ where: { id }, data });
  else await prisma.mediaAsset.create({ data });
  await writeAudit(actor.id, "media.save", "MediaAsset", id || null, `${name} ${path}`);
  redirect("/admin/media?saved=1");
}

export async function deleteMedia(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  await prisma.mediaAsset.delete({ where: { id } });
  await writeAudit(actor.id, "media.delete", "MediaAsset", id, "Removed a register row.");
  redirect("/admin/media?saved=1");
}

export async function deleteMessage(formData: FormData) {
  const actor = await requireDesk();
  if (!can(actor, "messages.read")) redirect("/forbidden");
  const id = String(formData.get("id") || "");
  await prisma.contactMessage.delete({ where: { id } });
  await writeAudit(actor.id, "message.delete", "ContactMessage", id, "Removed a contact message.");
  revalidatePath("/admin/contacts");
  redirect("/admin/contacts?saved=1");
}
