import Link from "next/link";
import { redirect } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getSessionUserId } from "@/lib/auth/session";
import { getAppState } from "@/lib/state";
import { loginAction } from "@/app/login/actions";

export const dynamic = "force-dynamic";

type LoginPageProps = {
  searchParams?: Promise<{ error?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const state = await getAppState();
  if (!state.hasUser) {
    redirect("/onboarding/admin");
  }

  const sessionUserId = await getSessionUserId();
  if (sessionUserId) {
    redirect(state.hasProvider ? "/dashboard" : "/onboarding/provider");
  }

  const params = (await searchParams) ?? {};

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md items-center px-5 py-12">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Welcome back</CardTitle>
          <CardDescription>Sign in to your FormTower dashboard.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={loginAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" required />
            </div>

            {params.error ? <p className="text-sm text-red-600">{params.error}</p> : null}

            <Button type="submit" className="w-full">
              Sign In
            </Button>
          </form>

          {!state.hasProvider ? (
            <p className="mt-3 text-xs text-zinc-500">
              Provider setup is still incomplete.
              {" "}
              <Link href="/onboarding/provider" className="underline">
                Continue onboarding
              </Link>
              .
            </p>
          ) : null}
        </CardContent>
      </Card>
    </main>
  );
}
