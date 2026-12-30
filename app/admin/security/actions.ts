"use server";

import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { verifyTOTP, verifyTOTPStep } from "@/lib/totp";
import type { FormState } from "@/lib/form-state";

export async function enable2FAAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireAdmin();
  const secret = String(formData.get("secret") ?? "");
  const code = String(formData.get("code") ?? "").replace(/\s/g, "");

  if (!secret || !code) {
    return { error: "Secret and verification code are required." };
  }

  if (!verifyTOTP(secret, code)) {
    return { error: "Invalid verification code. Please try again." };
  }

  await prisma.admin.update({
    where: { id: session.id },
    data: { totpSecret: secret, totpEnabled: true },
  });

  return { success: "Two-factor authentication has been enabled." };
}

export async function disable2FAAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireAdmin();
  const password = String(formData.get("password") ?? "");
  const code = String(formData.get("code") ?? "").replace(/\s/g, "");

  const admin = await prisma.admin.findUnique({
    where: { id: session.id },
  });

  if (!admin) {
    return { error: "Account not found." };
  }

  const { verifyPassword } = await import("@/lib/password");
  if (!(await verifyPassword(password, admin.passwordHash))) {
    return { error: "Invalid password." };
  }

  if (!admin.totpSecret) {
    return { error: "Invalid verification code." };
  }

  const step = verifyTOTPStep(admin.totpSecret, code);
  if (step === null) {
    return { error: "Invalid verification code." };
  }

  const updated = await prisma.admin.updateMany({
    where: {
      id: session.id,
      OR: [{ totpLastUsedStep: null }, { totpLastUsedStep: { lt: step } }],
    },
    data: { totpLastUsedStep: step },
  });

  if (updated.count === 0) {
    return { error: "This authentication code has already been used." };
  }

  await prisma.admin.update({
    where: { id: session.id },
    data: { totpSecret: null, totpEnabled: false },
  });

  return { success: "Two-factor authentication has been disabled." };
}
