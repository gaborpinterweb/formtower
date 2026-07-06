"use server";

import { redirect } from "next/navigation";

import { hashPassword } from "@/lib/auth/password";
import { setSessionCookie } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { getSingleUser } from "@/lib/db/queries";
import { users } from "@/lib/db/schema";
import { createId } from "@/lib/ids";
import { createAdminSchema } from "@/lib/validation";

export async function createAdminAction(formData: FormData): Promise<void> {
  const parsed = createAdminSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    redirect("/onboarding/admin?error=Please provide a valid email and password.");
  }

  if (parsed.data.password !== parsed.data.confirmPassword) {
    redirect("/onboarding/admin?error=Passwords do not match.");
  }

  const existingUser = await getSingleUser();
  if (existingUser) {
    redirect("/login?error=Administrator account already exists.");
  }

  const passwordHash = await hashPassword(parsed.data.password);

  const id = createId("usr");
  await db.insert(users).values({
    id,
    email: parsed.data.email,
    passwordHash,
  });

  await setSessionCookie(id);
  redirect("/onboarding/provider");
}
