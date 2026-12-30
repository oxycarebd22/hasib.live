import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PostCard } from "@/components/post-card";
import { ProjectCard } from "@/components/project-card";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "hasib.live — Cybersecurity Research & Engineering",
  description:
    "Cybersecurity research, web application and network penetration testing, vulnerability assessment, and custom security tool development.",
  alternates: { canonical: "https://hasib.live" },
  openGraph: {
    title: "hasib.live — Cybersecurity Research & Engineering",
    description:
      "Cybersecurity research, web application and network penetration testing, vulnerability assessment, and custom security tool development.",
    type: "website",
    url: "https://hasib.live",
    images: [{ url: "https://hasib.live/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "hasib.live — Cybersecurity Research & Engineering",
    description:
      "Cybersecurity research, web application and network penetration testing, vulnerability assessment, and custom security tool development.",
  },
};

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [posts, projects, publishedCount, totalProjects] = await Promise.all([
    prisma.post.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
    prisma.project.findMany({
      where: { featured: true },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
    prisma.post.count({ where: { published: true, status: "published", OR: [{ publishAt: null }, { publishAt: { lte: new Date() } }] } }),
    prisma.project.count(),
  ]);

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <p className="eyebrow">Cybersecurity researcher</p>
            <h1>
              Finding weaknesses, building tools, and explaining what matters.
            </h1>
            <p className="lead">
              I specialize in web application and network penetration testing, vulnerability
              assessment, and custom security tool development. This site publishes research,
              practical write-ups, and the projects behind the work.
            </p>
            <div className="hero-actions">
              <Link href="/contact" className="btn btn-primary">
                Start a conversation
              </Link>
              <Link href="/projects" className="btn btn-ghost">
                View projects
              </Link>
            </div>
          </div>
          <aside className="hero-panel">
            <div className="hero-stat">
              <span>{publishedCount}</span>
              <p>Published research posts</p>
            </div>
            <div className="hero-stat">
              <span>{totalProjects}</span>
              <p>Security projects tracked</p>
            </div>
            <div className="hero-stat">
              <span>2026</span>
              <p>Continuous research and tooling</p>
            </div>
            <div className="hero-note">
              <strong>Currently exploring</strong>
              <p>Adversarial testing patterns, automation, and secure engineering trade-offs.</p>
            </div>
          </aside>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <p className="eyebrow">Latest writing</p>
              <h2>Research and notes</h2>
            </div>
            <Link href="/blog" className="btn btn-ghost">
              All posts
            </Link>
          </div>
          <div className="grid three">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
          {posts.length === 0 ? (
            <div className="empty">
              <p>No published posts yet. Check back soon.</p>
            </div>
          ) : null}
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div>
              <p className="eyebrow">Selected work</p>
              <h2>Featured projects</h2>
            </div>
            <Link href="/projects" className="btn btn-ghost">
              All projects
            </Link>
          </div>
          <div className="grid three">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
          {projects.length === 0 ? (
            <div className="empty">
              <p>No featured projects yet.</p>
            </div>
          ) : null}
        </div>
      </section>

      <section className="section">
        <div className="container cta-panel">
          <div>
            <p className="eyebrow">Engagement</p>
            <h2>Have a target, question, or security need?</h2>
            <p>
              Share the context and I will respond with a practical approach, scope, and next
              steps.
            </p>
          </div>
          <Link href="/contact" className="btn btn-primary">
            Contact me
          </Link>
        </div>
      </section>
    </>
  );
}