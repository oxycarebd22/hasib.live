import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { AdminFlowDiagram } from "@/components/admin-flow-diagram";
import { AdminTrafficChart } from "@/components/admin-traffic-chart";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [postCount, draftCount, projectCount, messageCount, recentPosts, recentMessages] =
    await Promise.all([
      prisma.post.count(),
      prisma.post.count({ where: { published: false } }),
      prisma.project.count(),
      prisma.contactMessage.count(),
      prisma.post.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
      prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 3 }),
    ]);

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1>Overview</h1>
          <p className="muted">Monitor content, messages, and site traffic across the site.</p>
        </div>
        <div className="header-actions">
          <Link href="/admin/posts/new" className="btn btn-primary">
            New post
          </Link>
          <Link href="/admin/projects/new" className="btn btn-ghost">
            New project
          </Link>
        </div>
      </div>

      <div className="grid four">
        <div className="card stat-card">
          <span>{postCount}</span>
          <p>Total posts</p>
        </div>
        <div className="card stat-card">
          <span>{draftCount}</span>
          <p>Drafts</p>
        </div>
        <div className="card stat-card">
          <span>{projectCount}</span>
          <p>Projects</p>
        </div>
        <div className="card stat-card">
          <span>{messageCount}</span>
          <p>Contact messages</p>
        </div>
      </div>

      <AdminFlowDiagram />

      <AdminTrafficChart />

      <div className="grid two admin-lists">
        <section className="card">
          <div className="section-header small">
            <div>
              <h2>Recent posts</h2>
            </div>
            <Link href="/admin/posts" className="text-link">
              Manage
            </Link>
          </div>
          {recentPosts.length === 0 ? (
            <p className="muted">No posts yet.</p>
          ) : (
            <ul className="plain-list">
              {recentPosts.map((post) => (
                <li key={post.id}>
                  <Link href={`/admin/posts/${post.id}/edit`}>{post.title}</Link>
                  <span>
                    {post.published ? "Published" : "Draft"} ·{" "}
                    {post.createdAt.toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <div className="section-header small">
            <div>
              <h2>Recent messages</h2>
            </div>
            <Link href="/admin/messages" className="text-link">
              Manage
            </Link>
          </div>
          {recentMessages.length === 0 ? (
            <p className="muted">No contact messages yet.</p>
          ) : (
            <ul className="plain-list">
              {recentMessages.map((message) => (
                <li key={message.id}>
                  <Link href="/admin/messages">
                    {message.name} · {message.email}
                  </Link>
                  <span>{message.createdAt.toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
