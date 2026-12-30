import { prisma } from "@/lib/prisma";
import { Metadata } from "next";

export const dynamic = "force-dynamic";

const cdata = (str: string) => str.replaceAll("]]>", "]]]]><![CDATA[>");

export async function GET() {
  const posts = await prisma.post.findMany({
    where: { published: true, status: "published", OR: [{ publishAt: null }, { publishAt: { lte: new Date() } }] },
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { author: true },
  });

  const baseUrl = "https://hasib.live";
  const feedDate = new Date().toUTCString();

  const items = posts
    .map((post) => {
      const pubDate = post.createdAt.toUTCString();
      return `
    <item>
      <title><![CDATA[${cdata(post.title)}]]></title>
      <link>${baseUrl}/blog/${post.slug}</link>
      <guid isPermaLink="false">${baseUrl}/blog/${post.slug}</guid>
      <pubDate>${pubDate}</pubDate>
      <dc:creator><![CDATA[${cdata(post.author.email)}]]></dc:creator>
      <description><![CDATA[${cdata(post.excerpt)}]]></description>
      <content:encoded><![CDATA[${cdata(post.content)}]]></content:encoded>
    </item>
    `;
    })
    .join("");

  const rss = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>hasib.live</title>
    <link>${baseUrl}</link>
    <description>Cybersecurity research, web application and network penetration testing, vulnerability assessment, and custom security tooling.</description>
    <lastBuildDate>${feedDate}</lastBuildDate>
    <language>en</language>
    ${items}
  </channel>
</rss>`;

  return new Response(rss, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
}
