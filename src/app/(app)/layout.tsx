import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { getSessionUserId } from "@/lib/auth/session";
import { getAppState } from "@/lib/state";
import { logoutAction } from "@/app/(app)/actions";

export const dynamic = "force-dynamic";

type AppLayoutProps = {
  children: ReactNode;
};

export default async function AppLayout({ children }: AppLayoutProps) {
  const state = await getAppState();
  if (!state.hasUser) {
    redirect("/onboarding/admin");
  }

  const userId = await getSessionUserId();
  if (!userId) {
    redirect("/login");
  }

  if (!state.hasProvider) {
    redirect("/onboarding/provider");
  }

  return (
    <div className="min-h-screen md:flex">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-zinc-200 bg-white px-6 py-4">
          <div>
            <h1 className="text-base font-semibold tracking-tight">FormTower</h1>
            <p className="text-xs text-zinc-500">Receive form submissions and forward by email.</p>
          </div>

          <form action={logoutAction}>
            <Button type="submit" variant="outline" size="sm">
              Sign out
            </Button>
          </form>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
