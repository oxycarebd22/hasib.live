import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { deleteProjectAction } from "@/app/actions/projects";
import { DeleteButton } from "@/components/delete-button";
import { requirePermission } from "@/lib/auth";

export const dynamic = "force-dynamic";

type SearchParams = {
  created?: string;
  updated?: string;
  deleted?: string;
  missing?: string;
};

export default async function AdminProjectsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requirePermission("projects:read");
  const { created, updated, deleted, missing } = await searchParams;
  const projects = await prisma.project.findMany({
    orderBy: { createdAt: "desc" },
    include: { owner: true },
  });

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Projects</h1>
          <p className="muted">Manage the portfolio work shown to visitors.</p>
        </div>
        <Link href="/admin/projects/new" className="btn btn-primary">
          New project
        </Link>
      </div>

      {created ? <div className="alert alert-success">Project created.</div> : null}
      {updated ? <div className="alert alert-success">Project updated.</div> : null}
      {deleted ? <div className="alert alert-success">Project deleted.</div> : null}
      {missing ? <div className="alert alert-error">The project could not be found.</div> : null}

      {projects.length === 0 ? (
        <div className="card empty">
          <p>No projects yet. Create the first one.</p>
        </div>
      ) : (
        <div className="card table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Flags</th>
                <th>Owner</th>
                <th>Updated</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project.id}>
                  <td>
                    <Link href={`/admin/projects/${project.id}/edit`}>{project.title}</Link>
                    <span className="table-sub">/{project.slug}</span>
                  </td>
                  <td>
                    <div className="meta-row">
                      {project.featured ? <span className="pill pill-success">Featured</span> : null}
                      {project.tags.slice(0, 3).map((tag) => (
                        <span key={tag} className="pill">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>{project.owner.email}</td>
                  <td>{project.updatedAt.toLocaleDateString()}</td>
                  <td className="table-actions">
                    <Link
                      className="btn btn-ghost btn-small"
                      href={`/admin/projects/${project.id}/edit`}
                    >
                      Edit
                    </Link>
                    <DeleteButton action={deleteProjectAction} id={project.id} label="Delete" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}