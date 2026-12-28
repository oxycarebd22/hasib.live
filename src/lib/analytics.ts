import { prisma } from "@/lib/prisma"

type TrackPageViewInput = {
  path: string
  referrer?: string | null
  userAgent?: string | null
  ip?: string | null
  sessionId?: string
}

export async function trackPageView(input: TrackPageViewInput) {
  await Promise.all([
    prisma.pageView.create({
      data: {
        path: input.path,
        referrer: input.referrer ?? null,
        userAgent: input.userAgent ?? null,
        ip: input.ip ?? null,
      },
    }),
    input.sessionId
      ? prisma.visit.upsert({
          where: { sessionId: input.sessionId },
          update: { pageViews: { increment: 1 } },
          create: {
            sessionId: input.sessionId,
            pageViews: 1,
            duration: 0,
            bounced: true,
          },
        })
      : null,
  ])
}

export async function getSessionIdCookie(cookieStore: { get: (name: string) => { value?: string } | null }) {
  const cookie = cookieStore.get("hs_session")
  return cookie?.value ?? null
}
