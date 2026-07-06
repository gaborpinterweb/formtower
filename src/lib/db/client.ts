import { sql as vercelSql } from "@vercel/postgres";
import { drizzle } from "drizzle-orm/vercel-postgres";

import * as schema from "@/lib/db/schema";

export const db = drizzle(vercelSql, { schema });
