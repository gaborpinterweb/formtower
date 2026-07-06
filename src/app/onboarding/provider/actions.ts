"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";

import { getSessionUserId } from "@/lib/auth/session";
import { encryptSecret } from "@/lib/crypto";
import { db } from "@/lib/db/client";
import { getProvider } from "@/lib/db/queries";
import { providers } from "@/lib/db/schema";
import { createId } from "@/lib/ids";
import { providerSchema } from "@/lib/validation";

export async function saveProviderOnboardingAction(formData: FormData): Promise<void> {
  const userId = await getSessionUserId();
  if (!userId) {
    redirect("/login?error=Please sign in first.");
  }

  const parsed = providerSchema.safeParse({
    type: formData.get("type"),
    apiKey: formData.get("apiKey"),
    domain: formData.get("domain"),
    defaultFromName: formData.get("defaultFromName"),
    defaultFromAddress: formData.get("defaultFromAddress"),
  });

  if (!parsed.success) {
    redirect("/onboarding/provider?error=Please fill all provider fields correctly.");
  }

  const encryptedApiKey = encryptSecret(parsed.data.apiKey);
  const existingProvider = await getProvider();

  if (!existingProvider) {
    await db.insert(providers).values({
      id: createId("prv"),
      type: parsed.data.type,
      apiKey: encryptedApiKey,
      domain: parsed.data.domain,
      defaultFromName: parsed.data.defaultFromName,
      defaultFromAddress: parsed.data.defaultFromAddress,
    });
  } else {
    await db
      .update(providers)
      .set({
        type: parsed.data.type,
        apiKey: encryptedApiKey,
        domain: parsed.data.domain,
        defaultFromName: parsed.data.defaultFromName,
        defaultFromAddress: parsed.data.defaultFromAddress,
        updatedAt: new Date(),
      })
      .where(eq(providers.id, existingProvider.id));
  }

  redirect("/dashboard");
}
