import { addDays, isoDate, parseDay, weekEnd, weekStartOf } from "@/lib/dates";
import { prisma } from "@/lib/db";

export function parseCountPayload(payload: string) {
  let data: { userId?: string; weekStart?: string };
  try {
    data = JSON.parse(payload) as { userId?: string; weekStart?: string };
  } catch {
    throw new Error("PIN_COUNT payload is not valid JSON.");
  }
  if (!data.userId || !data.weekStart) throw new Error("PIN_COUNT payload needs a member and a week start.");
  const week = parseDay(data.weekStart);
  if (!week) throw new Error("Week start must be YYYY-MM-DD.");
  const start = weekStartOf(week);
  if (isoDate(start) !== data.weekStart) throw new Error("Week start must be a Monday.");
  return { userId: data.userId, weekStart: start };
}

export async function countPinnedDays(userId: string, weekStart: Date) {
  const pins = await prisma.pin.findMany({
    where: { userId, pinnedOn: { gte: weekStart, lt: weekEnd(weekStart) } },
    select: { pinnedOn: true },
  });
  return new Set(pins.map((pin) => isoDate(pin.pinnedOn))).size;
}

export async function fileWeekCount(userId: string, weekStart: Date) {
  const flag = await prisma.setting.findUnique({ where: { key: "pinEnabled" } });
  if (flag?.value !== "true") {
    throw new Error("pinEnabled is off, so PIN_COUNT did not file a number.");
  }

  const member = await prisma.user.findUnique({ where: { id: userId } });
  if (!member) throw new Error("Member not found.");

  const count = await countPinnedDays(userId, weekStart);
  if (!Number.isInteger(count) || count < 0 || count > 7) {
    throw new Error("PIN_COUNT must file a whole number of days from 0 to 7.");
  }

  const previous = await prisma.weekPinCount.findUnique({
    where: { userId_weekStart: { userId, weekStart } },
  });
  await prisma.weekPinCount.upsert({
    where: { userId_weekStart: { userId, weekStart } },
    update: { count, filedAt: new Date() },
    create: { userId, weekStart, count },
  });

  if (member.notifyOnPin && previous?.count !== count) {
    await prisma.notification.create({
      data: {
        userId,
        title: "Week count filed",
        body: `Week of ${isoDate(weekStart)}: ${count} ${count === 1 ? "day" : "days"} with a pin.`,
      },
    });
  }

  return String(count);
}

export async function currentWeek(userId: string, now = new Date()) {
  const start = weekStartOf(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0)));
  const row = await prisma.weekPinCount.findUnique({
    where: { userId_weekStart: { userId, weekStart: start } },
  });
  const live = await countPinnedDays(userId, start);
  const pins = await prisma.pin.findMany({
    where: { userId, pinnedOn: { gte: start, lt: addDays(start, 7) } },
    include: { line: true },
    orderBy: { pinnedOn: "asc" },
  });
  return { start, filed: row?.count ?? null, filedAt: row?.filedAt ?? null, live, pins };
}
