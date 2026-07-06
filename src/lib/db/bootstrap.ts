import { sql } from "drizzle-orm";

import { db } from "@/lib/db/client";

let bootstrapPromise: Promise<void> | undefined;

async function runBootstrap(): Promise<void> {
  await db.execute(sql`
    create table if not exists "user" (
      "id" text primary key,
      "email" text not null unique,
      "password_hash" text not null,
      "created_at" timestamptz not null default now()
    );
  `);

  await db.execute(sql`
    create table if not exists "provider" (
      "id" text primary key,
      "type" text not null unique,
      "api_key" text not null,
      "domain" text not null,
      "default_from_name" text not null,
      "default_from_address" text not null,
      "created_at" timestamptz not null default now(),
      "updated_at" timestamptz not null default now()
    );
  `);

  await db.execute(sql`
    create table if not exists "project" (
      "id" text primary key,
      "name" text not null,
      "description" text,
      "created_at" timestamptz not null default now()
    );
  `);

  await db.execute(sql`
    create table if not exists "form" (
      "id" text primary key,
      "project_id" text not null references "project"("id") on delete cascade,
      "name" text not null,
      "token" text not null unique,
      "success_redirect" text,
      "created_at" timestamptz not null default now()
    );
  `);

  await db.execute(sql`
    create table if not exists "form_recipient" (
      "id" text primary key,
      "form_id" text not null references "form"("id") on delete cascade,
      "email" text not null
    );
  `);

  await db.execute(sql`
    create table if not exists "form_allowed_domain" (
      "id" text primary key,
      "form_id" text not null references "form"("id") on delete cascade,
      "domain" text not null
    );
  `);

  await db.execute(sql`
    create table if not exists "submission" (
      "id" text primary key,
      "form_id" text not null references "form"("id") on delete cascade,
      "payload" jsonb not null,
      "ip" text,
      "user_agent" text,
      "status" text not null,
      "error" text,
      "created_at" timestamptz not null default now()
    );
  `);
}

export async function ensureDatabase(): Promise<void> {
  if (!bootstrapPromise) {
    bootstrapPromise = runBootstrap();
  }

  return bootstrapPromise;
}
