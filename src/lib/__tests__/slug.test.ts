import { describe, it, expect } from "vitest";
import { slugify } from "@/lib/slug";

describe("slugify", () => {
  it("converts a title to a lowercase slug with hyphens", () => {
    expect(slugify("Hello World!")).toBe("hello-world");
  });

  it("removes diacritics", () => {
    expect(slugify("Café au lait")).toBe("cafe-au-lait");
  });

  it("strips leading and trailing hyphens", () => {
    expect(slugify("---leading---")).toBe("leading");
    expect(slugify("trailing---")).toBe("trailing");
  });

  it("collapses multiple separators into one hyphen", () => {
    expect(slugify("foo   bar___baz")).toBe("foo-bar-baz");
  });

  it("truncates to 120 characters", () => {
    const long = "a".repeat(200);
    expect(slugify(long).length).toBeLessThanOrEqual(120);
  });

  it("returns empty string for empty input", () => {
    expect(slugify("")).toBe("");
  });
});
