"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revokeSession } from "@/lib/session";

export async function revokeSessionAction(formData: FormData): Promise<void> {
  const session = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  // Don't allow revoking the current session
  if (id === session.sessionId) return;

  await revokeSession(id);
  revalidatePath("/admin/sessions");
}

export async function revokeAllOtherSessionsAction(
  formData: FormData,
): Promise<void> {
  const session = await requireAdmin();
  if (!session.sessionId) return;

  await prisma.session.deleteMany({
    where: {
      adminId: session.id,
      id: { not: session.sessionId },
    },
  });

  revalidatePath("/admin/sessions");
  redirect("/admin/sessions?revoked=1");
}
