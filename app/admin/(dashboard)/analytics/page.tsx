import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  await requirePermission("analytics:read");
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [totalViews, totalVisits, viewsLast7Days, viewsLast30Days, topPages, recentViews] =
    await Promise.all([
      prisma.pageView.count(),
      prisma.visit.count(),
      prisma.pageView.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
      prisma.pageView.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
      prisma.pageView.groupBy({
        by: ["path"],
        _count: { path: true },
        orderBy: { _count: { path: "desc" } },
        take: 5,
      }),
      prisma.pageView.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
    ]);

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Analytics</p>
          <h1>Traffic</h1>
          <p className="muted">Page views, sessions, and top content.</p>
        </div>
      </div>

      <div className="grid four">
        <div className="card stat-card">
          <span>{totalViews}</span>
          <p>Total page views</p>
        </div>
        <div className="card stat-card">
          <span>{totalVisits}</span>
          <p>Unique sessions</p>
        </div>
        <div className="card stat-card">
          <span>{viewsLast7Days}</span>
          <p>Views last 7 days</p>
        </div>
        <div className="card stat-card">
          <span>{viewsLast30Days}</span>
          <p>Views last 30 days</p>
        </div>
      </div>

      <div className="grid two admin-lists">
        <section className="card">
          <div className="section-header small">
            <div>
              <h2>Top pages</h2>
            </div>
          </div>
          {topPages.length === 0 ? (
            <p className="muted">No page views tracked yet.</p>
          ) : (
            <ul className="plain-list">
              {topPages.map((page) => (
                <li key={page.path}>
                  <Link href={page.path}>{page.path}</Link>
                  <span>{page._count.path} views</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <div className="section-header small">
            <div>
              <h2>Recent activity</h2>
            </div>
          </div>
          {recentViews.length === 0 ? (
            <p className="muted">No recent activity.</p>
          ) : (
            <ul className="plain-list">
              {recentViews.map((view) => (
                <li key={view.id}>
                  <span className="muted" style={{ fontSize: "0.85rem" }}>
                    {view.path}
                  </span>
                  <span>{view.createdAt.toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
