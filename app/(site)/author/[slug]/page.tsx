import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AuthorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const admin = await prisma.admin.findFirst({
    where: { email: { startsWith: `${slug}@` } },
    select: { id: true, email: true, role: { select: { name: true } } },
  });

  if (!admin) {
    notFound();
  }

  const posts = await prisma.post.findMany({
    where: { authorId: admin.id, published: true },
    orderBy: { createdAt: "desc" },
    select: { slug: true, title: true, excerpt: true, createdAt: true, tags: true },
  });

  return (
    <div className="section">
      <div className="container narrow">
        <Link href="/blog" className="back-link">
          ← All posts
        </Link>

        <header className="post-header">
          <h1>{admin.email.split("@")[0]}</h1>
          <p className="muted">
            {posts.length} published post{posts.length !== 1 ? "s" : ""}
          </p>
        </header>

        {posts.length === 0 ? (
          <p className="muted">No published posts yet.</p>
        ) : (
          <div className="post-list">
            {posts.map((post) => (
              <article key={post.slug} className="post-card">
                <h2>
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>
                <p className="muted">{post.excerpt}</p>
                <div className="meta-row">
                  <time dateTime={post.createdAt.toISOString()}>
                    {post.createdAt.toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </time>
                  <div className="meta-row">
                    {post.tags.map((tag) => (
                      <span key={tag} className="pill">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
