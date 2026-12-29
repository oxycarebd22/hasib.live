import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";

export type SessionPayload = {
  id: string;
  email: string;
  sessionId?: string;
};

function getSecret(): Uint8Array {
  const secret = process.env.SESSION_SECRET;

  if (!secret || secret.length < 16) {
    throw new Error("SESSION_SECRET must be set and at least 16 characters long.");
  }

  return new TextEncoder().encode(secret);
}

export async function createSession(
  payload: SessionPayload,
  metadata?: { userAgent?: string | null; ip?: string | null },
): Promise<string> {
  const token = await new SignJWT({ id: payload.id, email: payload.email })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  // Persist session to database
  const session = await prisma.session.create({
    data: {
      adminId: payload.id,
      token,
      userAgent: metadata?.userAgent ?? null,
      ip: metadata?.ip ?? null,
      expiresAt,
    },
  });

  (await cookies()).set("session", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return session.id;
}

export async function getSession(): Promise<SessionPayload | null> {
  const token = (await cookies()).get("session")?.value;

  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecret());

    if (typeof payload.id !== "string" || typeof payload.email !== "string") {
      return null;
    }

    // Verify session exists in database
    const dbSession = await prisma.session.findUnique({
      where: { token },
    });

    if (!dbSession || dbSession.expiresAt < new Date()) {
      // Session revoked or expired
      return null;
    }

    return { id: payload.id, email: payload.email, sessionId: dbSession.id };
  } catch {
    return null;
  }
}

export async function destroySession(): Promise<void> {
  const token = (await cookies()).get("session")?.value;

  if (token) {
    try {
      await prisma.session.deleteMany({ where: { token } });
    } catch {
      // Ignore errors
    }
  }

  (await cookies()).delete("session");
}

export async function revokeSession(sessionId: string): Promise<void> {
  await prisma.session.delete({ where: { id: sessionId } });
}

export async function revokeAllSessionsExcept(adminId: string, currentSessionId: string): Promise<void> {
  await prisma.session.deleteMany({
    where: {
      adminId,
      id: { not: currentSessionId },
    },
  });
}
