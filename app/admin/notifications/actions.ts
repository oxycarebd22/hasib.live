"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { markAsRead, markAllAsRead, deleteNotification } from "@/lib/notification";

export async function markNotificationReadAction(formData: FormData): Promise<void> {
  const session = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await markAsRead(id, session.id);
  revalidatePath("/admin/notifications");
}

export async function markAllNotificationsReadAction(
  formData: FormData,
): Promise<void> {
  const session = await requireAdmin();
  await markAllAsRead(session.id);
  revalidatePath("/admin/notifications");
  redirect("/admin/notifications?read=1");
}

export async function deleteNotificationAction(formData: FormData): Promise<void> {
  const session = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await deleteNotification(id, session.id);
  revalidatePath("/admin/notifications");
}
