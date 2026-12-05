export function cleanText(value: unknown, max: number) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export function cleanBlock(value: unknown, max: number) {
  return String(value ?? "")
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, max);
}

export function cleanEmail(value: unknown) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .slice(0, 120);
}

export function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
  return slug || "note";
}

export function safeNext(value: unknown) {
  const next = String(value ?? "");
  if (!next.startsWith("/") || next.startsWith("//") || next.includes("\\") || next.includes("\n")) {
    return "/dashboard";
  }
  return next;
}

export function lineReturn(value: unknown) {
  const text = String(value ?? "");
  if (text === "/admin/lines" || text === "/lines") return text;
  return "/lines";
}

export function pinReturn(value: unknown) {
  const text = String(value ?? "");
  if (text === "/admin/pins" || text === "/pins") return text;
  return "/pins";
}

export function lineError(text: string) {
  if (text.length < 12 || text.length > 160) {
    return "Write one short sentence, from 12 to 160 characters.";
  }
  if (!/[A-Za-z]/.test(text)) return "A line needs words.";
  if (!/^[^.!?]+[.!?]$/.test(text)) return "Keep the line to a single sentence ending with . ! or ?";
  return "";
}
