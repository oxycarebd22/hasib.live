import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { requirePermission } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function NewsletterPage() {
  await requirePermission("posts:read");
  await requireAdmin();

  const subscribers = await prisma.newsletterSubscriber.findMany({
    orderBy: { subscribedAt: "desc" },
    take: 200,
  });

  const active = subscribers.filter((s) => !s.unsubscribed).length;
  const confirmed = subscribers.filter((s) => s.confirmed).length;

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Newsletter</h1>
          <p className="muted">
            {active} active · {confirmed} confirmed · {subscribers.length} total
          </p>
        </div>
      </div>

      {subscribers.length === 0 ? (
        <div className="card empty">
          <p>No subscribers yet.</p>
        </div>
      ) : (
        <div className="card table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Status</th>
                <th>Confirmed</th>
                <th>Subscribed</th>
              </tr>
            </thead>
            <tbody>
              {subscribers.map((s) => (
                <tr key={s.id}>
                  <td>
                    <strong>{s.email}</strong>
                  </td>
                  <td>
                    <span className={s.unsubscribed ? "pill pill-danger" : "pill pill-success"}>
                      {s.unsubscribed ? "Unsubscribed" : "Active"}
                    </span>
                  </td>
                  <td>
                    <span className={s.confirmed ? "pill pill-success" : "pill pill-warning"}>
                      {s.confirmed ? "Yes" : "No"}
                    </span>
                  </td>
                  <td>{s.subscribedAt.toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
