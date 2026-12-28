import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

type AuditInput = {
  action: string
  entity: string
  entityId?: string | null
  actorId?: string | null
  metadata?: Prisma.InputJsonValue | null
}

export async function auditLog(input: AuditInput) {
  await prisma.auditLog.create({
    data: {
      action: input.action,
      entity: input.entity,
      entityId: input.entityId ?? null,
      actorId: input.actorId ?? null,
      ...(input.metadata ? { metadata: input.metadata } : {}),
    },
  }).catch(() => {
    // Audit must never break the primary operation
  });
}
