import { createPostAction } from "@/app/actions/posts";
import { PostForm } from "@/components/post-form";

export default function NewPostPage() {
  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>New post</h1>
          <p className="muted">Write in Markdown. Leave the slug blank to generate one from the title.</p>
        </div>
      </div>
      <div className="card form-card">
        <PostForm action={createPostAction} initial={null} />
      </div>
    </div>
  );
}