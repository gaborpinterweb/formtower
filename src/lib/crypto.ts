import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

import { getAppEncryptionKey } from "@/lib/env";

const ALGORITHM = "aes-256-gcm";
const IV_BYTES = 12;

export function encryptSecret(value: string): string {
  const key = getAppEncryptionKey();
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv(ALGORITHM, key, iv);

  const encrypted = Buffer.concat([
    cipher.update(value, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  return [iv, authTag, encrypted]
    .map((part) => part.toString("base64url"))
    .join(".");
}

export function decryptSecret(value: string): string {
  const [ivRaw, authTagRaw, payloadRaw] = value.split(".");
  if (!ivRaw || !authTagRaw || !payloadRaw) {
    throw new Error("Encrypted value is malformed.");
  }

  const key = getAppEncryptionKey();
  const iv = Buffer.from(ivRaw, "base64url");
  const authTag = Buffer.from(authTagRaw, "base64url");
  const payload = Buffer.from(payloadRaw, "base64url");

  const decipher = createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([decipher.update(payload), decipher.final()]);
  return decrypted.toString("utf8");
}
