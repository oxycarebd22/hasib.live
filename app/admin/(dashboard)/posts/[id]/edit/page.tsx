import { notFound } from "next/navigation";
import { updatePostAction } from "@/app/actions/posts";
import { PostForm } from "@/components/post-form";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await prisma.post.findUnique({ where: { id } });

  if (!post) {
    notFound();
  }

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Edit post</h1>
          <p className="muted">Changes are saved immediately and public pages are revalidated.</p>
        </div>
      </div>
      <div className="card form-card">
        <PostForm
          action={updatePostAction}
          initial={{
            id: post.id,
            slug: post.slug,
            title: post.title,
            excerpt: post.excerpt,
            content: post.content,
            coverImage: post.coverImage ?? "",
            published: post.published,
            status: post.status,
            publishAt: post.publishAt ? post.publishAt.toISOString().slice(0, 16) : "",
            tags: post.tags,
          }}
        />
      </div>
    </div>
  );
}