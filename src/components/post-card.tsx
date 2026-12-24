import Link from "next/link";
import type { Post } from "@prisma/client";

export function PostCard({
  post,
  featured = false,
}: {
  post: Pick<Post, "slug" | "title" | "excerpt" | "createdAt" | "tags" | "coverImage">;
  featured?: boolean;
}) {
  return (
    <article className={`card post-card${featured ? " post-card-featured" : ""}`}>
      {post.coverImage ? (
        <div className="post-cover" style={{ backgroundImage: `url("${post.coverImage}")` }} />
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
        </div>
        <h3>
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </h3>
        <p>{post.excerpt}</p>
        <Link className="text-link" href={`/blog/${post.slug}`}>
          Read post
        </Link>
      </div>
    </article>
  );
}