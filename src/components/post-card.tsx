import Link from "next/link";
import Image from "next/image";
import type { Post } from "@prisma/client";
import { ReadingTime } from "@/components/reading-time";

export function PostCard({
  post,
  featured = false,
}: {
  post: Pick<Post, "slug" | "title" | "excerpt" | "content" | "createdAt" | "tags" | "coverImage">;
  featured?: boolean;
}) {
  return (
    <article className={`card post-card${featured ? " post-card-featured" : ""}`}>
      <div className="post-cover" style={{ position: "relative", height: "170px" }}>
        {post.coverImage ? (
          <Image
            src={post.coverImage}
            alt={post.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            style={{ objectFit: "cover" }}
          />
        ) : (
          <div className="post-cover-gradient" style={{ width: "100%", height: "100%" }} />
        )}
      </div>
      <div className="post-card-body">
        <div className="meta-row">
          <time dateTime={post.createdAt.toISOString()}>
            {post.createdAt.toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </time>
          <ReadingTime content={post.content} className="reading-time" />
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
