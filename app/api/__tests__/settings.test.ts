import { describe, it, expect, vi } from "vitest";
import { GET } from "../settings/route";

vi.mock("@/lib/settings", () => ({
  getAllSettings: vi.fn().mockResolvedValue({
    siteTitle: "T",
    adminAllowedIPs: "1.2.3.4",
    contactEmail: "e@x.com",
    SESSION_SECRET: "secret",
    maintenanceMode: "false",
    faviconUrl: "f",
  }),
}));

describe("GET /api/settings", () => {
  it("returns only public allowlisted settings", async () => {
    const res = await GET();
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json).not.toHaveProperty("adminAllowedIPs");
    expect(json).not.toHaveProperty("SESSION_SECRET");
    expect(json).toHaveProperty("siteTitle");
    expect(json).toHaveProperty("contactEmail");
    const allowlist = new Set([
      "siteTitle", "siteTagline", "siteDescription", "contactEmail",
      "logoUrl", "faviconUrl", "ogImage", "twitterCard", "rssFeed",
      "maintenanceMode",
    ]);
    for (const key of Object.keys(json)) {
      expect(allowlist.has(key)).toBe(true);
    }
  });
});
