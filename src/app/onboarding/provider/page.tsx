import { redirect } from "next/navigation";

import { ProviderConfigForm } from "@/components/provider-config-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getSessionUserId } from "@/lib/auth/session";
import { getProviderConfig } from "@/lib/email/service";
import { getAppState } from "@/lib/state";
import { saveProviderOnboardingAction } from "@/app/onboarding/provider/actions";

export const dynamic = "force-dynamic";

type ProviderOnboardingPageProps = {
  searchParams?: Promise<{ error?: string }>;
};

export default async function ProviderOnboardingPage({
  searchParams,
}: ProviderOnboardingPageProps) {
  const state = await getAppState();
  if (!state.hasUser) {
    redirect("/onboarding/admin");
  }

  const sessionUserId = await getSessionUserId();
  if (!sessionUserId) {
    redirect("/login");
  }

  const provider = await getProviderConfig();
  const params = (await searchParams) ?? {};

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl items-center px-5 py-12">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Step 2 & 3 — Configure Mailgun</CardTitle>
          <CardDescription>
            Choose your provider and test the connection before finishing onboarding.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ProviderConfigForm
            submitLabel={state.hasProvider ? "Update Provider" : "Complete Onboarding"}
            submitAction={saveProviderOnboardingAction}
            initialValues={
              provider
                ? {
                    apiKey: provider.apiKey,
                    domain: provider.domain,
                    defaultFromName: provider.defaultFromName,
                    defaultFromAddress: provider.defaultFromAddress,
                  }
                : undefined
            }
          />

          {params.error ? <p className="text-sm text-red-600">{params.error}</p> : null}
        </CardContent>
      </Card>
    </main>
  );
}
