export function parseDay(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return date;
}

export function isoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function todayStamp(now = new Date()) {
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0));
}

export function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

export function weekStartOf(date: Date) {
  const noon = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 12, 0, 0));
  const day = noon.getUTCDay();
  const delta = day === 0 ? -6 : 1 - day;
  return addDays(noon, delta);
}

export function weekEnd(start: Date) {
  return addDays(start, 7);
}

export function dayInRange(day: Date, now = new Date()) {
  const today = todayStamp(now);
  const earliest = addDays(today, -731);
  const latest = addDays(weekStartOf(today), 6);
  return day.getTime() >= earliest.getTime() && day.getTime() <= latest.getTime();
}

export function weekdayIndex(date: Date) {
  const day = date.getUTCDay();
  return day === 0 ? 6 : day - 1;
}

export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export function monthKey(date: Date) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function parseMonth(value: string | undefined, fallback: Date) {
  if (!value || !/^\d{4}-\d{2}$/.test(value)) return monthKey(fallback);
  const [year, month] = value.split("-").map(Number);
  if (month < 1 || month > 12 || year < 2000 || year > 2100) return monthKey(fallback);
  return `${year}-${String(month).padStart(2, "0")}`;
}

export function shiftMonth(key: string, delta: number) {
  const [year, month] = key.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1 + delta, 1, 12, 0, 0));
  return monthKey(date);
}

export function monthBounds(year: number, monthIndex: number) {
  const start = new Date(Date.UTC(year, monthIndex, 1, 12, 0, 0));
  const end = new Date(Date.UTC(year, monthIndex + 1, 0, 12, 0, 0));
  return { start, end };
}

export function seedWeekDays(today = todayStamp()) {
  const start = weekStartOf(today);
  const span = Math.round((today.getTime() - start.getTime()) / 86_400_000);
  if (span >= 2) {
    return [start, addDays(start, Math.max(1, Math.floor(span / 2))), today] as const;
  }
  return [start, addDays(start, 1), addDays(start, 2)] as const;
}
