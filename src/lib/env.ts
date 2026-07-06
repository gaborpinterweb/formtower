const ENCRYPTION_KEY_BYTES = 32;

function normalizeKey(raw: string): Buffer {
  const value = raw.trim();

  if (/^[0-9a-fA-F]{64}$/.test(value)) {
    return Buffer.from(value, "hex");
  }

  const base64Buffer = Buffer.from(value, "base64");
  if (base64Buffer.length === ENCRYPTION_KEY_BYTES) {
    return base64Buffer;
  }

  const utf8Buffer = Buffer.from(value, "utf8");
  if (utf8Buffer.length === ENCRYPTION_KEY_BYTES) {
    return utf8Buffer;
  }

  throw new Error(
    "APP_ENCRYPTION_KEY must be 32 bytes (base64, hex, or raw 32-char string).",
  );
}

export function getAppEncryptionKey(): Buffer {
  const raw = process.env.APP_ENCRYPTION_KEY;
  if (!raw) {
    throw new Error("APP_ENCRYPTION_KEY is required.");
  }

  return normalizeKey(raw);
}

export function getSessionSecret(): string {
  return process.env.SESSION_SECRET || process.env.APP_ENCRYPTION_KEY || "";
}

export function getAppBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.APP_BASE_URL ||
    "http://localhost:3000"
  );
}
