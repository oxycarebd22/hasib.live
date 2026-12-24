import Link from "next/link";
import type { Project } from "@prisma/client";

export function ProjectCard({
  project,
}: {
  project: Pick<Project, "slug" | "title" | "summary" | "tags" | "image" | "link">;
}) {
  return (
    <article className="card project-card">
      <div className={project.image ? "project-thumbnail" : "project-thumbnail project-thumbnail-gradient"} />
      <div className="post-card-body">
        <div className="meta-row">
          {project.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="pill">
              {tag}
            </span>
          ))}
        </div>
        <h3>{project.title}</h3>
        <p>{project.summary}</p>
        <div className="card-actions">
          <Link className="text-link" href={`/projects#${project.slug}`}>
            View project
          </Link>
          {project.link ? (
            <a className="text-link" href={project.link} target="_blank" rel="noreferrer">
              External
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}