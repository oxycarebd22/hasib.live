import { prisma } from "@/lib/prisma"

type SettingKey =
  | "siteTitle"
  | "siteTagline"
  | "siteDescription"
  | "contactEmail"
  | "logoUrl"
  | "faviconUrl"
  | "ogImage"
  | "twitterCard"
  | "maintenanceMode"
  | "rssFeed"
  | "adminAllowedIPs";

export async function getSetting(key: SettingKey): Promise<string | null> {
  const row = await prisma.siteSetting.findUnique({ where: { key } });
  return row?.value ?? null;
}

export async function setSetting(key: SettingKey, value: string) {
  await prisma.siteSetting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
}

export async function getAllSettings() {
  const rows = await prisma.siteSetting.findMany();
  return Object.fromEntries(rows.map((row) => [row.key, row.value]));
}

export async function isMaintenanceMode() {
  const row = await prisma.siteSetting.findUnique({ where: { key: "maintenanceMode" } });
  return row?.value === "true";
}
