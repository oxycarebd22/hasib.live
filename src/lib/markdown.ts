import { marked } from "marked";
import sanitizeHtml from "sanitize-html";

export const allowedTags = [
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "p",
  "br",
  "hr",
  "ul",
  "ol",
  "li",
  "pre",
  "code",
  "blockquote",
  "img",
  "a",
  "strong",
  "em",
  "b",
  "i",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
];

export const allowedAttributes: Record<string, string[]> = {
  a: ["href", "title", "target", "rel"],
  img: ["src", "alt", "title", "width", "height"],
  code: ["className"],
  pre: ["className"],
  table: ["className"],
  th: ["colspan", "rowspan"],
  td: ["colspan", "rowspan"],
};

export const allowedSchemes = ["http", "https", "mailto"];

export function sanitize(html: string): string {
  return sanitizeHtml(html, {
    allowedTags,
    allowedAttributes,
    allowedSchemes,
    allowedSchemesByTag: {},
  });
}

export async function markdownToHtml(markdown: string): Promise<string> {
  const parsed = marked.parse(markdown);
  const html = typeof parsed === "string" ? parsed : await parsed;
  return sanitize(html);
}
