import { prisma } from "@/lib/prisma";
import Image from "next/image";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const projects = await prisma.project.findMany({
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });

  return (
    <section className="section">
      <div className="container">
        <div className="page-header">
          <div>
            <p className="eyebrow">Projects</p>
            <h1>Applied security work</h1>
            <p className="lead">
              A selection of engagements, assessments, and tooling efforts. Each entry summarizes
              the problem, the approach, and the outcome.
            </p>
          </div>
        </div>

        {projects.length === 0 ? (
          <div className="empty">
            <p>No projects yet.</p>
          </div>
        ) : (
          <div className="grid two">
            {projects.map((project) => (
              <article key={project.id} className="card project-detail-card" id={project.slug}>
                {project.image ? (
                  <div className="project-image" style={{ position: "relative", height: "220px" }}>
                    <Image
                      src={project.image}
                      alt={project.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      style={{ objectFit: "cover" }}
                    />
                  </div>
                ) : (
                  <div className="project-image project-image-gradient" />
                )}
                <div className="post-card-body">
                  <div className="meta-row">
                    {project.featured ? <span className="pill">Featured</span> : null}
                    {project.tags.map((tag) => (
                      <span key={tag} className="pill">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <h2>{project.title}</h2>
                  <p className="muted">{project.summary}</p>
                  <p>{project.description}</p>
                  <div className="card-actions">
                    {project.link ? (
                      <a
                        className="text-link"
                        href={project.link}
                        target="_blank"
                        rel="noreferrer"
                      >
                        External link
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}