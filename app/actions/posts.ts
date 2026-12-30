"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { auditLog } from "@/lib/audit";
import { fieldErrorsFromIssues, type FormState } from "@/lib/form-state";
import { postInputSchema } from "@/lib/validation";
import { slugify } from "@/lib/slug";

function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object" && error !== null && (error as { code?: string }).code === "P2002";
}

function parsePost(formData: FormData) {
  const title = String(formData.get("title") ?? "");
  const raw = {
    title,
    slug: slugify(String(formData.get("slug") ?? "") || slugify(title)),
    excerpt: String(formData.get("excerpt") ?? ""),
    content: String(formData.get("content") ?? ""),
    coverImage: String(formData.get("coverImage") ?? "").trim(),
  published: formData.get("published") === "on",
  status: String(formData.get("status") ?? "published"),
  publishAt: String(formData.get("publishAt") ?? "").trim(),
  tags: String(formData.get("tags") ?? "")
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
  };

  return postInputSchema.safeParse(raw);
}

export async function createPostAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const parsed = parsePost(formData);

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: fieldErrorsFromIssues(parsed.error.issues),
    };
  }

  try {
    const publishAt = parsed.data.publishAt ? new Date(parsed.data.publishAt) : null;
    await prisma.post.create({
      data: { ...parsed.data, publishAt, authorId: admin.id },
    });

    await auditLog({
      action: "CREATE",
      entity: "Post",
      actorId: admin.id,
      metadata: { slug: parsed.data.slug, title: parsed.data.title },
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { error: "That slug is already in use. Choose another." };
    }
    throw error;
  }

  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/admin/posts");
  redirect("/admin/posts?created=1");
}

export async function updatePostAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const parsed = parsePost(formData);

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: fieldErrorsFromIssues(parsed.error.issues),
    };
  }

  try {
    const publishAt = parsed.data.publishAt ? new Date(parsed.data.publishAt) : null;
    await prisma.post.update({
      where: { id },
      data: { ...parsed.data, publishAt },
    });

    await auditLog({
      action: "UPDATE",
      entity: "Post",
      entityId: id,
      actorId: admin.id,
      metadata: { slug: parsed.data.slug, title: parsed.data.title },
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { error: "That slug is already in use. Choose another." };
    }
    if (typeof error === "object" && error !== null && (error as { code?: string }).code === "P2025") {
      return { error: "This post no longer exists." };
    }
    throw error;
  }

  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/admin/posts");
  redirect("/admin/posts?updated=1");
}

export async function deletePostAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();

  const id = String(formData.get("id") ?? "");

  try {
    await prisma.post.delete({ where: { id } });

    await auditLog({
      action: "DELETE",
      entity: "Post",
      entityId: id,
      actorId: admin.id,
    });
  } catch (error) {
    if (typeof error === "object" && error !== null && (error as { code?: string }).code === "P2025") {
      redirect("/admin/posts?missing=1");
    }
    throw error;
  }

  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/admin/posts");
  redirect("/admin/posts?deleted=1");
}

export async function bulkDeletePostsAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();

  const ids = formData.getAll("ids").map(String).filter(Boolean);

  if (ids.length === 0) {
    redirect("/admin/posts");
  }

  await prisma.post.deleteMany({ where: { id: { in: ids } } });

  await auditLog({
    action: "DELETE",
    entity: "Post",
    actorId: admin.id,
    metadata: { bulk: true, count: ids.length },
  });

  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/admin/posts");
  redirect("/admin/posts?deleted=1");
}

export async function togglePostAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const post = await prisma.post.findUnique({ where: { id } });

  if (!post) {
    redirect("/admin/posts?missing=1");
  }

  await prisma.post.update({
    where: { id },
    data: { published: !post.published },
  });

  await auditLog({
    action: "UPDATE",
    entity: "Post",
    entityId: id,
    actorId: admin.id,
    metadata: { published: !post.published, toggled: true },
  });

  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/admin/posts");
  redirect("/admin/posts");
}