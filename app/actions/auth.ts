"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { auditLog } from "@/lib/audit";
import { verifyPassword } from "@/lib/password";
import { createSession, destroySession } from "@/lib/session";
import { loginSchema } from "@/lib/validation";
import type { FormState } from "@/lib/form-state";

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: "Enter a valid email and a password of at least 8 characters." };
  }

  const admin = await prisma.admin.findUnique({
    where: { email: parsed.data.email },
  });

  if (!admin || !(await verifyPassword(parsed.data.password, admin.passwordHash))) {
    return { error: "Invalid email or password." };
  }

  if (!admin.isActive) {
    return { error: "Account is deactivated. Contact an administrator." };
  }

  await prisma.admin.update({
    where: { id: admin.id },
    data: { lastLogin: new Date() },
  });

  await createSession({ id: admin.id, email: admin.email });

  await auditLog({
    action: "LOGIN",
    entity: "Admin",
    entityId: admin.id,
    actorId: admin.id,
    metadata: { email: admin.email },
  });

  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  const session = await requireAdmin();
  await destroySession();

  await auditLog({
    action: "LOGOUT",
    entity: "Admin",
    entityId: session.id,
    actorId: session.id,
    metadata: { email: session.email },
  });

  redirect("/admin/login");
}