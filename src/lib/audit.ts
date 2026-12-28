import { prisma } from "@/lib/prisma"

type AuditInput = {
  action: string
  entity: string
  entityId?: string | null
  actorId?: string | null
  metadata?: Record<string, unknown> | null
}

export async function auditLog(input: AuditInput) {
  await prisma.auditLog.create({
    data: {
      action: input.action,
      entity: input.entity,
      entityId: input.entityId ?? null,
      actorId: input.actorId ?? null,
      metadata: input.metadata ?? null,
    },
  }).catch(() => {
    // Audit must never break the primary operation
  });
}
