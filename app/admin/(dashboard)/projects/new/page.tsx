import { createProjectAction } from "@/app/actions/projects";
import { ProjectForm } from "@/components/project-form";

export default function NewProjectPage() {
  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>New project</h1>
          <p className="muted">Add portfolio work. Leave the slug blank to generate one from the title.</p>
        </div>
      </div>
      <div className="card form-card">
        <ProjectForm action={createProjectAction} initial={null} />
      </div>
    </div>
  );
}