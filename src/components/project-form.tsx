"use client";

import { useActionState } from "react";
import type { FormState } from "@/lib/form-state";

export type ProjectInitial = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  image: string;
  link: string;
  featured: boolean;
  tags: string[];
};

export function ProjectForm({
  action,
  initial,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  initial: ProjectInitial | null;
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
        </div>
      </div>

      <div className="field">
        <label htmlFor="summary">Summary</label>
        <input
          id="summary"
          name="summary"
          required
          minLength={10}
          maxLength={300}
          defaultValue={initial?.summary}
          className="input"
        />
      </div>

      <div className="field">
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          name="description"
          required
          rows={8}
          defaultValue={initial?.description}
          className="input textarea"
        />
      </div>

      <div className="grid two">
        <div className="field">
          <label htmlFor="image">Image URL</label>
          <input
            id="image"
            name="image"
            defaultValue={initial?.image ?? ""}
            placeholder="/resources/... or https://..."
            className="input"
          />
        </div>

        <div className="field">
          <label htmlFor="link">Project link</label>
          <input
            id="link"
            name="link"
            defaultValue={initial?.link ?? ""}
            placeholder="https://... (optional)"
            className="input"
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="tags">Tags</label>
        <input
          id="tags"
          name="tags"
          defaultValue={initial?.tags.join(", ")}
          placeholder="security, pentesting, tooling"
          className="input"
        />
      </div>

      <label className="check">
        <input type="checkbox" name="featured" defaultChecked={initial?.featured ?? false} />
        <span>Featured on home page</span>
      </label>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Saving…" : initial ? "Update project" : "Create project"}
        </button>
        <a href="/admin/projects" className="btn btn-ghost">
          Cancel
        </a>
      </div>
    </form>
  );
}