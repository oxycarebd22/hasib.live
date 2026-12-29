import Link from "next/link";
import Image from "next/image";
import { getSetting } from "@/lib/settings";
import { ThemeToggle } from "@/components/theme-toggle";
import { MobileNav } from "@/components/mobile-nav";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/blog", label: "Blog" },
  { href: "/projects", label: "Projects" },
  { href: "/contact", label: "Contact" },
];

export async function SiteHeader() {
  const [logoUrl, faviconUrl] = await Promise.all([
    getSetting("logoUrl"),
    getSetting("faviconUrl"),
  ]);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand">
import Image from "next/image";
// ... (keep existing imports)

// Replace the img tag:
{logoUrl ? (
  <Image src={logoUrl} alt="Logo" className="brand-logo" width={34} height={34} />
) : (
            <span className="brand-mark">HI</span>
          )}
          <span>
            hasib.live
            <small>Security research &amp; engineering</small>
          </span>
        </Link>
        <nav className="nav" aria-label="Primary">
          {links.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
        <ThemeToggle />
        <MobileNav />
        <Link href="/admin" className="btn btn-ghost nav-admin">
          Admin
        </Link>
      </div>
    </header>
  );
}
