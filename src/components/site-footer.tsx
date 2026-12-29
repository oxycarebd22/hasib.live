import Link from "next/link";
import Image from "next/image";
import { getSetting } from "@/lib/settings";
import { NewsletterSignup } from "@/components/newsletter-signup";

export async function SiteFooter() {
  const [logoUrl] = await Promise.all([getSetting("logoUrl")]);

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
{logoUrl ? (
  <Image src={logoUrl} alt="Logo" className="footer-logo" width={120} height={32} />
) : (
            <strong>hasib.live</strong>
          )}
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
        <div className="flex flex-col gap-3">
          <NewsletterSignup />
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Hasib Islam. All rights reserved.</span>
        <span>Built with Next.js, Prisma, and PostgreSQL.</span>
      </div>
    </footer>
  );
}
