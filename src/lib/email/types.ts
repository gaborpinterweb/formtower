export type EmailProviderType = "mailgun";

export type SendEmailInput = {
  domain: string;
  apiKey: string;
  fromName: string;
  fromAddress: string;
  to: string[];
  subject: string;
  text: string;
  replyTo?: string;
};

export type TestConnectionInput = {
  domain: string;
  apiKey: string;
  fromName: string;
  fromAddress: string;
};

export interface EmailProviderClient {
  sendEmail(input: SendEmailInput): Promise<void>;
  testConnection(input: TestConnectionInput): Promise<void>;
}
