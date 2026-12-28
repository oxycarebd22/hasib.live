"use client"

import Link from "next/link";
import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/analytics", label: "Analytics" },
  { href: "/admin/audit", label: "Audit Log" },
  { href: "/admin/settings", label: "Settings" },
  { href: "/admin/media", label: "Media" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/roles", label: "Roles" },
  { href: "/admin/profile", label: "Profile" },
  { href: "/admin/posts", label: "Posts" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/comments", label: "Comments" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/newsletter", label: "Newsletter" },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => setLogoUrl(data.logoUrl ?? null))
      .catch(() => {});
  }, []);

  return (
    <div className="admin-shell relative">
      <aside
        className={cn(
          "admin-sidebar z-[50] transition-transform duration-300",
          "fixed inset-0 lg:static lg:inset-auto lg:h-auto lg:w-auto",
          "w-[256px] lg:w-auto",
          open ? "translate-x-0 lg:translate-x-0" : "-translate-x-full lg:translate-x-0",
          "border-r border-border lg:border-r"
        )}
      >
        <div className="flex items-center justify-between p-4 border-b border-border">
          <Link href="/admin" className="brand brand-small">
            {logoUrl ? (
              <img src={logoUrl} alt="Logo" className="brand-logo" />
            ) : (
              <span className="brand-mark">A</span>
            )}
            <span>Admin</span>
          </Link>
          <button
            onClick={() => setOpen(false)}
            className="lg:hidden p-1 -mr-1 text-foreground"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <nav className="nav nav-vertical p-4" aria-label="Admin">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="block">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-foot mt-auto p-4 border-t border-border">
          <Link href="/" className="text-sm">
            ← Public site
          </Link>
          <ThemeToggle />
          <form action={logoutAction} className="mt-3">
            <button type="submit" className="btn btn-ghost btn-full">
              Log out
            </button>
          </form>
        </div>
      </aside>

      {open && (
        <div
          className="fixed inset-0 z-[40] bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      <button
        onClick={() => setOpen(true)}
        className="fixed left-4 top-4 z-[60] p-2 rounded-md border border-input bg-background text-foreground lg:hidden"
        aria-label="Open navigation"
      >
        <Menu className="w-5 h-5" />
      </button>

      <div className="admin-content">{children}</div>
    </div>
  );
}
