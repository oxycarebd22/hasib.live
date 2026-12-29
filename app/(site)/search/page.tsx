import { prisma } from "@/lib/prisma";
import { PostCard } from "@/components/post-card";
import { ProjectCard } from "@/components/project-card";

export const dynamic = "force-dynamic";

function highlight(text: string, query: string): string {
  if (!query) return text;
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
  return text.replace(regex, "<mark>$1</mark>");
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tag?: string; category?: string; from?: string; to?: string }>;
}) {
  const { q, tag, category, from, to } = await searchParams;
  const query = q?.trim();
  const tagFilter = tag?.trim();
  const categoryFilter = category?.trim();
  const dateFrom = from?.trim();
  const dateTo = to?.trim();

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
  if (categoryFilter) {
    postWhere.category = { slug: categoryFilter };
  }
  if (dateFrom || dateTo) {
    postWhere.createdAt = {};
    if (dateFrom) postWhere.createdAt.gte = new Date(dateFrom);
    if (dateTo) postWhere.createdAt.lte = new Date(dateTo);
  }

  const [posts, projects, allTags, categories] = await Promise.all([
    Object.keys(postWhere).length > 1 || tagFilter || categoryFilter || dateFrom || dateTo
      ? prisma.post.findMany({
          where: postWhere,
          orderBy: { createdAt: "desc" },
          include: { category: true },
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
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { name: true, slug: true },
    }),
  ]);

  const tags = [...new Set(allTags.flatMap((p) => p.tags))].sort();

  // Suggestions when no results
  const suggestions: string[] = [];
  if (query && posts.length === 0 && projects.length === 0) {
    // Suggest removing filters
    if (tagFilter) suggestions.push("Try removing the tag filter");
    if (categoryFilter) suggestions.push("Try removing the category filter");
    if (dateFrom || dateTo) suggestions.push("Try broadening the date range");
    if (query.length > 3) {
      suggestions.push(`Try searching for "${query.slice(0, Math.max(3, query.length - 2))}"`);
    }
    suggestions.push("Check your spelling");
  }

  return (
    <section className="section">
      <div className="container">
        <div className="page-header">
          <div>
            <p className="eyebrow">Search</p>
            <h1>
              {query || tagFilter || categoryFilter || dateFrom || dateTo
                ? `Results${query ? ` for "${query}"` : ""}${tagFilter ? ` (tag: ${tagFilter})` : ""}${categoryFilter ? ` (category: ${categoryFilter})` : ""}`
                : "Search"}
            </h1>
            <p className="lead">Search across research posts and projects.</p>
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

          <label htmlFor="category" className="field">
            <span className="field-label">Category</span>
            <select id="category" name="category" defaultValue={categoryFilter || ""} className="input">
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <label htmlFor="from" className="field">
            <span className="field-label">From</span>
            <input
              id="from"
              name="from"
              type="date"
              defaultValue={dateFrom || ""}
              className="input"
            />
          </label>

          <label htmlFor="to" className="field">
            <span className="field-label">To</span>
            <input
              id="to"
              name="to"
              type="date"
              defaultValue={dateTo || ""}
              className="input"
            />
          </label>

          <button type="submit" className="btn btn-primary">
            Search
          </button>
        </form>

        {query || tagFilter || categoryFilter || dateFrom || dateTo ? (
          posts.length === 0 && projects.length === 0 ? (
            <div className="card empty">
              <p>
                No results found
                {query ? ` for "${query}"` : ""}
                {tagFilter ? ` with tag "${tagFilter}"` : ""}
                {categoryFilter ? ` in category "${categoryFilter}"` : ""}
                {dateFrom || dateTo ? " in the selected date range" : ""}.
              </p>
              {suggestions.length > 0 && (
                <div style={{ marginTop: "1rem", textAlign: "left" }}>
                  <p className="muted" style={{ marginBottom: "0.5rem" }}>
                    Suggestions:
                  </p>
                  <ul className="specialty-list">
                    {suggestions.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}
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
                <article key={post.id} className="card post-card">
                  {post.coverImage ? (
                    <div
                      className="post-cover"
                      style={{ backgroundImage: `url("${post.coverImage}")` }}
                    />
                  ) : (
                    <div className="post-cover post-cover-gradient" />
                  )}
                  <div className="post-card-body">
                    <div className="meta-row">
                      <time dateTime={post.createdAt.toISOString()}>
                        {post.createdAt.toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </time>
                      {post.tags.slice(0, 3).map((tag) => (
                        <span key={tag} className="pill">
                          {tag}
                        </span>
                      ))}
                      {post.category && (
                        <span className="pill pill-success">{post.category.name}</span>
                      )}
                    </div>
                    <h3>
                      <a
                        href={`/blog/${post.slug}`}
                        dangerouslySetInnerHTML={{
                          __html: query ? highlight(post.title, query) : post.title,
                        }}
                      />
                    </h3>
                    <p
                      dangerouslySetInnerHTML={{
                        __html: query ? highlight(post.excerpt, query) : post.excerpt,
                      }}
                    />
                    <a className="text-link" href={`/blog/${post.slug}`}>
                      Read post
                    </a>
                  </div>
                </article>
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
                <article key={project.id} className="card project-detail-card">
                  {project.image ? (
                    <div
                      className="project-image"
                      style={{ backgroundImage: `url("${project.image}")` }}
                    />
                  ) : (
                    <div className="project-image project-image-gradient" />
                  )}
                  <div className="post-card-body">
                    <div className="meta-row">
                      {project.featured ? (
                        <span className="pill pill-success">Featured</span>
                      ) : null}
                      {project.tags.slice(0, 3).map((tag) => (
                        <span key={tag} className="pill">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <h2
                      dangerouslySetInnerHTML={{
                        __html: query ? highlight(project.title, query) : project.title,
                      }}
                    />
                    <p className="muted"
                      dangerouslySetInnerHTML={{
                        __html: query ? highlight(project.summary, query) : project.summary,
                      }}
                    />
                    <a className="text-link" href={`/projects#${project.slug}`}>
                      View project
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
