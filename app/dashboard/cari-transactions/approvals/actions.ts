"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireSameOrigin } from "@/lib/request-origin";
import { getCurrentUser } from "@/lib/session";

const approvalsPath = "/dashboard/cari-transactions/approvals";

export async function reviewCariTransaction(formData: FormData) {
  await requireSameOrigin(`${approvalsPath}?error=origin`);
  const owner = await getCurrentUser();
  if (!owner) redirect("/login");
  if (owner.role !== "OWNER") redirect("/dashboard");

  const id = Number(formData.get("id"));
  const decision = formData.get("decision");
  if (!Number.isInteger(id) || id < 1 || id > 2147483647 ||
      (decision !== "approve" && decision !== "reject")) {
    redirect(`${approvalsPath}?error=invalid`);
  }

  const approved = decision === "approve";
  const updated = await prisma.$transaction(async (tx) => {
    const pending = await tx.cariTransaction.findUnique({
      where: { id, approvalStatus: "PENDING" },
      select: { cari: { select: { id: true } } },
    });
    if (!pending) return false;

    // Serialize approvals with new transactions for this account.
    const [account] = await tx.$queryRaw<{ id: number }[]>`
      SELECT id FROM Cari WHERE id = ${pending.cari.id} FOR UPDATE
    `;
    if (!account) return false;

    const { count } = await tx.cariTransaction.updateMany({
      where: { id, approvalStatus: "PENDING", cari: { id: account.id } },
      data: {
        approvalStatus: approved ? "APPROVED" : "REJECTED",
        decidedById: owner.id,
        decidedAt: new Date(),
      },
    });
    return count === 1;
  }, { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted });

  revalidatePath(approvalsPath);
  if (!updated) redirect(`${approvalsPath}?error=missing`);
  revalidatePath("/dashboard/cari-transactions/new");
  redirect(`${approvalsPath}?status=${approved ? "approved" : "rejected"}`);
}
