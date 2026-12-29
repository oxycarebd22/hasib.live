import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { revokeSessionAction, revokeAllOtherSessionsAction } from "@/app/admin/sessions/actions";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function SessionsPage() {
  const session = await requireAdmin();
  const currentSessionId = session.sessionId;

  const sessions = await prisma.session.findMany({
    where: { adminId: session.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Security</p>
          <h1>Active Sessions</h1>
          <p className="muted">
            {sessions.length} active session{sessions.length !== 1 ? "s" : ""} on
            your account.
          </p>
        </div>
        <div className="header-actions">
          {sessions.length > 1 && (
            <form action={revokeAllOtherSessionsAction} className="inline">
              <button type="submit" className="btn btn-danger btn-small">
                Revoke all others
              </button>
            </form>
          )}
          <Link href="/admin/security" className="btn btn-ghost btn-small">
            Security settings
          </Link>
        </div>
      </div>

      {sessions.length === 0 ? (
        <div className="card empty">
          <p>No active sessions found.</p>
        </div>
      ) : (
        <div className="card table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Device / Browser</th>
                <th>IP Address</th>
                <th>Created</th>
                <th>Expires</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {sessions.map((s) => (
                <tr key={s.id}>
                  <td>
                    <span className="muted" style={{ fontSize: "0.82rem" }}>
                      {s.userAgent
                        ? s.userAgent.slice(0, 60) + (s.userAgent.length > 60 ? "…" : "")
                        : "Unknown"}
                    </span>
                    {s.id === currentSessionId && (
                      <span className="pill pill-success" style={{ marginLeft: "0.5rem" }}>
                        Current
                      </span>
                    )}
                  </td>
                  <td>{s.ip ?? "—"}</td>
                  <td>{s.createdAt.toLocaleString()}</td>
                  <td>{s.expiresAt.toLocaleString()}</td>
                  <td className="table-actions">
                    {s.id !== currentSessionId && (
                      <form
                        action={revokeSessionAction}
                        className="inline"
                        onSubmit={(e) => {
                          if (!window.confirm("Revoke this session?")) e.preventDefault();
                        }}
                      >
                        <input type="hidden" name="id" value={s.id} />
                        <button type="submit" className="btn btn-danger btn-small">
                          Revoke
                        </button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
