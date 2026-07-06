"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ProviderConfigFormProps = {
  submitLabel: string;
  submitAction: (formData: FormData) => Promise<void>;
  initialValues?: {
    apiKey?: string;
    domain?: string;
    defaultFromName?: string;
    defaultFromAddress?: string;
  };
};

export function ProviderConfigForm({
  submitLabel,
  submitAction,
  initialValues,
}: ProviderConfigFormProps) {
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  async function handleTestConnection(formElement: HTMLFormElement) {
    setIsTesting(true);
    setTestResult(null);

    try {
      const data = new FormData(formElement);
      const payload = {
        type: "mailgun",
        apiKey: String(data.get("apiKey") ?? ""),
        domain: String(data.get("domain") ?? ""),
        defaultFromName: String(data.get("defaultFromName") ?? ""),
        defaultFromAddress: String(data.get("defaultFromAddress") ?? ""),
      };

      const response = await fetch("/api/provider/test", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as { success?: boolean; error?: string };
      setTestResult({
        ok: Boolean(result.success),
        message: result.success
          ? "Connection successful."
          : result.error || "Connection failed.",
      });
    } catch {
      setTestResult({
        ok: false,
        message: "Connection test failed unexpectedly.",
      });
    } finally {
      setIsTesting(false);
    }
  }

  return (
    <form action={submitAction} className="space-y-4">
      <input type="hidden" name="type" value="mailgun" />

      <div className="space-y-2">
        <Label htmlFor="apiKey">Mailgun API key</Label>
        <Input
          id="apiKey"
          name="apiKey"
          defaultValue={initialValues?.apiKey}
          required
          placeholder="key-xxxxxxxxxxxxxxxxxxxx"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="domain">Mailgun domain</Label>
        <Input
          id="domain"
          name="domain"
          defaultValue={initialValues?.domain}
          required
          placeholder="mg.example.com"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="defaultFromName">Default from name</Label>
        <Input
          id="defaultFromName"
          name="defaultFromName"
          defaultValue={initialValues?.defaultFromName}
          required
          placeholder="Client Website"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="defaultFromAddress">Default from address</Label>
        <Input
          id="defaultFromAddress"
          name="defaultFromAddress"
          defaultValue={initialValues?.defaultFromAddress}
          required
          type="email"
          placeholder="forms@mg.example.com"
        />
      </div>

      <div className="flex flex-col gap-3 pt-2 sm:flex-row">
        <Button
          type="button"
          variant="outline"
          onClick={(event) => {
            const form = event.currentTarget.closest("form");
            if (!form) return;
            void handleTestConnection(form);
          }}
          disabled={isTesting}
        >
          {isTesting ? "Testing..." : "Test Connection"}
        </Button>
        <Button type="submit">{submitLabel}</Button>
      </div>

      {testResult ? (
        <p className={testResult.ok ? "text-sm text-emerald-600" : "text-sm text-red-600"}>
          {testResult.message}
        </p>
      ) : null}
    </form>
  );
}
