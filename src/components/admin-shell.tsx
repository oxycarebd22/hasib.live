import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import { ThemeToggle } from "@/components/theme-toggle";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/posts", label: "Posts" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/messages", label: "Messages" },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link href="/admin" className="brand brand-small">
          <span className="brand-mark">A</span>
          <span>Admin</span>
        </Link>
        <nav className="nav nav-vertical" aria-label="Admin">
          {links.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-foot">
          <Link href="/">← Public site</Link>
          <ThemeToggle />
          <form action={logoutAction}>
            <button type="submit" className="btn btn-ghost btn-full">
              Log out
            </button>
          </form>
        </div>
      </aside>
      <div className="admin-content">{children}</div>
    </div>
  );
}