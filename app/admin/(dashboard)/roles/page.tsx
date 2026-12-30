import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function RolesPage() {
  await requirePermission("roles:read");
  const roles = await prisma.role.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { admins: true } } },
  });

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Roles</h1>
          <p className="muted">
            Define permission sets for admin users. Roles control what each admin can do.
          </p>
        </div>
      </div>

      {roles.length === 0 ? (
        <div className="card empty">
          <p>No roles defined yet. Seed the database to create default roles.</p>
        </div>
      ) : (
        <div className="card table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Permissions</th>
                <th>Admins</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {roles.map((role) => (
                <tr key={role.id}>
                  <td>
                    <strong>{role.name}</strong>
                  </td>
                  <td>
                    <div className="meta-row">
                      {Array.isArray(role.permissions) && role.permissions.length > 0 ? (
                        role.permissions.map((p, i) => (
                          <span key={i} className="pill">
                            {String(p)}
                          </span>
                        ))
                      ) : (
                        <span className="muted">None</span>
                      )}
                    </div>
                  </td>
                  <td>{role._count.admins}</td>
                  <td>{role.createdAt.toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <section className="card">
        <div className="section-header small">
          <div>
            <h2>Default Roles</h2>
          </div>
        </div>
        <ul className="plain-list">
          <li>
            <span>
              <strong>super_admin</strong>
            </span>
            <span className="muted">Full access to everything (*)</span>
          </li>
          <li>
            <span>
              <strong>editor</strong>
            </span>
            <span className="muted">Posts, projects, messages (read/write/delete)</span>
          </li>
          <li>
            <span>
              <strong>author</strong>
            </span>
            <span className="muted">Posts only (read/write)</span>
          </li>
          <li>
            <span>
              <strong>viewer</strong>
            </span>
            <span className="muted">Read-only access to posts, projects, analytics</span>
          </li>
        </ul>
      </section>
    </div>
  );
}
