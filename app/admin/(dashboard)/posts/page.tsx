import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { bulkDeletePostsAction, deletePostAction, togglePostAction } from "@/app/actions/posts";
import { DeleteButton } from "@/components/delete-button";

export const dynamic = "force-dynamic";

type SearchParams = {
  created?: string;
  updated?: string;
  deleted?: string;
  missing?: string;
};

export default async function AdminPostsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { created, updated, deleted, missing } = await searchParams;
  const posts = await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
    include: { author: true },
  });

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Posts</h1>
          <p className="muted">Create, edit, publish, and remove research content.</p>
        </div>
        <Link href="/admin/posts/new" className="btn btn-primary">
          New post
        </Link>
      </div>

      {created ? <div className="alert alert-success">Post created.</div> : null}
      {updated ? <div className="alert alert-success">Post updated.</div> : null}
      {deleted ? <div className="alert alert-success">Post deleted.</div> : null}
      {missing ? <div className="alert alert-error">The post could not be found.</div> : null}

      {posts.length === 0 ? (
        <div className="card empty">
          <p>No posts yet. Create the first one.</p>
        </div>
      ) : (
        <form action={bulkDeletePostsAction}>
          <div className="bulk-actions">
            <button type="submit" className="btn btn-danger btn-small">
              Delete selected
            </button>
          </div>
          <div className="card table-card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>
                    <input type="checkbox" aria-label="Select all" />
                  </th>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Author</th>
                  <th>Updated</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => (
                  <tr key={post.id}>
                    <td>
                      <input type="checkbox" name="ids" value={post.id} />
                    </td>
                    <td>
                    <Link href={`/admin/posts/${post.id}/edit`}>{post.title}</Link>
                    <span className="table-sub">/{post.slug}</span>
                  </td>
                  <td>
                    <span className={post.published ? "pill pill-success" : "pill"}>
                      {post.published ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td>{post.author.email}</td>
                  <td>{post.updatedAt.toLocaleDateString()}</td>
                  <td className="table-actions">
                    <Link className="btn btn-ghost btn-small" href={`/admin/posts/${post.id}/edit`}>
                      Edit
                    </Link>
                    <form action={togglePostAction}>
                      <input type="hidden" name="id" value={post.id} />
                      <button type="submit" className="btn btn-ghost btn-small">
                        {post.published ? "Unpublish" : "Publish"}
                      </button>
                    </form>
                    <DeleteButton action={deletePostAction} id={post.id} label="Delete" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </form>
      )}
    </div>
  );
}