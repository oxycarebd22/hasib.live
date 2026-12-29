"use client";

import { useActionState, useEffect, useState } from "react";
import { RichTextEditor } from "@/components/rich-text-editor";
import { ImageUploadZone } from "@/components/image-upload-zone";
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
  const [coverImage, setCoverImage] = useState(initial?.coverImage ?? "");
  const draftKey = `post-draft-${initial?.id ?? "new"}`;
  const [draftRestore, setDraftRestore] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(draftKey);
      if (saved && saved !== initial?.content) {
        setDraftRestore(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, [draftKey, initial?.content]);

  useEffect(() => {
    try {
      localStorage.setItem(draftKey, content);
    } catch {
      // ignore storage errors
    }
  }, [content, draftKey]);

  useEffect(() => {
    if (state.success) {
      try {
        localStorage.removeItem(draftKey)
      } catch {
        // ignore
      }
      setDraftRestore(null)
    }
  }, [state.success, draftKey])

  return (
    <form action={formAction} className="form">
      <ServerToast state={state} />
      {draftRestore && (
        <div className="alert alert-success flex items-center justify-between gap-2">
          <span>A draft was saved. Restore it?</span>
          <div className="flex gap-2">
            <button
              type="button"
              className="btn btn-ghost btn-small"
              onClick={() => {
                setContent(draftRestore)
                setDraftRestore(null)
              }}
            >
              Restore
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-small"
              onClick={() => {
                try {
                  localStorage.removeItem(draftKey)
                } catch {
                  // ignore
                }
                setDraftRestore(null)
              }}
            >
              Discard
            </button>
          </div>
        </div>
      )}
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
        <label>Cover image</label>
        <ImageUploadZone value={coverImage} onChange={setCoverImage} />
        <input type="hidden" name="coverImage" value={coverImage} />
        <span className="hint">Upload via drag &amp; drop or paste a URL in the media library.</span>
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

      <div className="form-actions sticky bottom-4 z-10 bg-background/80 backdrop-blur p-2 rounded-lg border border-border">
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