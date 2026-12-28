import { prisma } from "@/lib/prisma";
import { PostCard } from "@/components/post-card";
import { ProjectCard } from "@/components/project-card";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q?.trim();

  const [posts, projects] = await Promise.all([
    query
      ? prisma.post.findMany({
          where: {
            published: true,
            OR: [
              { title: { contains: query, mode: "insensitive" } },
              { excerpt: { contains: query, mode: "insensitive" } },
              { content: { contains: query, mode: "insensitive" } },
            ],
          },
          orderBy: { createdAt: "desc" },
        })
      : [],
    query
      ? prisma.project.findMany({
          where: {
            OR: [
              { title: { contains: query, mode: "insensitive" } },
              { summary: { contains: query, mode: "insensitive" } },
              { description: { contains: query, mode: "insensitive" } },
            ],
          },
          orderBy: { createdAt: "desc" },
        })
      : [],
  ]);

  return (
    <section className="section">
      <div className="container">
        <div className="page-header">
          <div>
            <p className="eyebrow">Search</p>
            <h1>{query ? `Results for "${query}"` : "Search"}</h1>
            <p className="lead">
              Search across research posts and projects.
            </p>
          </div>
        </div>

        <form className="search-form" action="/search" method="GET">
          <label htmlFor="q" className="field">
            <span className="field-label">Search</span>
            <input
              id="q"
              name="q"
              type="search"
              placeholder="Search posts and projects…"
              defaultValue={query || ""}
              className="input"
            />
          </label>
          <button type="submit" className="btn btn-primary">
            Search
          </button>
        </form>

        {query && posts.length === 0 && projects.length === 0 ? (
          <div className="card empty">
            <p>No results found for "{query}".</p>
          </div>
        ) : null}

        {posts.length > 0 && (
          <>
            <div className="section-header small">
              <div>
                <h2>Posts ({posts.length})</h2>
              </div>
            </div>
            <div className="grid three">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </>
        )}

        {projects.length > 0 && (
          <>
            <div className="section-header small">
              <div>
                <h2>Projects ({projects.length})</h2>
              </div>
            </div>
            <div className="grid two">
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
