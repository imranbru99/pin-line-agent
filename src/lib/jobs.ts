import { writeAudit } from "@/lib/audit";
import { fileWeekCount, parseCountPayload } from "@/lib/count";
import { isoDate } from "@/lib/dates";
import { prisma } from "@/lib/db";

export const PIN_COUNT = "PIN_COUNT";

async function runJob(type: string, payload: string, actorId: string | null) {
  if (type !== PIN_COUNT) {
    throw new Error(`No handler is registered for job type ${type}.`);
  }
  const parsed = parseCountPayload(payload);
  const count = await fileWeekCount(parsed.userId, parsed.weekStart);
  await writeAudit(
    actorId,
    "count.file",
    "WeekPinCount",
    parsed.userId,
    `PIN_COUNT filed ${count} for week ${isoDate(parsed.weekStart)}.`,
  );
  return count;
}

export async function enqueuePinCount(userId: string, weekStart: string, createdById: string | null) {
  const pending = await prisma.job.findMany({
    where: { type: PIN_COUNT, status: "pending" },
    select: { id: true, payload: true },
  });
  const duplicate = pending.some((job) => {
    try {
      const parsed = JSON.parse(job.payload) as { userId?: string; weekStart?: string };
      return parsed.userId === userId && parsed.weekStart === weekStart;
    } catch {
      return false;
    }
  });
  if (duplicate) return null;

  return prisma.job.create({
    data: {
      type: PIN_COUNT,
      payload: JSON.stringify({ userId, weekStart }),
      status: "pending",
      runAt: new Date(),
      createdById,
    },
  });
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      const result = await runJob(job.type, job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "completed", result: result.slice(0, 4000), lastError: "" },
      });
      summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}
