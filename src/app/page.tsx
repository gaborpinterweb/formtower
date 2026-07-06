import { redirect } from "next/navigation";

import { getSessionUserId } from "@/lib/auth/session";
import { getAppState } from "@/lib/state";

export const dynamic = "force-dynamic";

export default async function Home() {
  const state = await getAppState();
  const sessionUserId = await getSessionUserId();

  if (!state.hasUser) {
    redirect("/onboarding/admin");
  }

  if (!sessionUserId) {
    redirect("/login");
  }

  if (!state.hasProvider) {
    redirect("/onboarding/provider");
  }

  redirect("/dashboard");
}
