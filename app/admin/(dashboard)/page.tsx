import Link from "next/link"
import { prisma } from "@/lib/prisma"
import { FileText, Folder, Inbox, SlidersHorizontal } from "lucide-react"
import { AdminTrafficChart, type TrafficPoint } from "@/components/admin-traffic-chart"
import { KPICard } from "@/components/ui/kpi-card"

export const dynamic = "force-dynamic"

interface TrendData {
  value: number
  label: string
  change: number
}

export default async function AdminDashboardPage() {
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0)

  const [
    postCount,
    draftCount,
    projectCount,
    featuredCount,
    messageCount,
    subscriberCount,
    newPostCountThisMonth,
    newPostCountLastMonth,
    newProjectCountThisMonth,
    newProjectCountLastMonth,
    newMessageCountThisMonth,
    newMessageCountLastMonth,
    newSubscriberCountThisMonth,
    newSubscriberCountLastMonth,
    recentPosts,
    recentMessages,
    recentAudit,
    pageViews,
  ] = await Promise.all([
    prisma.post.count(),
    prisma.post.count({ where: { published: false } }),
    prisma.project.count(),
    prisma.project.count({ where: { featured: true } }),
    prisma.contactMessage.count(),
    prisma.newsletterSubscriber.count({ where: { confirmed: true } }),
    prisma.post.count({ where: { createdAt: { gte: startOfMonth } } }),
    prisma.post.count({ where: { createdAt: { gte: startOfLastMonth, lt: endOfLastMonth } } }),
    prisma.project.count({ where: { createdAt: { gte: startOfMonth } } }),
    prisma.project.count({ where: { createdAt: { gte: startOfLastMonth, lt: endOfLastMonth } } }),
    prisma.contactMessage.count({ where: { createdAt: { gte: startOfMonth } } }),
    prisma.contactMessage.count({ where: { createdAt: { gte: startOfLastMonth, lt: endOfLastMonth } } }),
    prisma.newsletterSubscriber.count({ where: { createdAt: { gte: startOfMonth } } }),
    prisma.newsletterSubscriber.count({ where: { createdAt: { gte: startOfLastMonth, lt: endOfLastMonth } } }),
    prisma.post.findMany({ orderBy: { createdAt: "desc" }, take: 5, include: { author: true } }),
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 3 }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
    prisma.pageView.findMany({
      where: { createdAt: { gte: startOfMonth } },
      orderBy: { createdAt: "asc" },
      select: { createdAt: true },
      take: 500,
    }),
  ])

  const pctChange = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0
    return Math.round(((current - previous) / previous) * 100)
  }

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
  const dayMap = new Map<string, { views: number; visitors: number }>()
  days.forEach((d) => dayMap.set(d, { views: 0, visitors: 0 }))
  for (const pv of pageViews) {
    const day = days[pv.createdAt.getDay()]
    const cur = dayMap.get(day)!
    dayMap.set(day, { views: cur.views + 1, visitors: cur.visitors + 1 })
  }
  const points: TrafficPoint[] = days.map((day) => ({
    day,
    views: dayMap.get(day)!.views,
    visitors: dayMap.get(day)!.visitors,
  }))

  const kpis: TrendData[] = [
    {
      value: postCount,
      label: "Total posts",
      change: pctChange(newPostCountThisMonth, newPostCountLastMonth),
    },
    {
      value: draftCount,
      label: "Drafts",
      change: 0,
    },
    {
      value: projectCount,
      label: "Projects",
      change: pctChange(newProjectCountThisMonth, newProjectCountLastMonth),
    },
    {
      value: featuredCount,
      label: "Featured projects",
      change: 0,
    },
    {
      value: messageCount,
      label: "Contact messages",
      change: pctChange(newMessageCountThisMonth, newMessageCountLastMonth),
    },
    {
      value: subscriberCount,
      label: "Subscribers",
      change: pctChange(newSubscriberCountThisMonth, newSubscriberCountLastMonth),
    },
  ]

  const totalViews = pageViews.reduce((sum, d) => sum + d._count, 0)

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1>Overview</h1>
          <p className="muted">Monitor content, messages, and site traffic across the site.</p>
        </div>
        <div className="header-actions">
          <Link href="/admin/posts/new" className="btn btn-primary">
            New post
          </Link>
          <Link href="/admin/projects/new" className="btn btn-ghost">
            New project
          </Link>
        </div>
      </div>

      <div className="grid four">
        {kpis.map((kpi, i) => (
          <KPICard key={i} {...kpi} />
        ))}
      </div>

      <div className="grid two admin-lists">
        <section className="card flex flex-col h-full">
          <div className="section-header small">
            <div>
              <h2>Traffic</h2>
              <p className="muted text-sm">Page views this month.</p>
            </div>
          </div>
          <div className="flex-1 min-h-[260px]">
            <AdminTrafficChart points={points} range="This month" />
          </div>
        </section>

        <section className="card flex flex-col h-full">
          <div className="section-header small">
            <div>
              <h2>Recent activity</h2>
              <Link href="/admin/audit" className="text-link">
                View all
              </Link>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto min-h-[260px] pr-1">
            {recentAudit.length === 0 ? (
              <div className="empty p-4">
                <p className="muted">No recent activity.</p>
              </div>
            ) : (
              <ul className="space-y-1">
                {recentAudit.map((entry) => (
                  <li key={entry.id} className="flex items-center gap-2.5 py-2 border-b border-border last:border-0">
                    <div className="w-2 h-2 rounded-full bg-muted shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm leading-tight">
                        <span className="font-medium">{entry.action}</span>{" "}
                        <span className="text-muted-foreground">{entry.entity}</span>{" "}
                        {entry.entityId && (
                          <span className="text-muted-foreground">#{entry.entityId}</span>
                        )}
                        {" by "}
                        <span className="text-muted-foreground">{entry.actorId ?? "system"}</span>
                      </p>
                      <p className="text-[0.75rem] text-muted-foreground">
                        {new Date(entry.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      <div className="grid two admin-lists">
        <section className="card">
          <div className="section-header small">
            <div>
              <h2>Recent posts</h2>
            </div>
            <Link href="/admin/posts" className="text-link">
              Manage
            </Link>
          </div>
          {recentPosts.length === 0 ? (
            <p className="muted">No posts yet.</p>
          ) : (
            <ul className="plain-list">
              {recentPosts.map((post) => (
                <li key={post.id}>
                  <Link href={`/admin/posts/${post.id}/edit`}>{post.title}</Link>
                  <span>
                    {post.published ? "Published" : "Draft"} ·{" "}
                    {post.createdAt.toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <div className="section-header small">
            <div>
              <h2>Recent messages</h2>
            </div>
            <Link href="/admin/messages" className="text-link">
              Manage
            </Link>
          </div>
          {recentMessages.length === 0 ? (
            <p className="muted">No contact messages yet.</p>
          ) : (
            <ul className="plain-list">
              {recentMessages.map((message) => (
                <li key={message.id}>
                  <Link href="/admin/messages">
                    {message.name} · {message.email}
                  </Link>
                  <span>{message.createdAt.toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card">
        <div className="section-header small">
          <div>
            <h2>Quick actions</h2>
            <p className="muted text-sm">Common tasks from the dashboard.</p>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-2 pt-2">
          <Link
            href="/admin/posts/new"
            className="btn btn-ghost flex flex-col items-center gap-2 px-3 py-3 text-sm"
          >
            <FileText className="w-5 h-5" />
            <span>New post</span>
          </Link>
          <Link
            href="/admin/projects/new"
            className="btn btn-ghost flex flex-col items-center gap-2 px-3 py-3 text-sm"
          >
            <Folder className="w-5 h-5" />
            <span>New project</span>
          </Link>
          <Link
            href="/admin/messages"
            className="btn btn-ghost flex flex-col items-center gap-2 px-3 py-3 text-sm"
          >
            <Inbox className="w-5 h-5" />
            <span>View inbox</span>
          </Link>
          <Link
            href="/admin/settings"
            className="btn btn-ghost flex flex-col items-center gap-2 px-3 py-3 text-sm"
          >
            <SlidersHorizontal className="w-5 h-5" />
            <span>Settings</span>
          </Link>
        </div>
      </section>
    </div>
  )
}
