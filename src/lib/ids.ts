import { randomBytes } from "node:crypto";

function randomSlug(size = 18): string {
  return randomBytes(size).toString("base64url");
}

export function createId(prefix: string): string {
  return `${prefix}_${randomSlug(12)}`;
}

export function createPublicToken(prefix: string): string {
  return `${prefix}_${randomSlug(18)}`;
}
