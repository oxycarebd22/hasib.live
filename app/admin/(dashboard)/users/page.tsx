import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { requirePermission } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  await requirePermission("users:read");
  await requireAdmin();

  const admins = await prisma.admin.findMany({
    orderBy: { createdAt: "desc" },
    include: { role: true },
  });

  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Users</h1>
          <p className="muted">Manage admin accounts, roles, and activation status.</p>
        </div>
      </div>

      {admins.length === 0 ? (
        <div className="card empty">
          <p>No admin users found.</p>
        </div>
      ) : (
        <div className="card table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Last Login</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {admins.map((admin) => (
                <tr key={admin.id}>
                  <td>
                    <strong>{admin.email}</strong>
                  </td>
                  <td>
                    {admin.role ? (
                      <span className="pill">{admin.role.name}</span>
                    ) : (
                      <span className="muted">No role</span>
                    )}
                  </td>
                  <td>
                    <span className={admin.isActive ? "pill pill-success" : "pill pill-danger"}>
                      {admin.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>
                    {admin.lastLogin ? admin.lastLogin.toLocaleString() : "Never"}
                  </td>
                  <td>{admin.createdAt.toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <section className="card">
        <div className="section-header small">
          <div>
            <h2>Available Roles</h2>
          </div>
        </div>
        <ul className="plain-list">
          {roles.map((role) => (
            <li key={role.id}>
              <span>
                <strong>{role.name}</strong>
              </span>
              <span className="muted">
                {Array.isArray(role.permissions) ? role.permissions.join(", ") : "none"}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
