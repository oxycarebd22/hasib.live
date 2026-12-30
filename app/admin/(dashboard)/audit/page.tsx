import Link from "next/link";
import { cn } from "@/lib/utils";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AuditPage() {
  await requirePermission("audit:read");
  const [logs, actorStats] = await Promise.all([
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.auditLog.groupBy({
      by: ["actorId", "action"],
      _count: { id: true },
      orderBy: { _count: { id: "desc" } },
      take: 10,
    }),
  ]);

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Audit Log</p>
          <h1>Activity</h1>
          <p className="muted">Record of who created, updated, or deleted content and when.</p>
        </div>
        <a href="/api/audit/export" className="btn btn-ghost">
          Export CSV
        </a>
      </div>

      <section className="card table-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Actor</th>
              <th>Action</th>
              <th>Entity</th>
              <th>Entity ID</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr>
                <td colSpan={6} className="empty">
                  <p>No audit events yet.</p>
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id}>
                  <td>{log.createdAt.toLocaleString()}</td>
                  <td>
                    {log.actorId ? (
                      <span className="muted">{log.actorId}</span>
                    ) : (
                      <span className="muted">system</span>
                    )}
                  </td>
                  <td>
                    <span
                      className={cn(
                        "pill",
                        log.action === "CREATE" && "pill-success",
                        log.action === "DELETE" && "pill-danger"
                      )}
                    >
                      {log.action}
                    </span>
                  </td>
                  <td>{log.entity}</td>
                  <td>{log.entityId ?? "—"}</td>
                  <td>
                    {log.metadata ? (
                      <pre style={{ fontSize: "0.8rem", margin: 0 }}>
                        {JSON.stringify(log.metadata, null, 2)}
                      </pre>
                    ) : (
                      <span className="muted">—</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
