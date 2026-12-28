import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await requireAdmin();

  const admin = await prisma.admin.findUnique({
    where: { id: session.id },
    include: { role: true },
  });

  if (!admin) {
    return null;
  }

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Profile</h1>
          <p className="muted">Your account details and role information.</p>
        </div>
      </div>

      <div className="card">
        <div className="section-header small">
          <div>
            <h2>Account</h2>
          </div>
        </div>
        <dl className="detail-list">
          <dt>Email</dt>
          <dd>{admin.email}</dd>
          <dt>Role</dt>
          <dd>{admin.role?.name ?? "No role assigned"}</dd>
          <dt>Status</dt>
          <dd>{admin.isActive ? "Active" : "Inactive"}</dd>
          <dt>Last login</dt>
          <dd>{admin.lastLogin ? admin.lastLogin.toLocaleString() : "Never"}</dd>
          <dt>Member since</dt>
          <dd>{admin.createdAt.toLocaleDateString()}</dd>
        </dl>
      </div>

      <div className="card">
        <div className="section-header small">
          <div>
            <h2>Permissions</h2>
          </div>
        </div>
        <div className="meta-row">
          {Array.isArray(admin.role?.permissions) && admin.role.permissions.length > 0 ? (
            admin.role.permissions.map((p, i) => (
              <span key={i} className="pill">
                {String(p)}
              </span>
            ))
          ) : (
            <span className="muted">No permissions assigned.</span>
          )}
        </div>
      </div>
    </div>
  );
}
