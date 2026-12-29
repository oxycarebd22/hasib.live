"use server"

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { setSetting } from "@/lib/settings";
import { z } from "zod";
import type { FormState } from "@/lib/form-state";

const settingsSchema = z.object({
  siteTitle: z.string().min(1, "Site title is required.").max(120),
  siteTagline: z.string().max(160),
  siteDescription: z.string().max(500),
  contactEmail: z.string().email("Enter a valid email address.").default(""),
  logoUrl: z.string().url("Enter a valid image URL.").default(""),
  faviconUrl: z.string().url("Enter a valid image URL.").default(""),
  ogImage: z.string().url("Enter a valid image URL.").default(""),
  twitterCard: z.enum(["summary", "summary_large_image"]).default("summary_large_image"),
  maintenanceMode: z.preprocess((v) => v === "on", z.boolean().default(false)),
  rssFeed: z.preprocess((v) => v === "on", z.boolean().default(false)),
  adminAllowedIPs: z.string().max(500).default(""),
});

export async function updateSettingsAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();

  const raw = Object.fromEntries(formData.entries());

  const parsed = settingsSchema.safeParse({
    siteTitle: String(raw.siteTitle ?? ""),
    siteTagline: String(raw.siteTagline ?? ""),
    siteDescription: String(raw.siteDescription ?? ""),
    contactEmail: String(raw.contactEmail ?? ""),
    logoUrl: String(raw.logoUrl ?? ""),
    faviconUrl: String(raw.faviconUrl ?? ""),
    ogImage: String(raw.ogImage ?? ""),
    twitterCard: String(raw.twitterCard ?? "summary_large_image"),
    maintenanceMode: raw.maintenanceMode === "on",
    rssFeed: raw.rssFeed === "on",
    adminAllowedIPs: String(raw.adminAllowedIPs ?? ""),
  });

  if (!parsed.success) {
    return { error: "Please fix the highlighted fields." };
  }

  await Promise.all([
    setSetting("siteTitle", parsed.data.siteTitle),
    setSetting("siteTagline", parsed.data.siteTagline),
    setSetting("siteDescription", parsed.data.siteDescription),
    setSetting("contactEmail", parsed.data.contactEmail),
    setSetting("logoUrl", parsed.data.logoUrl),
    setSetting("faviconUrl", parsed.data.faviconUrl),
    setSetting("ogImage", parsed.data.ogImage),
    setSetting("twitterCard", parsed.data.twitterCard),
    setSetting("maintenanceMode", String(parsed.data.maintenanceMode)),
    setSetting("rssFeed", String(parsed.data.rssFeed)),
    setSetting("adminAllowedIPs", parsed.data.adminAllowedIPs),
  ]);

  revalidatePath("/");
  revalidatePath("/admin/settings");
  redirect("/admin/settings?saved=1");
}
