import { NextResponse } from "next/server";
import { getAllSettings } from "@/lib/settings";

export const runtime = "nodejs";

const PUBLIC_SETTINGS_ALLOWLIST = [
  "siteTitle",
  "siteTagline",
  "siteDescription",
  "contactEmail",
  "logoUrl",
  "faviconUrl",
  "ogImage",
  "twitterCard",
  "rssFeed",
  "maintenanceMode",
] as const;

export async function GET() {
  try {
    const settings = await getAllSettings();
    const publicSettings = Object.fromEntries(
      PUBLIC_SETTINGS_ALLOWLIST.filter((key) => key in settings).map((key) => [key, settings[key]])
    );
    return NextResponse.json(publicSettings);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}
