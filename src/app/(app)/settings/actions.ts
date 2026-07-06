"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { getSessionUserId } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { users } from "@/lib/db/schema";
import { getSingleUser } from "@/lib/db/queries";

export async function changePasswordAction(formData: FormData): Promise<void> {
  const userId = await getSessionUserId();
  if (!userId) {
    redirect("/login?error=Please sign in.");
  }

  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (newPassword.length < 8) {
    redirect("/settings?error=New password must be at least 8 characters.");
  }

  if (newPassword !== confirmPassword) {
    redirect("/settings?error=Password confirmation does not match.");
  }

  const user = await getSingleUser();
  if (!user) {
    redirect("/login?error=Account not found.");
  }

  const matches = await verifyPassword(currentPassword, user.passwordHash);
  if (!matches) {
    redirect("/settings?error=Current password is incorrect.");
  }

  const passwordHash = await hashPassword(newPassword);
  await db.update(users).set({ passwordHash }).where(eq(users.id, user.id));

  redirect("/settings?success=Password updated.");
}
