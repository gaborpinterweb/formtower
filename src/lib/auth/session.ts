import { createHmac, timingSafeEqual } from "node:crypto";

import { cookies } from "next/headers";

import { getSessionSecret } from "@/lib/env";

const SESSION_COOKIE_NAME = "formtower_session";
const THIRTY_DAYS = 60 * 60 * 24 * 30;

type SessionPayload = {
  userId: string;
  exp: number;
};

function signPayload(payload: string): string {
  const secret = getSessionSecret();
  if (!secret) {
    throw new Error("SESSION_SECRET or APP_ENCRYPTION_KEY must be configured.");
  }

  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function encodeSession(payload: SessionPayload): string {
  const serialized = JSON.stringify(payload);
  const body = Buffer.from(serialized, "utf8").toString("base64url");
  const signature = signPayload(body);
  return `${body}.${signature}`;
}

function decodeSession(token: string): SessionPayload | null {
  try {
    const [body, signature] = token.split(".");
    if (!body || !signature) {
      return null;
    }

    const expectedSignature = signPayload(body);
    const actualBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expectedSignature);

    if (actualBuffer.length !== expectedBuffer.length) {
      return null;
    }

    if (!timingSafeEqual(actualBuffer, expectedBuffer)) {
      return null;
    }

    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (typeof parsed?.userId !== "string" || typeof parsed?.exp !== "number") {
      return null;
    }

    if (Date.now() >= parsed.exp) {
      return null;
    }

    return parsed as SessionPayload;
  } catch {
    return null;
  }
}

export async function setSessionCookie(userId: string): Promise<void> {
  const expires = Date.now() + THIRTY_DAYS * 1000;
  const token = encodeSession({ userId, exp: expires });
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: THIRTY_DAYS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE_NAME);
}

export async function getSessionUserId(): Promise<string | null> {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE_NAME)?.value;
  if (!raw) {
    return null;
  }

  const decoded = decodeSession(raw);
  return decoded?.userId ?? null;
}
