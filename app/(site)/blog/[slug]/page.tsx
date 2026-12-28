import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { markdownToHtml } from "@/lib/markdown";

export const dynamic = "force-dynamic";

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.post.findUnique({
    where: { slug },
    include: { author: true },
  });

  if (!post || !post.published) {
    notFound();
  }

  const html = await markdownToHtml(post.content);

  return (
    <article className="section">
      <div className="container narrow">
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
            <span>{post.author.email}</span>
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
          <div
            className="post-hero-image"
            style={{ backgroundImage: `url("${post.coverImage}")` }}
          />
        ) : null}

        <div className="post-content content" dangerouslySetInnerHTML={{ __html: html }} />

        <footer className="post-footer">
          <Link href="/contact" className="btn btn-primary">
            Ask a question
          </Link>
          <Link href="/blog" className="btn btn-ghost">
            Back to blog
          </Link>
        </footer>
      </div>
    </article>
  );
}