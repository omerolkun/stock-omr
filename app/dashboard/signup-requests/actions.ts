"use server";

import { redirect } from "next/navigation";
import { Prisma, RequestedStaffRole } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireSameOrigin } from "@/lib/request-origin";
import { getCurrentUser } from "@/lib/session";

const requestsPath = "/dashboard/signup-requests";

export async function reviewSignup(formData: FormData) {
  await requireSameOrigin(`${requestsPath}?error=origin`);
  const owner = await getCurrentUser();
  if (!owner) redirect("/login");
  if (owner.role !== "OWNER") redirect("/dashboard");

  const id = Number(formData.get("id"));
  const decision = formData.get("decision");
  const role = Object.values(RequestedStaffRole).find((value) => value === formData.get("role"));
  if (!Number.isInteger(id) || id < 1 || id > 2147483647 ||
      (decision !== "reject" && (decision !== "approve" || !role))) {
    redirect(`${requestsPath}?error=invalid`);
  }

  try {
    await prisma.$transaction(async (tx) => {
      const pendingRequest = { id, status: 0 };
      if (decision === "approve" && role) {
        const request = await tx.signupRequest.findUniqueOrThrow({ where: pendingRequest });
        if (!request.passwordHash) redirect(`${requestsPath}?error=invalid`);

        await tx.signupRequest.update({
          where: pendingRequest,
          data: { status: 1, passwordHash: null },
        });
        const user = await tx.user.create({
          data: {
            name: request.name,
            surname: request.surname,
            email: request.email,
            passwordHash: request.passwordHash,
            role,
          },
          select: { id: true },
        });
        await tx.auditLog.create({
          data: {
            actorId: owner.id,
            actorName: owner.name,
            action: "CREATE",
            targetType: "User",
            targetId: user.id,
          },
        });
      } else {
        await tx.signupRequest.delete({ where: pendingRequest });
      }

      await tx.auditLog.create({
        data: {
          actorId: owner.id,
          actorName: owner.name,
          action: decision === "approve" ? "UPDATE" : "DELETE",
          targetType: "SignupRequest",
          targetId: id,
        },
      });
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") redirect(`${requestsPath}?error=missing`);
      if (error.code === "P2002") redirect(`${requestsPath}?error=existing`);
    }
    throw error;
  }

  redirect(`${requestsPath}?status=${decision === "approve" ? "approved" : "rejected"}`);
}
