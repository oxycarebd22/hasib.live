import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <strong>hasib.live</strong>
          <p>
            Cybersecurity research, web application and network security assessment, and custom
            security tooling.
          </p>
        </div>
        <nav className="footer-nav" aria-label="Footer">
          <Link href="/about">About</Link>
          <Link href="/blog">Blog</Link>
          <Link href="/projects">Projects</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/admin">Admin</Link>
        </nav>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Hasib Islam. All rights reserved.</span>
        <span>Built with Next.js, Prisma, and PostgreSQL.</span>
      </div>
    </footer>
  );
}