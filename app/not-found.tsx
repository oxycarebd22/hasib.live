import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="container narrow" style={{ textAlign: "center", paddingTop: "4rem" }}>
        <p className="eyebrow">404</p>
        <h1>Page not found</h1>
        <p className="lead" style={{ margin: "0 auto 2rem" }}>
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="hero-actions" style={{ justifyContent: "center" }}>
          <Link href="/" className="btn btn-primary">
            Go home
          </Link>
          <Link href="/blog" className="btn btn-ghost">
            Browse blog
          </Link>
        </div>
      </div>
    </section>
  );
}
