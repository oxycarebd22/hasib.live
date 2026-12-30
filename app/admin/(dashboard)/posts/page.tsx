import Link from "next/link"
import { requirePermission } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { deletePostAction, togglePostAction } from "@/app/actions/posts"
import { DataTable } from "@/components/ui/data-table"
import { DeleteButton } from "@/components/delete-button"

export const dynamic = "force-dynamic"

type SearchParams = {
  created?: string
  updated?: string
  deleted?: string
  missing?: string
}

interface PostRow {
  id: string
  title: string
  slug: string
  published: boolean
  author: { email: string }
  updatedAt: Date
}

export default async function AdminPostsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  await requirePermission("posts:read")
  const { created, updated, deleted, missing } = await searchParams
  const posts = await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
    include: { author: true },
  })

  const columns = [
    { key: "title", label: "Title", sortable: true },
    {
      key: "published",
      label: "Status",
      sortable: true,
      render: (value: unknown) => (
        <span className={`pill ${(value as boolean) ? "pill-success" : ""}`}>
          {(value as boolean) ? "Published" : "Draft"}
        </span>
      ),
    },
    { key: "author", label: "Author", render: (v: unknown) => (v as { email: string }).email },
    {
      key: "updatedAt",
      label: "Updated",
      render: (v: unknown) => new Date(v as string).toLocaleDateString(),
    },
    {
      key: "actions",
      label: "Actions",
      render: (_value: unknown, row: unknown) => {
        const post = row as unknown as PostRow
        return (
          <div className="table-actions">
            <Link
              href={`/admin/posts/${post.id}/edit`}
              className="btn btn-ghost btn-small"
            >
              Edit
            </Link>
            <form action={togglePostAction}>
              <input type="hidden" name="id" value={post.id} />
              <button type="submit" className="btn btn-ghost btn-small">
                {post.published ? "Unpublish" : "Publish"}
              </button>
            </form>
            <DeleteButton action={deletePostAction} id={post.id} label="Delete" />
          </div>
        )
      },
    },
  ]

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

      {created ? <div className="alert alert-success mb-4">Post created.</div> : null}
      {updated ? <div className="alert alert-success mb-4">Post updated.</div> : null}
      {deleted ? <div className="alert alert-success mb-4">Post deleted.</div> : null}
      {missing ? <div className="alert alert-error mb-4">The post could not be found.</div> : null}

      <div className="card table-card">
        <DataTable
          columns={columns}
          data={posts as unknown as PostRow[]}
          getRowId={(row) => row.id}
          emptyMessage="No posts yet. Create the first one."
        />
      </div>
    </div>
  )
}
