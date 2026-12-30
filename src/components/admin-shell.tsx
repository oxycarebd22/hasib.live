"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import {
  Activity,
  BarChart3,
  Bell,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileText,
  Folder,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  Shield,
  SlidersHorizontal,
  Search,
  Users,
  User,
  X,
} from "lucide-react"
import { logoutAction } from "@/app/actions/auth"
import { ThemeToggle } from "@/components/theme-toggle"
import { cn } from "@/lib/utils"

interface NavItem {
  href: string
  label: string
  icon: React.ElementType
}

const GROUPS: { name: string; items: NavItem[] }[] = [
  {
    name: "Content",
    items: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
      { href: "/admin/posts", label: "Posts", icon: FileText },
      { href: "/admin/projects", label: "Projects", icon: Folder },
      { href: "/admin/media", label: "Media", icon: ImageIcon },
      { href: "/admin/newsletter", label: "Newsletter", icon: Mail },
    ],
  },
  {
    name: "Engagement",
    items: [
      { href: "/admin/comments", label: "Comments", icon: MessageCircle },
      { href: "/admin/messages", label: "Messages", icon: Inbox },
      { href: "/admin/notifications", label: "Notifications", icon: Bell },
    ],
  },
  {
    name: "System",
    items: [
      { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
      { href: "/admin/audit", label: "Audit Log", icon: ClipboardList },
      { href: "/admin/categories", label: "Categories", icon: Shield },
      { href: "/admin/roles", label: "Roles", icon: Users },
      { href: "/admin/settings", label: "Settings", icon: SlidersHorizontal },
    ],
  },
  {
    name: "Security",
    items: [
      { href: "/admin/users", label: "Users", icon: Users },
      { href: "/admin/security", label: "Security", icon: Lock },
      { href: "/admin/sessions", label: "Sessions", icon: Activity },
      { href: "/admin/profile", label: "Profile", icon: User },
    ],
  },
]

const BREADCRUMB_LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  posts: "Posts",
  projects: "Projects",
  media: "Media",
  newsletter: "Newsletter",
  comments: "Comments",
  messages: "Messages",
  notifications: "Notifications",
  analytics: "Analytics",
  audit: "Audit Log",
  categories: "Categories",
  roles: "Roles",
  settings: "Settings",
  users: "Users",
  security: "Security",
  sessions: "Sessions",
  profile: "Profile",
  new: "New",
  edit: "Edit",
}

function NavLink({ item, isCollapsed }: { item: NavItem; isCollapsed: boolean }) {
  const pathname = usePathname()
  const active =
    pathname === item.href ||
    (item.href !== "/admin" && pathname.startsWith(`${item.href}/`))
  const Icon = item.icon

  return (
    <Link
      href={item.href}
      className={cn(
        "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
        active
          ? "bg-accent text-accent-foreground shadow-sm"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
        isCollapsed ? "justify-center px-2" : "justify-start"
      )}
      title={isCollapsed ? item.label : undefined}
      aria-current={active ? "page" : undefined}
    >
      <Icon
        className={cn(
          "w-5 h-5 shrink-0",
          active ? "text-accent-foreground" : "text-muted-foreground"
        )}
      />
      {!isCollapsed && <span className="truncate">{item.label}</span>}
    </Link>
  )
}

function NavGroup({
  name,
  items,
  isCollapsed,
}: {
  name: string
  items: NavItem[]
  isCollapsed: boolean
}) {
  return (
    <section className="space-y-1">
      <h3 className="px-3 py-2 text-[0.7rem] font-semibold tracking-wider text-muted-foreground uppercase">
        {name}
      </h3>
      {items.map((item) => (
        <NavLink key={item.href} item={item} isCollapsed={isCollapsed} />
      ))}
    </section>
  )
}

