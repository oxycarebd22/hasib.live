import { z } from "zod";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const httpUrl = z
  .string()
  .trim()
  .max(500)
  .refine((value) => value === "" || value.startsWith("/") || /^https?:\/\//i.test(value), {
    message: "Enter an absolute URL starting with http:// or https://, or a root-relative path.",
  });

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export const postInputSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters.").max(140, "Title is too long."),
  slug: z.string().trim().regex(slugPattern, "Use only lowercase letters, numbers, and single hyphens."),
  excerpt: z.string().trim().min(10, "Excerpt must be at least 10 characters.").max(300, "Excerpt is too long."),
  content: z.string().min(1, "Post content is required."),
  coverImage: httpUrl.optional().default(""),
  published: z.boolean().default(true),
  status: z.enum(["draft", "scheduled", "published", "archived"]).default("published"),
  publishAt: z.string().optional().default(""),
  tags: z.array(z.string().trim().min(1)).default([]),
});

export const projectInputSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters.").max(140, "Title is too long."),
  slug: z.string().trim().regex(slugPattern, "Use only lowercase letters, numbers, and single hyphens."),
  summary: z.string().trim().min(10, "Summary must be at least 10 characters.").max(300, "Summary is too long."),
  description: z.string().trim().min(1, "Description is required."),
  image: httpUrl.optional().default(""),
  link: httpUrl.optional().default(""),
  featured: z.boolean().default(false),
  tags: z.array(z.string().trim().min(1)).default([]),
});