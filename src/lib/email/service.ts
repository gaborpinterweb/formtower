import { eq } from "drizzle-orm";

import { decryptSecret } from "@/lib/crypto";
import { db } from "@/lib/db/client";
import { ensureDatabase } from "@/lib/db/bootstrap";
import { forms, formRecipients, projects, providers } from "@/lib/db/schema";
import { mailgunClient } from "@/lib/email/providers/mailgun";
import type { EmailProviderClient, EmailProviderType } from "@/lib/email/types";

type ProviderConfig = {
  type: EmailProviderType;
  apiKey: string;
  domain: string;
  defaultFromName: string;
  defaultFromAddress: string;
};

function getProviderClient(type: EmailProviderType): EmailProviderClient {
  if (type === "mailgun") {
    return mailgunClient;
  }

  throw new Error(`Unsupported provider type: ${type}`);
}

export async function getProviderConfig(): Promise<ProviderConfig | null> {
  await ensureDatabase();
  const [provider] = await db.select().from(providers).limit(1);
  if (!provider) {
    return null;
  }

  return {
    type: provider.type as EmailProviderType,
    apiKey: decryptSecret(provider.apiKey),
    domain: provider.domain,
    defaultFromName: provider.defaultFromName,
    defaultFromAddress: provider.defaultFromAddress,
  };
}

export async function testProviderConnection(input: ProviderConfig): Promise<void> {
  const client = getProviderClient(input.type);
  await client.testConnection({
    domain: input.domain,
    apiKey: input.apiKey,
    fromName: input.defaultFromName,
    fromAddress: input.defaultFromAddress,
  });
}

type SendSubmissionEmailInput = {
  formId: string;
  payload: Record<string, unknown>;
  domain: string;
  ip: string | null;
  userAgent: string | null;
  replyTo?: string;
  submittedAt: Date;
};

export async function sendSubmissionEmail(
  input: SendSubmissionEmailInput,
): Promise<void> {
  const provider = await getProviderConfig();
  if (!provider) {
    throw new Error("Email provider is not configured.");
  }

  const [form] = await db
    .select({
      name: forms.name,
      projectName: projects.name,
    })
    .from(forms)
    .innerJoin(projects, eq(projects.id, forms.projectId))
    .where(eq(forms.id, input.formId))
    .limit(1);

  if (!form) {
    throw new Error("Form not found.");
  }

  const recipients = await db
    .select({ email: formRecipients.email })
    .from(formRecipients)
    .where(eq(formRecipients.formId, input.formId));

  const to = recipients.map((recipient) => recipient.email);
  if (!to.length) {
    throw new Error("No recipients are configured for this form.");
  }

  const bodyLines = [
    `Project: ${form.projectName}`,
    `Form: ${form.name}`,
    `Timestamp: ${input.submittedAt.toISOString()}`,
    `Domain: ${input.domain}`,
    `IP Address: ${input.ip ?? "unknown"}`,
    `User Agent: ${input.userAgent ?? "unknown"}`,
    "",
    "Submitted Fields:",
    ...Object.entries(input.payload).map(([key, value]) => {
      return `${key}: ${JSON.stringify(value)}`;
    }),
  ];

  const client = getProviderClient(provider.type);
  await client.sendEmail({
    domain: provider.domain,
    apiKey: provider.apiKey,
    fromName: provider.defaultFromName,
    fromAddress: provider.defaultFromAddress,
    to,
    subject: `[FormTower] ${form.projectName} - ${form.name}`,
    text: bodyLines.join("\n"),
    replyTo: input.replyTo,
  });
}

