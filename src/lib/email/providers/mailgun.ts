import type {
  EmailProviderClient,
  SendEmailInput,
  TestConnectionInput,
} from "@/lib/email/types";

const MAILGUN_API_BASE = process.env.MAILGUN_API_BASE_URL || "https://api.mailgun.net";

async function sendViaMailgun(input: SendEmailInput): Promise<void> {
  const endpoint = `${MAILGUN_API_BASE}/v3/${input.domain}/messages`;

  const body = new URLSearchParams();
  body.set("from", `${input.fromName} <${input.fromAddress}>`);
  body.set("to", input.to.join(","));
  body.set("subject", input.subject);
  body.set("text", input.text);

  if (input.replyTo) {
    body.set("h:Reply-To", input.replyTo);
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`api:${input.apiKey}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`Mailgun send failed (${response.status}): ${details}`);
  }
}

export const mailgunClient: EmailProviderClient = {
  async sendEmail(input: SendEmailInput): Promise<void> {
    await sendViaMailgun(input);
  },

  async testConnection(input: TestConnectionInput): Promise<void> {
    await sendViaMailgun({
      domain: input.domain,
      apiKey: input.apiKey,
      fromName: input.fromName,
      fromAddress: input.fromAddress,
      to: [input.fromAddress],
      subject: "FormTower Mailgun connection test",
      text: "Success! FormTower can send email with your Mailgun credentials.",
    });
  },
};
