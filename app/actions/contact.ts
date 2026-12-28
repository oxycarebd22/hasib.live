"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auditLog } from "@/lib/audit";
import { fieldErrorsFromIssues, type FormState } from "@/lib/form-state";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(80, "Name is too long."),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  message: z.string().trim().min(10, "Message must be at least 10 characters.").max(5000, "Message is too long."),
});

export async function submitContactAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: fieldErrorsFromIssues(parsed.error.issues),
    };
  }

  await prisma.contactMessage.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      message: parsed.data.message,
    },
  });

  await auditLog({
    action: "CREATE",
    entity: "ContactMessage",
    metadata: { name: parsed.data.name, email: parsed.data.email },
  });

  revalidatePath("/");

  return { success: "Thanks for your message. It has been saved and I will get back to you soon." };
}