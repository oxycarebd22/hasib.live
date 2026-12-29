import { prisma } from "@/lib/prisma"

export type Notification = {
  id: string
  title: string
  body: string
  read: boolean
  userId: string | null
  createdAt: Date
}

export async function getNotifications({
  userId,
  limit = 50,
  unreadOnly = false,
}: {
  userId?: string | null
  limit?: number
  unreadOnly?: boolean
}): Promise<Notification[]> {
  const rows = await prisma.notification.findMany({
    where: {
      ...(userId ? { userId } : {}),
      ...(unreadOnly ? { read: false } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  })

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    body: row.body,
    read: row.read,
    userId: row.userId,
    createdAt: row.createdAt,
  }))
}

export async function getUnreadCount(userId: string): Promise<number> {
  return prisma.notification.count({ where: { userId, read: false } })
}

export async function markAsRead(id: string, userId: string): Promise<void> {
  await prisma.notification.update({
    where: { id },
    data: { read: true },
  })
}

export async function markAllAsRead(userId: string): Promise<void> {
  await prisma.notification.updateMany({
    where: { userId, read: false },
    data: { read: true },
  })
}

export async function deleteNotification(id: string, userId: string): Promise<void> {
  await prisma.notification.delete({ where: { id } })
}

export async function createNotification({
  title,
  body,
  userId,
}: {
  title: string
  body: string
  userId?: string | null
}) {
  return prisma.notification.create({
    data: { title, body, userId },
  })
}
