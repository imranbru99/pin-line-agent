import { isoDate } from "@/lib/dates";

export function formatDay(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatStamp(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(date);
}

export function formatWeek(date: Date) {
  return `Week of ${isoDate(date)}`;
}

export function roleLabel(role: string) {
  if (role === "ADMIN") return "Admin";
  if (role === "STAFF") return "Staff";
  return "Member";
}

export function filedLabel(count: number | null) {
  if (count === null) return "Not filed";
  if (count === 1) return "1 day";
  return `${count} days`;
}

export function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export async function readQuery(searchParams: Promise<Record<string, string | string[] | undefined>>) {
  const raw = await searchParams;
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    const single = one(value);
    if (typeof single === "string") out[key] = single;
  }
  return out;
}
