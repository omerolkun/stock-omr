"use server";

import { redirect } from "next/navigation";
import { Prisma, RequestedStaffRole } from "@/generated/prisma/client";
import { hashPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { requireSameOrigin } from "@/lib/request-origin";

const windowDuration = 15 * 60 * 1000;
let windowEndsAt = 0;
let attempts = 0;
let hashing = false;

export async function requestSignup(formData: FormData) {
  await requireSameOrigin("/signup?error=origin");

  const name = formData.get("name")?.toString().trim() ?? "";
  const surname = formData.get("surname")?.toString().trim() ?? "";
  const email = formData.get("email")?.toString().trim().toLowerCase() ?? "";
  const password = formData.get("password");
  const requestedRole = Object.values(RequestedStaffRole).find(
    (role) => role === formData.get("role"),
  );

  if (!name || name.length > 191 || !surname || surname.length > 191 ||
      email.length > 191 || !/^[^\s@]+@[^\s@]+$/.test(email) ||
      typeof password !== "string" || password.length < 15 || password.length > 128 ||
      !requestedRole) {
    redirect("/signup?error=invalid");
  }

  if (Date.now() >= windowEndsAt) {
    windowEndsAt = Date.now() + windowDuration;
    attempts = 0;
  }
  if (hashing || attempts >= 30) redirect("/signup?error=limit");

  attempts += 1;
  hashing = true;

  try {
    const passwordHash = await hashPassword(password);
    await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({ where: { email }, select: { id: true } });
      if (user) return;

      const request = await tx.signupRequest.create({
        data: { name, surname, email, passwordHash, requestedRole },
        select: { id: true },
      });

      await tx.auditLog.create({
        data: {
          actorName: email,
          action: "CREATE",
          targetType: "SignupRequest",
          targetId: request.id,
        },
      });
    });
  } catch (error) {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== "P2002") {
      throw error;
    }
    // A duplicate request keeps the original password and requested role.
  } finally {
    hashing = false;
  }

  redirect("/signup?status=received");
}
