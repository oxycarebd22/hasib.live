"use client"

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { Menu, X, Bell, ChevronLeft, ChevronRight } from "lucide-react";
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
  { href: "/admin/notifications", label: "Notifications" },
  { href: "/admin/security", label: "Security" },
  { href: "/admin/sessions", label: "Sessions" },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => setLogoUrl(data.logoUrl ?? null))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/notifications")
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setUnreadCount(data.unreadCount ?? 0);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="admin-shell relative">
      {/* Mobile backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-[40] bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile hamburger button */}
      <button
        onClick={() => setOpen(true)}
        className={cn(
          "fixed left-4 top-4 z-[60] flex items-center justify-center w-11 h-11 rounded-md border border-input bg-background text-foreground transition-colors hover:bg-muted lg:hidden",
        )}
        aria-label="Open navigation"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Sidebar */}
      <aside
        className={cn(
          "admin-sidebar z-[50] transition-all duration-300",
          "fixed inset-y-0 left-0 lg:static lg:inset-auto lg:h-auto",
          "border-r border-border",
          collapsed ? "lg:w-[72px]" : "lg:w-[240px]",
          open
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0",
          "w-[256px]",
        )}
      >
        {/* Sidebar header */}
        <div className="flex items-center justify-between gap-2 p-4 border-b border-border">
          <Link href="/admin" className="brand brand-small flex-1 min-w-0">
{logoUrl ? (
  <Image src={logoUrl} alt="Logo" className="brand-logo" width={34} height={34} />
) : (
              <span className="brand-mark">A</span>
            )}
            {!collapsed && (
              <span className="truncate">Admin</span>
            )}
          </Link>
          {/* Notification badge */}
          {unreadCount > 0 && (
            <Link
              href="/admin/notifications"
              className="relative flex items-center justify-center w-9 h-9 rounded-md hover:bg-muted transition-colors"
              aria-label={`${unreadCount} unread notifications`}
            >
              <Bell className="w-4 h-4" />
              <span className="absolute -top-0.5 -right-0.5 inline-flex items-center justify-center min-w-4 h-4 rounded-full bg-danger text-danger-foreground text-[9px] px-1">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            </Link>
          )}
          {/* Mobile close button */}
          <button
            onClick={() => setOpen(false)}
            className="lg:hidden flex items-center justify-center w-9 h-9 rounded-md text-foreground hover:bg-muted transition-colors"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav links */}
        <nav className="nav nav-vertical p-2 lg:p-4 overflow-y-auto flex-1" aria-label="Admin">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={cn(
                "block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors hover:bg-muted",
                collapsed && "lg:text-center lg:px-0"
              )}
              title={collapsed ? link.label : undefined}
            >
              {collapsed ? link.label.charAt(0) : link.label}
            </Link>
          ))}
        </nav>

        {/* Sidebar footer */}
        <div className="sidebar-foot p-4 border-t border-border">
          {!collapsed && (
            <Link href="/" className="text-sm block mb-3">
              ← Public site
            </Link>
          )}
          <ThemeToggle />
          <form action={logoutAction} className="mt-3">
            <button
              type="submit"
              className={cn(
                "btn btn-ghost w-full",
                collapsed && "lg:px-0"
              )}
            >
              {collapsed ? "⏻" : "Log out"}
            </button>
          </form>
        </div>

        {/* Desktop collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            "hidden lg:flex items-center justify-center absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full border border-border bg-background text-foreground hover:bg-muted transition-colors",
          )}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <ChevronRight className="w-3 h-3" />
          ) : (
            <ChevronLeft className="w-3 h-3" />
          )}
        </button>
      </aside>

      {/* Main content */}
      <div className="admin-content min-w-0">
        {children}
      </div>
    </div>
  );
}
