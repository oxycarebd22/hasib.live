"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function approveComment(id: string) {
  await requireAdmin();
  await prisma.comment.update({
    where: { id },
    data: { approved: true },
  });
  revalidatePath("/admin/comments");
}

export async function rejectComment(id: string) {
  await requireAdmin();
  await prisma.comment.update({
    where: { id },
    data: { approved: false },
  });
  revalidatePath("/admin/comments");
}

export async function deleteComment(id: string) {
  await requireAdmin();
  await prisma.comment.delete({ where: { id } });
  revalidatePath("/admin/comments");
}
