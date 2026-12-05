import { prisma } from "@/lib/db";

export async function placePin(input: { userId: string; lineId: string; pinnedOn: Date; note: string }) {
  const existing = await prisma.pin.findUnique({
    where: { userId_pinnedOn: { userId: input.userId, pinnedOn: input.pinnedOn } },
  });
  if (existing) {
    const pin = await prisma.pin.update({
      where: { id: existing.id },
      data: { lineId: input.lineId, note: input.note },
    });
    return { pin, replaced: existing.lineId !== input.lineId, previousLineId: existing.lineId };
  }
  const pin = await prisma.pin.create({ data: input });
  return { pin, replaced: false, previousLineId: null as string | null };
}
