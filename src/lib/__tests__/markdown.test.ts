import { describe, it, expect } from "vitest";
import { markdownToHtml, sanitize } from "@/lib/markdown";

describe("markdownToHtml", () => {
  it("neutralizes script tags", async () => {
    const html = await markdownToHtml("<script>alert(1)</script>");
    expect(html).not.toContain("<script");
    expect(html).not.toContain("alert(1)");
  });

  it("removes event handler attributes", async () => {
    const html = await markdownToHtml('<img src="x" onerror="alert(1)">');
    expect(html).not.toContain("onerror");
    expect(html).not.toContain("alert(1)");
  });

  it("strips javascript: URLs", async () => {
    const md = await markdownToHtml('[x](javascript:alert(1))');
    expect(md).not.toContain("javascript:");
    const html = await markdownToHtml('<a href="javascript:alert(1)">x</a>');
    expect(html).not.toContain("javascript:");
  });

  it("neutralizes malformed nested script tags", async () => {
    const html = await markdownToHtml("<scr<script>ipt></script>");
    expect(html).not.toContain("<script");
  });

  it("removes script but keeps nested safe tags", async () => {
    const html = await markdownToHtml("<div><script>x</script><p>hi</p></div>");
    expect(html).not.toContain("<script");
    expect(html).toContain("<p");
    expect(html).toContain("hi");
    expect(html).toContain("</p>");
  });

  it("renders safe formatting", async () => {
    const bold = await markdownToHtml("**bold**");
    expect(bold).toContain("<strong>");
    const head = await markdownToHtml("# heading");
    expect(head).toContain("<h1");
    const code = await markdownToHtml("```\nconst x = 1\n```");
    expect(code).toContain("<pre");
    expect(code).toContain("<code");
  });

  it("keeps safe link href with rel and target", async () => {
    const html = await markdownToHtml(
      '<a href="https://example.com" rel="nofollow" target="_blank">x</a>',
    );
    expect(html).toContain('href="https://example.com"');
    expect(html).toContain("rel=");
    expect(html).toContain("target=");
  });

  it("keeps safe image", async () => {
    const html = await markdownToHtml(
      '<img src="https://example.com/a.png" alt="a">',
    );
    expect(html).toContain('src="https://example.com/a.png"');
    expect(html).toContain('alt="a"');
  });

  it("sanitizes markdown with raw HTML injection", async () => {
    const html = await markdownToHtml("text <script>bad</script> more");
    expect(html).not.toContain("<script");
    expect(html).toContain("text");
    expect(html).toContain("more");
  });
});

describe("sanitize", () => {
  it("removes script tags from raw HTML", () => {
    expect(sanitize("<script>alert(1)</script>")).not.toContain("<script");
  });

  it("removes event handler attributes from raw HTML", () => {
    expect(sanitize('<img src="x" onerror="alert(1)">')).not.toContain(
      "onerror",
    );
  });
});
