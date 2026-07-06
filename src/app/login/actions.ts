"use server";

import { redirect } from "next/navigation";

import { setSessionCookie } from "@/lib/auth/session";
import { getUserByEmail } from "@/lib/db/queries";
import { verifyPassword } from "@/lib/auth/password";
import { loginSchema } from "@/lib/validation";

export async function loginAction(formData: FormData): Promise<void> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    redirect("/login?error=Invalid email or password format.");
  }

  const user = await getUserByEmail(parsed.data.email);
  if (!user) {
    redirect("/login?error=Invalid credentials.");
  }

  const valid = await verifyPassword(parsed.data.password, user.passwordHash);
  if (!valid) {
    redirect("/login?error=Invalid credentials.");
  }

  await setSessionCookie(user.id);
  redirect("/dashboard");
}
