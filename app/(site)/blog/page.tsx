import { prisma } from "@/lib/prisma";
import { PostCard } from "@/components/post-card";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog — hasib.live",
  description:
    "Write-ups, findings, and technical notes on cybersecurity, penetration testing, and security tool development.",
  alternates: { canonical: "https://hasib.live/blog" },
  openGraph: {
    title: "Blog — hasib.live",
    description:
      "Write-ups, findings, and technical notes on cybersecurity, penetration testing, and security tool development.",
    type: "website",
    url: "https://hasib.live/blog",
  },
};

export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const posts = await prisma.post.findMany({
    where: { published: true, status: "published", OR: [{ publishAt: null }, { publishAt: { lte: new Date() } }] },
    orderBy: { createdAt: "desc" },
  });

  return (
    <section className="section">
      <div className="container">
        <div className="page-header">
          <div>
            <p className="eyebrow">Blog</p>
            <h1>Research and notes</h1>
            <p className="lead">
              Write-ups, findings, and technical notes. Published posts are ordered newest first.
            </p>
          </div>
        </div>

        {posts.length === 0 ? (
          <div className="empty">
            <p>No published posts yet.</p>
          </div>
        ) : (
          <div className="grid three">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}