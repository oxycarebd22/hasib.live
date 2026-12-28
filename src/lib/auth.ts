import { redirect } from "next/navigation";
import { getSession } from "./session";
import { prisma } from "./prisma";

export async function requireAdmin() {
  const session = await getSession();

  if (!session) {
    redirect("/admin/login");
  }

  const admin = await prisma.admin.findUnique({
    where: { id: session.id },
    include: { role: true },
  });

  if (!admin || !admin.isActive) {
    redirect("/admin/login");
  }

  return { ...session, role: admin.role, isActive: admin.isActive };
}

export async function requirePermission(permission: string) {
  const session = await requireAdmin();

  if (session.role) {
    const perms = Array.isArray(session.role.permissions)
      ? session.role.permissions
      : [];

    if (perms.includes("*") || perms.includes(permission)) {
      return session;
    }
  }

  redirect("/admin");
}