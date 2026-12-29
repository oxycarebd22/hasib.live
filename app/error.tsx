"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="section">
      <div className="container narrow" style={{ textAlign: "center", paddingTop: "4rem" }}>
        <p className="eyebrow">Error</p>
        <h1>Something went wrong</h1>
        <p className="lead" style={{ margin: "0 auto 2rem" }}>
          An unexpected error occurred. Please try again.
        </p>
        <div className="hero-actions" style={{ justifyContent: "center" }}>
          <button onClick={reset} className="btn btn-primary">
            Try again
          </button>
          <Link href="/" className="btn btn-ghost">
            Go home
          </Link>
        </div>
      </div>
    </section>
  );
}
