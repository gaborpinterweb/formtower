import { z } from "zod";

import { splitList } from "@/lib/utils";

export const loginSchema = z.object({
  email: z.email().transform((value) => value.toLowerCase().trim()),
  password: z.string().min(8).max(128),
});

export const createAdminSchema = z.object({
  email: z.email().transform((value) => value.toLowerCase().trim()),
  password: z.string().min(8).max(128),
  confirmPassword: z.string().min(8).max(128),
});

export const providerSchema = z.object({
  type: z.literal("mailgun"),
  apiKey: z.string().min(8),
  domain: z.string().min(3),
  defaultFromName: z.string().min(2).max(120),
  defaultFromAddress: z.email(),
});

export const createProjectSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(280).optional(),
});

export const createFormSchema = z.object({
  projectId: z.string().min(1),
  name: z.string().trim().min(2).max(120),
  allowedDomainsRaw: z.string().min(1),
  recipientsRaw: z.string().min(1),
  successRedirect: z.url().optional().or(z.literal("")),
});

export function normalizeDomains(raw: string): string[] {
  const domains = splitList(raw).map((domain) => {
    const candidate = domain.replace(/^https?:\/\//i, "").split("/")[0] ?? "";
    return candidate.toLowerCase().trim().replace(/\.$/, "");
  });

  return Array.from(new Set(domains.filter(Boolean)));
}

export function normalizeRecipients(raw: string): string[] {
  const recipients = splitList(raw).map((entry) => entry.toLowerCase().trim());
  return Array.from(new Set(recipients.filter(Boolean)));
}
