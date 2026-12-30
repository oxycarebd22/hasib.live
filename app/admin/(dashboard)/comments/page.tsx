import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { requirePermission } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function CommentsPage() {
  await requirePermission("messages:read");
  await requireAdmin();

  const comments = await prisma.comment.findMany({
    orderBy: { createdAt: "desc" },
    include: { post: { select: { title: true, slug: true } } },
    take: 100,
  });

  const pending = comments.filter((c) => !c.approved).length;

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Comments</h1>
          <p className="muted">
            {pending} pending moderation · {comments.length} total
          </p>
        </div>
      </div>

      {comments.length === 0 ? (
        <div className="card empty">
          <p>No comments yet.</p>
        </div>
      ) : (
        <div className="card table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Author</th>
                <th>Post</th>
                <th>Content</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {comments.map((c) => (
                <tr key={c.id}>
                  <td>
                    <strong>{c.author}</strong>
                    {c.email && <div className="muted small">{c.email}</div>}
                  </td>
                  <td>
                    <a href={`/blog/${c.post.slug}`}>{c.post.title}</a>
                  </td>
                  <td className="comment-content">{c.content}</td>
                  <td>
                    <span className={c.approved ? "pill pill-success" : "pill pill-warning"}>
                      {c.approved ? "Approved" : "Pending"}
                    </span>
                  </td>
                  <td>{c.createdAt.toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
