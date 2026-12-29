import { describe, it, expect } from "vitest";
import { postInputSchema, projectInputSchema, loginSchema } from "@/lib/validation";

describe("postInputSchema", () => {
  it("accepts a valid post", () => {
    const result = postInputSchema.safeParse({
      title: "My Post",
      slug: "my-post",
      excerpt: "A short excerpt.",
      content: "# Hello\n\nSome content.",
      tags: ["security", "web"],
    });
    expect(result.success).toBe(true);
  });

  it("rejects a slug with uppercase letters", () => {
    const result = postInputSchema.safeParse({
      title: "My Post",
      slug: "My-Post",
      excerpt: "A short excerpt.",
      content: "# Hello\n\nSome content.",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path.includes("slug"))).toBe(true);
    }
  });

  it("rejects a short excerpt", () => {
    const result = postInputSchema.safeParse({
      title: "My Post",
      slug: "my-post",
      excerpt: "x",
      content: "# Hello\n\nSome content.",
    });
    expect(result.success).toBe(false);
  });

  it("generates default tags and status", () => {
    const result = postInputSchema.safeParse({
      title: "My Post",
      slug: "my-post",
      excerpt: "A short excerpt.",
      content: "# Hello\n\nSome content.",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.tags).toEqual([]);
      expect(result.data.status).toBe("published");
    }
  });
});

describe("projectInputSchema", () => {
  it("accepts a valid project", () => {
    const result = projectInputSchema.safeParse({
      title: "Pentest Project",
      slug: "pentest-project",
      summary: "A security assessment.",
      description: "Full description here.",
      tags: ["web", "pentest"],
    });
    expect(result.success).toBe(true);
  });

  it("rejects a short summary", () => {
    const result = projectInputSchema.safeParse({
      title: "Pentest Project",
      slug: "pentest-project",
      summary: "x",
      description: "Full description here.",
    });
    expect(result.success).toBe(false);
  });
});

describe("loginSchema", () => {
  it("accepts valid credentials", () => {
    const result = loginSchema.safeParse({
      email: "admin@hasib.live",
      password: "secure-pass123",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a short password", () => {
    const result = loginSchema.safeParse({
      email: "admin@hasib.live",
      password: "short",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid email", () => {
    const result = loginSchema.safeParse({
      email: "not-an-email",
      password: "secure-pass123",
    });
    expect(result.success).toBe(false);
  });
});
