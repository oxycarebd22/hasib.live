import { requireAdmin } from "@/lib/auth";
import { getNotifications, getUnreadCount } from "@/lib/notification";
import {
  markNotificationReadAction,
  markAllNotificationsReadAction,
  deleteNotificationAction,
} from "@/app/admin/notifications/actions";
import Link from "next/link";
import type { Notification } from "@/lib/notification";

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const session = await requireAdmin();
  const [notifications, unreadCount] = await Promise.all([
    getNotifications({ userId: session.id, limit: 200 }),
    getUnreadCount(session.id),
  ]);

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Notifications</h1>
          <p className="muted">
            {unreadCount} unread · {notifications.length} total
          </p>
        </div>
        <div className="header-actions">
          {unreadCount > 0 ? (
            <form
              action={markAllNotificationsReadAction}
              className="inline-form"
            >
              <button type="submit" className="btn btn-ghost btn-small">
                Mark all as read
              </button>
            </form>
          ) : null}
          <Link href="/admin" className="btn btn-ghost btn-small">
            Back to dashboard
          </Link>
        </div>
      </div>

      {notifications.length === 0 ? (
        <div className="card empty">
          <p>No notifications yet.</p>
        </div>
      ) : (
        <div className="stack">
          {notifications.map((n: Notification) => (
            <article
              key={n.id}
              className={`card message-card ${!n.read ? "unread" : ""}`}
              style={
                !n.read
                  ? { borderLeft: "3px solid var(--accent)" }
                  : undefined
              }
            >
              <div className="meta-row">
                <strong>{n.title}</strong>
                <span>{n.createdAt.toLocaleString()}</span>
                {!n.read && <span className="pill pill-success">Unread</span>}
              </div>
              <div className="content">{n.body}</div>
              <div className="table-actions">
                <form
                  action={markNotificationReadAction}
                  className="inline"
                >
                  <input type="hidden" name="id" value={n.id} />
                  {!n.read ? (
                    <button type="submit" className="btn btn-ghost btn-small">
                      Mark read
                    </button>
                  ) : null}
                </form>
                <form
                  action={deleteNotificationAction}
                  className="inline"
                  onSubmit={(e) => {
                    if (!window.confirm("Delete this notification?")) {
                      e.preventDefault();
                    }
                  }}
                >
                  <input type="hidden" name="id" value={n.id} />
                  <button type="submit" className="btn btn-ghost btn-small">
                    Delete
                  </button>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
