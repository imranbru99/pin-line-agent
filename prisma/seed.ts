import bcrypt from "bcryptjs";
import { HOUSE_LINES, JOURNAL } from "../src/lib/copy";
import { addDays, isoDate, seedWeekDays, todayStamp, weekEnd, weekStartOf } from "../src/lib/dates";
import { prisma } from "../src/lib/db";
import { processDueJobs } from "../src/lib/jobs";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";
import { placePin } from "../src/lib/pins";
import { countPinnedDays } from "../src/lib/count";

async function main() {
  await prisma.weekPinCount.deleteMany();
  await prisma.pin.deleteMany();
  await prisma.job.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.line.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();

  const permissionRows = [];
  for (const item of PERMISSIONS) {
    permissionRows.push(await prisma.permission.create({ data: item }));
  }
  const excluded = new Set<string>(STAFF_EXCLUDED);
  const userKeys = new Set<string>(USER_PERMISSIONS);

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Full control of this Pin Line install, including roles, account deletion, pinEnabled, and the board.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Studio desk. Staff may add lines and run PIN_COUNT. Staff cannot edit roles or delete users.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Member desk. Pin one line to a calendar day and read the week count filed for you.",
    },
  });

  await prisma.rolePermission.createMany({
    data: permissionRows.map((permission) => ({ roleId: adminRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => !excluded.has(permission.key))
      .map((permission) => ({ roleId: staffRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => userKeys.has(permission.key))
      .map((permission) => ({ roleId: userRole.id, permissionId: permission.id })),
  });

  const staffPerms = await prisma.rolePermission.findMany({
    where: { roleId: staffRole.id },
    include: { permission: true },
  });
  const staffKeys = new Set(staffPerms.map((row) => row.permission.key));
  if (staffKeys.has("users.delete") || staffKeys.has("roles.write")) {
    throw new Error("Staff must not receive users.delete or roles.write.");
  }
  if (!staffKeys.has("lines.write")) {
    throw new Error("Staff must be able to add lines.");
  }

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@pinline.test",
      passwordHash: adminHash,
      name: "Lila Chen",
      phone: "01227 000 418",
      address: "18 Harbor Street, Whitstable",
      roleId: adminRole.id,
    },
  });
  await prisma.user.create({
    data: {
      email: "staff@pinline.test",
      passwordHash: staffHash,
      name: "Marcus Adeyemi",
      phone: "01227 000 422",
      address: "18 Harbor Street, Whitstable",
      roleId: staffRole.id,
    },
  });
  const member = await prisma.user.create({
    data: {
      email: "user@pinline.test",
      passwordHash: userHash,
      name: "Nora Pell",
      phone: "01227 000 426",
      address: "6 Sea Wall, Whitstable",
      roleId: userRole.id,
      notifyOnPin: true,
    },
  });

  const lines = [];
  for (const text of HOUSE_LINES) {
    lines.push(
      await prisma.line.create({
        data: { text, published: true, authorId: admin.id },
      }),
    );
  }
  if (lines.length !== 5) throw new Error("Seed must create five lines.");
  if (lines.some((line, index) => line.text !== HOUSE_LINES[index])) {
    throw new Error("Seed lines must match the house sentences.");
  }

  const today = todayStamp();
  const start = weekStartOf(today);
  const [dayA, dayB, dayC] = seedWeekDays(today);
  const seededDays = [dayA, dayB, dayC].map((day) => isoDate(day));
  if (new Set(seededDays).size !== 3) throw new Error("Seed days must be three different dates.");
  for (const day of [dayA, dayB, dayC]) {
    if (day < start || day >= weekEnd(start)) throw new Error(`Seed pin ${isoDate(day)} is outside this week.`);
  }

  const first = await placePin({
    userId: member.id,
    lineId: lines[0].id,
    pinnedOn: dayA,
    note: "First sentence on this day.",
  });
  if (first.replaced) throw new Error("The first pin of the day should be new.");
  const second = await placePin({
    userId: member.id,
    lineId: lines[4].id,
    pinnedOn: dayA,
    note: "Replaced the first pin. The day still counts once.",
  });
  if (!second.replaced || second.pin.id !== first.pin.id) {
    throw new Error("A second pin on the same day must replace the first row.");
  }
  await placePin({
    userId: member.id,
    lineId: lines[1].id,
    pinnedOn: dayB,
    note: "Second day of this week.",
  });
  await placePin({
    userId: member.id,
    lineId: lines[2].id,
    pinnedOn: dayC,
    note: "Third day of this week.",
  });
  await placePin({
    userId: member.id,
    lineId: lines[3].id,
    pinnedOn: addDays(start, -2),
    note: "Last week. Kept on the board and left out of this count.",
  });

  const thisWeek = await countPinnedDays(member.id, start);
  if (thisWeek !== 3) throw new Error(`Expected 3 pinned days this week before the job, found ${thisWeek}.`);
  const monday = await prisma.pin.findUnique({
    where: { userId_pinnedOn: { userId: member.id, pinnedOn: dayA } },
    include: { line: true },
  });
  if (monday?.line.text !== HOUSE_LINES[4]) {
    throw new Error("The replaced day must keep the later line.");
  }

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Pin Line" },
      { key: "supportEmail", value: "hello@pinline.test" },
      { key: "studioName", value: "Harbor Street board" },
      { key: "pinEnabled", value: "true" },
    ],
  });

  await prisma.job.create({
    data: {
      type: "PIN_COUNT",
      payload: JSON.stringify({ userId: member.id, weekStart: isoDate(start) }),
      status: "pending",
      createdById: admin.id,
    },
  });
  const summary = await processDueJobs();
  if (summary.failed || summary.completed < 1) {
    throw new Error("Seed PIN_COUNT job did not complete.");
  }

  const filed = await prisma.weekPinCount.findUnique({
    where: { userId_weekStart: { userId: member.id, weekStart: start } },
  });
  if (filed?.count !== 3) {
    throw new Error(`Expected the filed count to be 3, found ${filed?.count ?? "none"}.`);
  }
  const job = await prisma.job.findFirst({ where: { type: "PIN_COUNT", status: "completed" }, orderBy: { createdAt: "desc" } });
  if (job?.result !== "3") {
    throw new Error(`PIN_COUNT result was ${job?.result ?? "missing"}, expected 3.`);
  }
  const allPins = await prisma.pin.count({ where: { userId: member.id } });
  if (allPins !== 4) {
    throw new Error("Expected 4 pins in total so last week is stored and this week still files 3.");
  }

  await prisma.mediaAsset.createMany({
    data: [
      {
        name: "Coral pin",
        path: "/pin.svg",
        mime: "image/svg+xml",
        note: "Round coral pin used on warm white cards. Registered here. Files are not uploaded through the desk.",
      },
      {
        name: "Index card",
        path: "/card.svg",
        mime: "image/svg+xml",
        note: "Warm white card with a coral pin. A drawing of the board, not a photograph of a person.",
      },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Helen Ward",
        role: "Pins before the shop opens",
        quote: "I pinned a second line on Monday. The week file still counted Monday once.",
        sortOrder: 1,
      },
      {
        name: "Owen Blake",
        role: "Reads the shelf",
        quote: "Staff added the coat-hook sentence. I did not receive a generated paragraph.",
        sortOrder: 2,
      },
      {
        name: "Priya Nair",
        role: "Keeps the paper twin",
        quote: "The filed count matched the days with a pin. It did not tell me how I felt.",
        sortOrder: 3,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Board",
        price: "£0",
        period: "to start",
        description: "A member shelf with the house lines, your pins, and a CSV of your own days.",
        features: "Five house lines\nOne pin each day\nCSV of your rows",
        sortOrder: 1,
      },
      {
        name: "Week file",
        price: "£5",
        period: "per month",
        description: "The same desk, with the filed week count, the calendar, and a notice when PIN_COUNT runs.",
        features: "Filed week count\nCalendar\nIn-desk notices",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Studio",
        price: "£16",
        period: "per month",
        description: "Staff seats for adding lines and running the job. Prices are listed for planning. This install does not take payment.",
        features: "Staff may add lines\nPIN_COUNT button\nInstall CSV",
        sortOrder: 3,
      },
    ],
  });

  for (const post of JOURNAL) {
    await prisma.blogPost.create({
      data: {
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        authorName: post.authorName,
        published: true,
      },
    });
  }

  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "seed",
      entity: "WeekPinCount",
      entityId: member.id,
      detail: "Seeded five lines, pins on 3 days this week, and a filed count of 3.",
    },
  });
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
