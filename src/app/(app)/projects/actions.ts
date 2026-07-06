"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { db } from "@/lib/db/client";
import { formAllowedDomains, formRecipients, forms, projects } from "@/lib/db/schema";
import { createId, createPublicToken } from "@/lib/ids";
import {
  createFormSchema,
  createProjectSchema,
  normalizeDomains,
  normalizeRecipients,
} from "@/lib/validation";

const emailSchema = z.email();

export async function createProjectAction(formData: FormData): Promise<void> {
  const parsed = createProjectSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
  });

  if (!parsed.success) {
    redirect("/projects?error=Invalid project fields.");
  }

  await db.insert(projects).values({
    id: createId("prj"),
    name: parsed.data.name,
    description: parsed.data.description || null,
  });

  redirect("/projects?success=Project created.");
}

export async function createFormAction(formData: FormData): Promise<void> {
  const parsed = createFormSchema.safeParse({
    projectId: formData.get("projectId"),
    name: formData.get("name"),
    allowedDomainsRaw: formData.get("allowedDomainsRaw"),
    recipientsRaw: formData.get("recipientsRaw"),
    successRedirect: formData.get("successRedirect"),
  });

  if (!parsed.success) {
    redirect("/projects?error=Invalid form fields.");
  }

  const allowedDomains = normalizeDomains(parsed.data.allowedDomainsRaw);
  if (!allowedDomains.length) {
    redirect("/projects?error=At least one allowed domain is required.");
  }

  const recipients = normalizeRecipients(parsed.data.recipientsRaw);
  if (!recipients.length) {
    redirect("/projects?error=At least one recipient is required.");
  }

  for (const recipient of recipients) {
    const valid = emailSchema.safeParse(recipient);
    if (!valid.success) {
      redirect(`/projects?error=Invalid recipient email: ${encodeURIComponent(recipient)}`);
    }
  }

  const formId = createId("frm");
  await db.insert(forms).values({
    id: formId,
    projectId: parsed.data.projectId,
    name: parsed.data.name,
    token: createPublicToken("fm"),
    successRedirect: parsed.data.successRedirect || null,
  });

  if (recipients.length) {
    await db.insert(formRecipients).values(
      recipients.map((recipient) => ({
        id: createId("rpt"),
        formId,
        email: recipient,
      })),
    );
  }

  if (allowedDomains.length) {
    await db.insert(formAllowedDomains).values(
      allowedDomains.map((domain) => ({
        id: createId("dom"),
        formId,
        domain,
      })),
    );
  }

  redirect("/projects?success=Form created.");
}
