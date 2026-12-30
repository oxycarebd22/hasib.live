import { describe, it, expect } from "vitest";
import {
  rateLimit,
  defaultRateLimitAdapter,
  getTrustedClientIp,
} from "@/lib/rate-limit";

function request(headers: Record<string, string>): Request {
  return new Request("http://localhost/", { headers });
}

describe("rateLimit / defaultRateLimitAdapter", () => {
  it("allows requests below the limit", async () => {
    const result = await rateLimit("user:below", {
      limit: 5,
      windowSeconds: 60,
      adapter: defaultRateLimitAdapter,
    });
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBeGreaterThanOrEqual(0);
  });

  it("rejects requests at the limit", async () => {
    const key = "user:at-limit";
    for (let i = 0; i < 5; i++) {
      const result = await rateLimit(key, {
        limit: 5,
        windowSeconds: 60,
        adapter: defaultRateLimitAdapter,
      });
      expect(result.allowed).toBe(true);
    }
    const blocked = await rateLimit(key, {
      limit: 5,
      windowSeconds: 60,
      adapter: defaultRateLimitAdapter,
    });
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("tracks different keys independently", async () => {
    const common = { limit: 1, windowSeconds: 60, adapter: defaultRateLimitAdapter };

    const a1 = await rateLimit("key:a", common);
    const b1 = await rateLimit("key:b", common);
    expect(a1.allowed).toBe(true);
    expect(b1.allowed).toBe(true);

    const a2 = await rateLimit("key:a", common);
    const b2 = await rateLimit("key:b", common);
    expect(a2.allowed).toBe(false);
    expect(b2.allowed).toBe(false);
  });
});

describe("getTrustedClientIp", () => {
  it("prefers x-real-ip over x-forwarded-for", () => {
    const ip = getTrustedClientIp(
      request({ "x-real-ip": "1.2.3.4", "x-forwarded-for": "5.6.7.8" }),
    );
    expect(ip).toBe("1.2.3.4");
  });

  it("parses the first valid forwarded ip", () => {
    const ip = getTrustedClientIp(
      request({ "x-forwarded-for": "203.0.113.5, 10.0.0.1" }),
    );
    expect(ip).toBe("203.0.113.5");
  });

  it("returns unknown for a malformed x-forwarded-for", () => {
    const ip = getTrustedClientIp(request({ "x-forwarded-for": "not-an-ip" }));
    expect(ip).toBe("unknown");
  });

  it("falls back to forwarded-for when x-real-ip is invalid", () => {
    const ip = getTrustedClientIp(
      request({ "x-real-ip": "invalid", "x-forwarded-for": "9.9.9.9" }),
    );
    expect(ip).toBe("9.9.9.9");
  });

  it("returns unknown when no usable header is present", () => {
    const ip = getTrustedClientIp(request({}));
    expect(ip).toBe("unknown");
  });
});
