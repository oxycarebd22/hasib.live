"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { auditLog } from "@/lib/audit";
import { fieldErrorsFromIssues, type FormState } from "@/lib/form-state";
import { projectInputSchema } from "@/lib/validation";
import { slugify } from "@/lib/slug";

function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object" && error !== null && (error as { code?: string }).code === "P2002";
}

function parseProject(formData: FormData) {
  const title = String(formData.get("title") ?? "");
  const raw = {
    title,
    slug: slugify(String(formData.get("slug") ?? "") || slugify(title)),
    summary: String(formData.get("summary") ?? ""),
    description: String(formData.get("description") ?? ""),
    image: String(formData.get("image") ?? "").trim(),
    link: String(formData.get("link") ?? "").trim(),
    featured: formData.get("featured") === "on",
    tags: String(formData.get("tags") ?? "")
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
  };

  return projectInputSchema.safeParse(raw);
}

export async function createProjectAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await requirePermission("projects:write");
  const parsed = parseProject(formData);

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: fieldErrorsFromIssues(parsed.error.issues),
    };
  }

  try {
    await prisma.project.create({
      data: { ...parsed.data, ownerId: admin.id },
    });

    await auditLog({
      action: "CREATE",
      entity: "Project",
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
  revalidatePath("/projects");
  revalidatePath("/admin/projects");
  redirect("/admin/projects?created=1");
}

export async function updateProjectAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await requirePermission("projects:write");
  const id = String(formData.get("id") ?? "");
  const parsed = parseProject(formData);

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: fieldErrorsFromIssues(parsed.error.issues),
    };
  }

  try {
    await prisma.project.update({
      where: { id },
      data: parsed.data,
    });

    await auditLog({
      action: "UPDATE",
      entity: "Project",
      entityId: id,
      actorId: admin.id,
      metadata: { slug: parsed.data.slug, title: parsed.data.title },
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { error: "That slug is already in use. Choose another." };
    }
    if (typeof error === "object" && error !== null && (error as { code?: string }).code === "P2025") {
      return { error: "This project no longer exists." };
    }
    throw error;
  }

  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/admin/projects");
  redirect("/admin/projects?updated=1");
}

export async function deleteProjectAction(formData: FormData): Promise<void> {
  const admin = await requirePermission("projects:write");

  const id = String(formData.get("id") ?? "");

  try {
    await prisma.project.delete({ where: { id } });

    await auditLog({
      action: "DELETE",
      entity: "Project",
      entityId: id,
      actorId: admin.id,
    });
  } catch (error) {
    if (typeof error === "object" && error !== null && (error as { code?: string }).code === "P2025") {
      redirect("/admin/projects?missing=1");
    }
    throw error;
  }

  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/admin/projects");
  redirect("/admin/projects?deleted=1");
}