function Breadcrumbs() {
  const pathname = usePathname()
  const raw = pathname.split("/").filter(Boolean)

  const crumbs: { label: string; href: string }[] = []
  let path = "/admin"
  for (const seg of raw.slice(1)) {
    if (seg.startsWith("[")) continue
    path += `/${seg}`
    crumbs.push({
      label: BREADCRUMB_LABELS[seg] ?? seg.charAt(0).toUpperCase() + seg.slice(1),
      href: path,
    })
  }

  return (
    <nav className="flex items-center gap-1" aria-label="Breadcrumb">
      <ol className="flex items-center gap-1 text-xs">
        {crumbs.map((crumb, i) => {
          const last = i === crumbs.length - 1
          return (
            <li key={crumb.href} className="flex items-center gap-1">
              {!last ? (
                <Link
                  href={crumb.href}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-foreground/70">{crumb.label}</span>
              )}
              {!last && (
                <ChevronRight className="w-3 h-3 text-muted-foreground" aria-hidden="true" />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const router = useRouter()
  const items = useMemo(() => GROUPS.flatMap((g) => g.items), [])
  const filtered = useMemo(
    () =>
      items.filter((i) =>
        i.label.toLowerCase().includes(query.toLowerCase())
      ),
    [items, query]
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const isInput =
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target as HTMLElement).isContentEditable
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        setOpen(true)
      }
      if (!isInput && e.key === "/") {
        setOpen(true)
      }
      if (open && e.key === "Escape") {
        setOpen(false)
      }
      if (open && e.key === "Enter") {
        e.preventDefault()
        const first = filtered[0]
        if (first) {
          setOpen(false)
          router.push(first.href)
        }
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open, filtered, router])

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-[70] flex items-center start"
          onClick={() => setOpen(false)}
        >
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={(e) => e.stopPropagation()}
          />
          <div className="relative z-1 w-full max-w-md mx-auto">
            <div className="rounded-xl border border-input bg-popover p-4 shadow-2xl">
              <div className="mb-4 relative">
                <Search
                  className="w-4 h-4 text-muted-foreground absolute left-3 top-[10px]"
                  aria-hidden="true"
                />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search admin…"
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-input bg-background text-sm transition-colors focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>
              <div className="max-h-[340px] overflow-y-auto">
                {filtered.length === 0 ? (
                  <div className="p-3 text-sm text-muted-foreground">No results</div>
                ) : (
                  <div className="space-y-1">
                    {filtered.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors hover:bg-muted hover:text-foreground"
                      >
                        <item.icon className="w-4 h-4 shrink-0 text-muted-foreground" />
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
              <p className="mt-3 text-[0.72rem] text-muted-foreground">
                ⌘K to search &middot; / to open &middot; Esc to close
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

function NotificationsButton({ unreadCount }: { unreadCount: number }) {
  return (
    <Link
      href="/admin/notifications"
      className="relative flex items-center justify-center w-9 h-9 rounded-md border border-border bg-background text-foreground transition-colors hover:bg-muted"
      aria-label={`${unreadCount} unread notifications`}
    >
      <Bell className="w-5 h-5" />
      {unreadCount > 0 && (
        <span className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-4 h-4 rounded-full bg-danger text-danger-foreground text-[8px] px-1">
          {unreadCount > 99 ? "99+" : unreadCount}
        </span>
      )}
    </Link>
  )
}

function UserMenu() {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative inline-block">
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center justify-center w-9 h-9 rounded-md border border-border bg-background text-foreground transition-colors hover:bg-muted"
        aria-label="Account menu"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-semibold">
          A
        </div>
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-48 rounded-xl border border-input bg-popover p-1 shadow-lg z-50 animate-in fade-in slide-in-from-right-2 duration-200">
          <Link
            href="/admin/profile"
            className="flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg transition-colors hover:bg-muted hover:text-foreground"
          >
            <User className="w-4 h-4 shrink-0 text-muted-foreground" />
            Profile
          </Link>
          <form
            action={logoutAction}
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg transition-colors hover:bg-destructive/10 hover:text-destructive"
          >
            <button type="submit" className="flex items-center gap-3 w-full text-left">
              <LogOut className="w-4 h-4 shrink-0" />
              Sign out
            </button>
          </form>
        </div>
      )}
    </div>
  )
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [logoUrl, setLogoUrl] = useState<string | null>(null)
  const [unreadCount, setUnreadCount] = useState(0)
  const sidebarWidth = collapsed ? 72 : 256

  useEffect(() => {
    const stored = localStorage.getItem("admin-shell:collapsed")
    if (stored !== null) {
      setCollapsed(stored === "true")
    }
  }, [])

  useEffect(() => {
    localStorage.setItem("admin-shell:collapsed", String(collapsed))
  }, [collapsed])

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => setLogoUrl(data.logoUrl ?? null))
      .catch(() => {})
  }, [])

  useEffect(() => {
    let cancelled = false
    fetch("/api/notifications")
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setUnreadCount(data.unreadCount ?? 0)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setOpen(false)
      }
    }
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  return (
    <div className="admin-shell relative min-h-screen bg-background">
      {open && (
        <div
          className="fixed inset-0 z-[40] bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Top bar */}
      <header
        className={cn(
          "admin-topbar fixed inset-x-0 top-0 z-40 h-16 border-b border-border",
          "bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60"
        )}
      >
        <div className="flex h-full w-full items-center justify-between gap-2 px-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setOpen(true)}
              className="lg:hidden flex items-center justify-center w-9 h-9 rounded-md border border-border bg-background text-foreground hover:bg-muted"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link href="/admin" className="flex items-center gap-2">
              {logoUrl ? (
                <Image
                  src={logoUrl}
                  alt="Logo"
                  className="w-6 h-6 rounded-md"
                  width={34}
                  height={34}
                />
              ) : (
                <span className="brand-mark">A</span>
              )}
              <span className="hidden lg:block font-semibold tracking-tight">
                Admin
              </span>
            </Link>
          </div>

          <div className="hidden lg:flex items-center gap-1">
            <CommandPalette />
          </div>

          <div className="flex items-center gap-2">
            <NotificationsButton unreadCount={unreadCount} />
            <ThemeToggle />
            <UserMenu />
          </div>
        </div>
      </header>

      {/* Sidebar */}
      <aside
        className={cn(
          "z-[50] transition-all duration-300",
          "fixed inset-y-[4rem] left-0 top-16 lg:top-16 h-[calc(100vh-4rem)]",
          "border-r border-border bg-background",
          collapsed ? "lg:w-[72px]" : "lg:w-[256px]",
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          "w-[256px]"
        )}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-2 p-4 border-b border-border">
            <Link href="/admin" className="flex items-center gap-2 flex-1 min-w-0">
              {logoUrl ? (
                <Image
                  src={logoUrl}
                  alt="Logo"
                  className="w-6 h-6 rounded-md"
                  width={34}
                  height={34}
                />
              ) : (
                <span className="brand-mark">A</span>
              )}
              <span className={cn("truncate", collapsed ? "hidden" : "block")}>
                Admin
              </span>
            </Link>
            <button
              className="lg:hidden flex items-center justify-center w-9 h-9 rounded-md text-foreground hover:bg-muted transition-colors"
              onClick={() => setOpen(false)}
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav
            className="nav-vertical p-2 lg:p-3 overflow-y-auto flex-1"
            aria-label="Admin navigation"
          >
            {GROUPS.map((group) => (
              <NavGroup
                key={group.name}
                name={group.name}
                items={group.items}
                isCollapsed={collapsed}
              />
            ))}
          </nav>

          <div className="p-3 border-t border-border">
            <ThemeToggle />
            <form
              action={logoutAction}
              className="mt-3 w-full"
              onClick={() => setOpen(false)}
            >
              <button
                type="submit"
                className={cn(
                  "btn btn-ghost w-full text-left",
                  collapsed ? "px-2 justify-center" : "justify-start"
                )}
              >
                {collapsed ? (
                  <LogOut className="w-4 h-4" />
                ) : (
                  "Sign out"
                )}
              </button>
            </form>
          </div>

          {/* Desktop collapse toggle */}
          <button
            onClick={() => setCollapsed((prev) => !prev)}
            className={cn(
              "hidden lg:flex items-center justify-center absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full border border-border bg-background text-foreground hover:bg-muted transition-colors",
              "z-10"
            )}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronRight className="w-3 h-3" />
            ) : (
              <ChevronLeft className="w-3 h-3" />
            )}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main
        className={cn(
          "admin-content min-w-0 pt-16",
          "lg:ml-[var(--sw)]"
        )}
        style={{ "--sw": `${sidebarWidth}px` } as React.CSSProperties}
      >
        <div className="page-header">
          <div>
            <Breadcrumbs />
          </div>
        </div>
        {children}
      </main>
    </div>
  )
}
