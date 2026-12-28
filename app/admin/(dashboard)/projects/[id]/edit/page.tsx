import { notFound } from "next/navigation";
import { updateProjectAction } from "@/app/actions/projects";
import { ProjectForm } from "@/components/project-form";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await prisma.project.findUnique({ where: { id } });

  if (!project) {
    notFound();
  }

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Edit project</h1>
          <p className="muted">Changes are saved immediately and public pages are revalidated.</p>
        </div>
      </div>
      <div className="card form-card">
        <ProjectForm
          action={updateProjectAction}
          initial={{
            id: project.id,
            slug: project.slug,
            title: project.title,
            summary: project.summary,
            description: project.description,
            image: project.image ?? "",
            link: project.link ?? "",
            featured: project.featured,
            tags: project.tags,
          }}
        />
      </div>
    </div>
  );
}