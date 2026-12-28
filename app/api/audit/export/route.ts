import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  await requireAdmin();

  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 1000,
  });

  const header = "id,action,entity,entityId,actorId,createdAt,metadata\n";
  const rows = logs.map((log) => {
    const meta = log.metadata ? JSON.stringify(log.metadata).replace(/"/g, '""') : "";
    return `${log.id},${log.action},${log.entity},${log.entityId ?? ""},${log.actorId ?? ""},${log.createdAt.toISOString()},"${meta}"`;
  });

  const csv = header + rows.join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": "attachment; filename=audit-log.csv",
    },
  });
}
