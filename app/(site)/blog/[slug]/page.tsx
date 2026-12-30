import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { markdownToHtml } from "@/lib/markdown";
import { ReadingTime } from "@/components/reading-time";
import { TableOfContents } from "@/components/table-of-contents";
import { ShareButtons } from "@/components/share-buttons";
import { CodeBlockEnhancer } from "@/components/code-block-enhancer";

export const dynamic = "force-dynamic";

export async function metadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.post.findUnique({
    where: { slug },
    select: { title: true, excerpt: true, createdAt: true, tags: true, published: true, status: true, publishAt: true, author: { select: { email: true } } },
  });

  if (!post || !post.published || post.status !== "published" || (post.publishAt && post.publishAt > new Date())) {
    notFound();
  }

  const url = `https://hasib.live/blog/${slug}`;
  const authorName = post.author.email.split("@")[0];

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url,
      type: "article",
      publishedTime: post.createdAt.toISOString(),
      authors: [authorName],
      tags: post.tags,
      images: [{ url: "https://hasib.live/og-image.png", width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      creator: authorName,
    },
  };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.post.findUnique({
    where: { slug },
    include: { author: true },
  });

  if (!post || !post.published || post.status !== "published" || (post.publishAt && post.publishAt > new Date())) {
    notFound();
  }

  const html = await markdownToHtml(post.content);
  const url = `https://hasib.live/blog/${slug}`;
  const authorName = post.author.email.split("@")[0];

  // Find related posts by shared tags
  const relatedPosts = await prisma.post.findMany({
    where: {
      published: true,
      status: "published",
      OR: [{ publishAt: null }, { publishAt: { lte: new Date() } }],
      id: { not: post.id },
      tags: { hasSome: post.tags },
    },
    orderBy: { createdAt: "desc" },
    take: 3,
    select: { slug: true, title: true, excerpt: true, createdAt: true, tags: true },
  });

  const [prevPost, nextPost] = await Promise.all([
    prisma.post.findFirst({
      where: { published: true, status: "published", OR: [{ publishAt: null }, { publishAt: { lte: new Date() } }], createdAt: { lt: post.createdAt } },
      orderBy: { createdAt: "desc" },
      select: { slug: true, title: true },
    }),
    prisma.post.findFirst({
      where: { published: true, status: "published", OR: [{ publishAt: null }, { publishAt: { lte: new Date() } }], createdAt: { gt: post.createdAt } },
      orderBy: { createdAt: "asc" },
      select: { slug: true, title: true },
    }),
  ]);

  return (
    <article className="section">
      <div className="container" style={{ display: "grid", gridTemplateColumns: "1fr 260px", gap: "2rem", alignItems: "start" }}>
        <div style={{ minWidth: 0 }}>
          <Link href="/blog" className="back-link">
            ← All posts
          </Link>

          <header className="post-header">
            <div className="meta-row">
              <time dateTime={post.createdAt.toISOString()}>
                {post.createdAt.toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </time>
              <span>·</span>
              <ReadingTime content={post.content} />
              <span>·</span>
              <Link href={`/author/${post.author.email.split("@")[0]}`}>{post.author.email.split("@")[0]}</Link>
            </div>
            <h1>{post.title}</h1>
            <p className="lead">{post.excerpt}</p>
            <div className="meta-row">
              {post.tags.map((tag) => (
                <span key={tag} className="pill">
                  {tag}
                </span>
              ))}
            </div>
          </header>

          {post.coverImage ? (
            <div className="post-hero-image" style={{ position: "relative", height: "340px" }}>
              <Image
                src={post.coverImage}
                alt={post.title}
                fill
                sizes="(max-width: 768px) 100vw, 840px"
                style={{ objectFit: "cover", borderRadius: "var(--radius)" }}
              />
            </div>
          ) : null}

          <div className="post-content content" dangerouslySetInnerHTML={{ __html: html }} />
        <CodeBlockEnhancer />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Article",
              "@id": url,
              url,
              headline: post.title,
              description: post.excerpt,
              datePublished: post.createdAt.toISOString(),
              dateModified: post.createdAt.toISOString(),
              author: {
                "@type": "Person",
                name: authorName,
              },
              publisher: {
                "@type": "Organization",
                name: "hasib.live",
                url: "https://hasib.live",
              },
              keywords: post.tags.join(", "),
              inLanguage: "en-US",
            }),
          }}
        />

          {relatedPosts.length > 0 && (
            <section style={{ marginTop: "3rem" }}>
              <div className="section-header small">
                <div>
                  <h2>Related posts</h2>
                </div>
              </div>
              <div className="grid three">
                {relatedPosts.map((rp) => (
                  <article key={rp.slug} className="card post-card">
                    <div className="post-card-body">
                      <div className="meta-row">
                        <time dateTime={rp.createdAt.toISOString()}>
                          {rp.createdAt.toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </time>
                        {rp.tags.slice(0, 2).map((tag) => (
                          <span key={tag} className="pill">
                            {tag}
                          </span>
                        ))}
                      </div>
                      <h3>
                        <Link href={`/blog/${rp.slug}`}>{rp.title}</Link>
                      </h3>
                      <p>{rp.excerpt}</p>
                      <Link className="text-link" href={`/blog/${rp.slug}`}>
                        Read post
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          <div className="post-nav">
            {prevPost ? (
              <Link href={`/blog/${prevPost.slug}`} className="post-nav-link">
                ← {prevPost.title}
              </Link>
            ) : (
              <span />
            )}
            {nextPost ? (
              <Link href={`/blog/${nextPost.slug}`} className="post-nav-link">
                {nextPost.title} →
              </Link>
            ) : (
              <span />
            )}
          </div>

          <footer className="post-footer">
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem", alignItems: "center" }}>
            <ShareButtons url={`${"https://hasib.live"}/blog/${post.slug}`} title={post.title} />
            <div style={{ flexDirection: "row", gap: "0.75rem" }}>
              <Link href="/contact" className="btn btn-primary">
                Ask a question
              </Link>
              <Link href="/blog" className="btn btn-ghost">
                Back to blog
              </Link>
            </div>
          </div>
        </footer>
        </div>
        <aside className="hidden lg:block">
          <TableOfContents />
        </aside>
      </div>
    </article>
  );
}