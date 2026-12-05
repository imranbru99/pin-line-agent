import { prisma } from "@/lib/db";

export type Brand = {
  companyName: string;
  supportEmail: string;
  studioName: string;
  pinEnabled: boolean;
};

export const FALLBACK_BRAND: Brand = {
  companyName: "Pin Line",
  supportEmail: "hello@pinline.test",
  studioName: "Harbor Street board",
  pinEnabled: false,
};

export async function getSettings(): Promise<Brand> {
  const rows = await prisma.setting.findMany();
  const map = Object.fromEntries(rows.map((row) => [row.key, row.value]));
  return {
    companyName: map.companyName || FALLBACK_BRAND.companyName,
    supportEmail: map.supportEmail || FALLBACK_BRAND.supportEmail,
    studioName: map.studioName || FALLBACK_BRAND.studioName,
    pinEnabled: map.pinEnabled === "true",
  };
}

export async function publicBrand() {
  try {
    return await getSettings();
  } catch {
    return FALLBACK_BRAND;
  }
}
