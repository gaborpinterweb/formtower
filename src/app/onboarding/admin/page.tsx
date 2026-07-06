import { redirect } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getSessionUserId } from "@/lib/auth/session";
import { getAppState } from "@/lib/state";
import { createAdminAction } from "@/app/onboarding/admin/actions";

export const dynamic = "force-dynamic";

type AdminOnboardingPageProps = {
  searchParams?: Promise<{ error?: string }>;
};

export default async function AdminOnboardingPage({
  searchParams,
}: AdminOnboardingPageProps) {
  const state = await getAppState();
  if (state.hasUser) {
    const sessionUserId = await getSessionUserId();
    redirect(sessionUserId ? "/onboarding/provider" : "/login");
  }

  const params = (await searchParams) ?? {};

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-lg items-center px-5 py-12">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Step 1 — Create administrator account</CardTitle>
          <CardDescription>
            FormTower is a single-user app. This account will be the only administrator.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={createAdminAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" required minLength={8} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm password</Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                minLength={8}
              />
            </div>

            {params.error ? <p className="text-sm text-red-600">{params.error}</p> : null}

            <Button type="submit" className="w-full">
              Continue to Email Provider
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
