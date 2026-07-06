"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

import { encryptSecret } from "@/lib/crypto";
import { db } from "@/lib/db/client";
import { getProvider } from "@/lib/db/queries";
import { providers } from "@/lib/db/schema";
import { createId } from "@/lib/ids";
import { providerSchema } from "@/lib/validation";

export async function saveProviderAction(formData: FormData): Promise<void> {
  const parsed = providerSchema.safeParse({
    type: formData.get("type"),
    apiKey: formData.get("apiKey"),
    domain: formData.get("domain"),
    defaultFromName: formData.get("defaultFromName"),
    defaultFromAddress: formData.get("defaultFromAddress"),
  });

  if (!parsed.success) {
    redirect("/email-provider?error=Please fill all fields correctly.");
  }

  const existingProvider = await getProvider();
  const encryptedApiKey = encryptSecret(parsed.data.apiKey);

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

  redirect("/email-provider?success=Provider configuration saved.");
}
