import { sql } from "drizzle-orm";

import { db } from "@/lib/db/client";
import { ensureDatabase } from "@/lib/db/bootstrap";
import { providers, users } from "@/lib/db/schema";

type AppState = {
  hasUser: boolean;
  hasProvider: boolean;
};

export async function getAppState(): Promise<AppState> {
  await ensureDatabase();

  const [userCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(users);

  const [providerCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(providers);

  return {
    hasUser: Number(userCount?.count ?? 0) > 0,
    hasProvider: Number(providerCount?.count ?? 0) > 0,
  };
}
