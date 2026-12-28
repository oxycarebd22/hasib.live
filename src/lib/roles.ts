import { prisma } from "@/lib/prisma"

export type Permission =
  | "posts:read"
  | "posts:write"
  | "posts:delete"
  | "projects:read"
  | "projects:write"
  | "projects:delete"
  | "messages:read"
  | "messages:delete"
  | "analytics:read"
  | "audit:read"
  | "settings:read"
  | "settings:write"
  | "users:read"
  | "users:write"
  | "roles:read"
  | "roles:write"
  | "*"

export const DEFAULT_ROLES = [
  { name: "super_admin", permissions: ["*"] },
  { name: "editor", permissions: ["posts:read", "posts:write", "posts:delete", "projects:read", "projects:write", "projects:delete", "messages:read"] },
  { name: "author", permissions: ["posts:read", "posts:write"] },
  { name: "viewer", permissions: ["posts:read", "projects:read", "analytics:read"] },
]

export async function ensureDefaultRoles() {
  for (const r of DEFAULT_ROLES) {
    await prisma.role.upsert({
      where: { name: r.name },
      update: { permissions: r.permissions },
      create: { name: r.name, permissions: r.permissions },
    });
  }
}

export async function getRoleByName(name: string) {
  return prisma.role.findUnique({ where: { name } });
}

export async function hasPermission(role: { permissions: unknown } | null, permission: Permission): Promise<boolean> {
  if (!role) return false;
  const perms = Array.isArray(role.permissions) ? role.permissions : [];
  if (perms.includes("*")) return true;
  return perms.includes(permission);
}
