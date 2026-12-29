import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  type Notification,
} from "@/lib/notification";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await requireAdmin();
  const notifications = await getNotifications({
    userId: session.id,
    limit: 100,
  });
  const unreadCount = notifications.filter((n) => !n.read).length;
  return NextResponse.json({ notifications, unreadCount });
}

export async function PATCH(request: Request) {
  const session = await requireAdmin();
  const body = await request.json().catch(() => ({}));
  const { id, readAll } = body;

  if (readAll) {
    await markAllAsRead(session.id);
    return NextResponse.json({ ok: true });
  }

  if (id) {
    await markAsRead(id, session.id);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Missing notification id" }, { status: 400 });
}

export async function DELETE(request: Request) {
  const session = await requireAdmin();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Missing notification id" }, { status: 400 });
  }

  await deleteNotification(id, session.id);
  return NextResponse.json({ ok: true });
}
