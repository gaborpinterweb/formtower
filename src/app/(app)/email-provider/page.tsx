import { ProviderConfigForm } from "@/components/provider-config-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getProviderConfig } from "@/lib/email/service";
import { saveProviderAction } from "@/app/(app)/email-provider/actions";

export const dynamic = "force-dynamic";

type EmailProviderPageProps = {
  searchParams?: Promise<{ error?: string; success?: string }>;
};

export default async function EmailProviderPage({ searchParams }: EmailProviderPageProps) {
  const params = (await searchParams) ?? {};
  const provider = await getProviderConfig();

  return (
    <div className="space-y-6">
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Email Provider</CardTitle>
          <CardDescription>
            Mailgun is supported in the MVP. Configure credentials and test delivery.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ProviderConfigForm
            submitAction={saveProviderAction}
            submitLabel="Save Provider"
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
          {params.success ? <p className="text-sm text-emerald-600">{params.success}</p> : null}
        </CardContent>
      </Card>
    </div>
  );
}
