"use server";

import { redirect } from "next/navigation";
import { verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { requireSameOrigin } from "@/lib/request-origin";
import { endSession, startSession } from "@/lib/session";

const windowDuration = 15 * 60 * 1000;
const attempts = new Map<string, number>();
let windowEndsAt = 0;
let activeChecks = 0;

export async function signIn(formData: FormData) {
  await requireSameOrigin("/login?error=origin");

  const email = formData.get("email")?.toString().trim().toLowerCase() ?? "";
  const password = formData.get("password")?.toString() ?? "";
  if (!email || email.length > 191 || !password || password.length > 128) {
    redirect("/login?error=credentials");
  }

  if (Date.now() >= windowEndsAt) {
    attempts.clear();
    windowEndsAt = Date.now() + windowDuration;
  }

  const accountAttempts = attempts.get(email) ?? 0;
  if (accountAttempts >= 5 || attempts.size >= 1000 || activeChecks >= 2) {
    redirect("/login?error=limit");
  }

  attempts.set(email, accountAttempts + 1);
  activeChecks += 1;
  try {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, passwordHash: true },
    });

    if (!(await verifyPassword(password, user?.passwordHash ?? null)) || !user) {
      redirect("/login?error=credentials");
    }

    await startSession(user.id);
    attempts.delete(email);
  } finally {
    activeChecks -= 1;
  }

  redirect("/dashboard");
}

export async function signOut() {
  await requireSameOrigin("/login?error=origin");
  await endSession();
  redirect("/login");
}
