"use client";

import { useActionState, useState } from "react";
import { RichTextEditor } from "@/components/rich-text-editor";
import { ServerToast } from "@/components/server-toast";
import type { FormState } from "@/lib/form-state";

export type PostInitial = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string;
  published: boolean;
  status: string;
  publishAt: string;
  tags: string[];
};

export function PostForm({
  action,
  initial,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  initial: PostInitial | null;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, {});
  const [content, setContent] = useState(initial?.content ?? "");

  return (
    <form action={formAction} className="form">
      <ServerToast state={state} />
      {initial ? <input type="hidden" name="id" value={initial.id} /> : null}

      {state.error ? <div className="alert alert-error">{state.error}</div> : null}

      <div className="grid two">
        <div className="field">
          <label htmlFor="title">Title</label>
          <input
            id="title"
            name="title"
            required
            maxLength={140}
            defaultValue={initial?.title}
            className="input"
          />
        </div>

        <div className="field">
          <label htmlFor="slug">Slug</label>
          <input
            id="slug"
            name="slug"
            placeholder="auto-generated if left blank"
            defaultValue={initial?.slug}
            className="input"
          />
          <span className="hint">Lowercase letters, numbers, and hyphens.</span>
        </div>
      </div>

      <div className="field">
        <label htmlFor="excerpt">Excerpt</label>
        <input
          id="excerpt"
          name="excerpt"
          required
          minLength={10}
          maxLength={300}
          defaultValue={initial?.excerpt}
          className="input"
        />
      </div>

      <div className="field">
        <label htmlFor="coverImage">Cover image URL</label>
        <input
          id="coverImage"
          name="coverImage"
          defaultValue={initial?.coverImage ?? ""}
          placeholder="/uploads/image.jpg or https://..."
          className="input"
        />
        <span className="hint">Upload via the media library and paste the URL here.</span>
      </div>

      <div className="field">
        <label htmlFor="tags">Tags</label>
        <input
          id="tags"
          name="tags"
          defaultValue={initial?.tags.join(", ")}
          placeholder="security, tooling, pentest"
          className="input"
        />
        <span className="hint">Comma-separated.</span>
      </div>

      <div className="field">
        <label htmlFor="content">Content</label>
        <RichTextEditor
          value={content}
          onChange={setContent}
          placeholder="Write your post content here..."
        />
        <input type="hidden" name="content" value={content} />
      </div>

      <label className="check">
        <input type="checkbox" name="published" defaultChecked={initial?.published ?? true} />
        <span>Published</span>
      </label>

      <div className="grid two">
        <div className="field">
          <label htmlFor="status">Status</label>
          <select id="status" name="status" defaultValue={initial?.status ?? "published"} className="input">
            <option value="draft">Draft</option>
            <option value="scheduled">Scheduled</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="publishAt">Publish at</label>
          <input
            id="publishAt"
            name="publishAt"
            type="datetime-local"
            defaultValue={initial?.publishAt ?? ""}
            className="input"
          />
          <span className="hint">For scheduled posts only.</span>
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Saving…" : initial ? "Update post" : "Create post"}
        </button>
        <a href={initial ? `/admin/posts` : "/admin/posts/new"} className="btn btn-ghost">
          Cancel
        </a>
      </div>
    </form>
  );
}