"use client";

import { useActionState } from "react";
import type { FormState } from "@/lib/form-state";

export type PostInitial = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string;
  published: boolean;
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

  return (
    <form action={formAction} className="form">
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
          placeholder="/resources/certificates/cissp.png or https://..."
          className="input"
        />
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
        <label htmlFor="content">Content (Markdown)</label>
        <textarea
          id="content"
          name="content"
          required
          rows={22}
          defaultValue={initial?.content}
          className="input textarea"
        />
      </div>

      <label className="check">
        <input type="checkbox" name="published" defaultChecked={initial?.published ?? true} />
        <span>Published</span>
      </label>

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