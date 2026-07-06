import { redirect } from "next/navigation";

import { getAppState } from "@/lib/state";
import { getSessionUserId } from "@/lib/auth/session";

export async function requireSessionUserId(): Promise<string> {
  const userId = await getSessionUserId();
  if (!userId) {
    redirect("/login");
  }

  return userId;
}

export async function requireConfiguredApp(): Promise<void> {
  const state = await getAppState();
  if (!state.hasUser) {
    redirect("/onboarding/admin");
  }

  if (!state.hasProvider) {
    redirect("/onboarding/provider");
  }
}
