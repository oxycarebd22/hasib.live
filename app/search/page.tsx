import { prisma } from "@/lib/prisma";
import { PostCard } from "@/components/post-card";
import { ProjectCard } from "@/components/project-card";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tag?: string }>;
}) {
  const { q, tag } = await searchParams;
  const query = q?.trim();
  const tagFilter = tag?.trim();

  const postWhere: any = { published: true };
  if (query) {
    postWhere.OR = [
      { title: { contains: query, mode: "insensitive" } },
      { excerpt: { contains: query, mode: "insensitive" } },
      { content: { contains: query, mode: "insensitive" } },
    ];
  }
  if (tagFilter) {
    postWhere.tags = { has: tagFilter };
  }

  const [posts, projects, allTags] = await Promise.all([
    Object.keys(postWhere).length > 1 || tagFilter
      ? prisma.post.findMany({
          where: postWhere,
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
    prisma.post.findMany({
      where: { published: true },
      select: { tags: true },
    }),
  ]);

  const tags = [...new Set(allTags.flatMap((p) => p.tags))].sort();

  return (
    <section className="section">
      <div className="container">
        <div className="page-header">
          <div>
            <p className="eyebrow">Search</p>
            <h1>
            {query || tagFilter
              ? `Results${query ? ` for "${query}"` : ""}${tagFilter ? ` (tag: ${tagFilter})` : ""}`
              : "Search"}
          </h1>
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
          <label htmlFor="tag" className="field">
            <span className="field-label">Tag</span>
            <select id="tag" name="tag" defaultValue={tagFilter || ""} className="input">
              <option value="">All tags</option>
              {tags.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="btn btn-primary">
            Search
          </button>
        </form>

        {query || tagFilter ? (
          posts.length === 0 && projects.length === 0 ? (
            <div className="card empty">
              <p>No results found{query ? ` for "${query}"` : ""}{tagFilter ? ` with tag "${tagFilter}"` : ""}.</p>
            </div>
          ) : null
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
