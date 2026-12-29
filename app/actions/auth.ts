"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { auditLog } from "@/lib/audit";
import { verifyPassword } from "@/lib/password";
import { createSession, destroySession } from "@/lib/session";
import { loginSchema } from "@/lib/validation";
import { verifyTOTP } from "@/lib/totp";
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

  if (!admin) {
    return { error: "Invalid email or password." };
  }

  if (admin.lockedUntil && admin.lockedUntil > new Date()) {
    const minutes = Math.ceil((admin.lockedUntil.getTime() - Date.now()) / 60000);
    return { error: `Account locked. Try again in ${minutes} minute(s).` };
  }

  if (!admin.isActive) {
    return { error: "Account is deactivated. Contact an administrator." };
  }

  if (!(await verifyPassword(parsed.data.password, admin.passwordHash))) {
    const attempts = admin.failedAttempts + 1;
    const lockout = attempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null;
    await prisma.admin.update({
      where: { id: admin.id },
      data: { failedAttempts: attempts, lockedUntil: lockout },
    });
    return { error: "Invalid email or password." };
  }

  // 2FA verification
  if (admin.totpEnabled && admin.totpSecret) {
    const totpCode = String(formData.get("totpCode") ?? "").replace(/\s/g, "");
    if (!totpCode) {
      return { error: "Two-factor authentication is enabled. Enter your 6-digit code." };
    }
    if (!verifyTOTP(admin.totpSecret, totpCode)) {
      return { error: "Invalid two-factor authentication code." };
    }
  }

  const headerStore = await headers();
  const userAgent = headerStore.get("user-agent");
  const ip =
    headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    headerStore.get("x-real-ip") ??
    null;

  await prisma.admin.update({
    where: { id: admin.id },
    data: { failedAttempts: 0, lockedUntil: null, lastLogin: new Date() },
  });

  await createSession({ id: admin.id, email: admin.email }, { userAgent, ip });

  await auditLog({
    action: "LOGIN",
    entity: "Admin",
    entityId: admin.id,
    actorId: admin.id,
    metadata: { email: admin.email, totpUsed: admin.totpEnabled },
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