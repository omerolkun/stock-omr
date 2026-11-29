"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  CariTransactionApproval,
  CariTransactionDirection,
  CariTransactionType,
  CariType,
  Prisma,
} from "@/generated/prisma/client";
import { convertEuroToTry } from "@/lib/eur-conversion";
import { prisma } from "@/lib/prisma";
import { requireSameOrigin } from "@/lib/request-origin";
import { getCurrentUser } from "@/lib/session";
import { getTcmbEuroRate } from "@/lib/tcmb";

const pagePath = "/dashboard/cari-transactions/new";

export async function createCariTransaction(formData: FormData) {
  await requireSameOrigin(`${pagePath}?error=origin`);
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "SALESPERSON") redirect("/dashboard");

  const accountId = Number(formData.get("accountId"));
  const transactionType = Object.values(CariTransactionType).find(
    (type) => type === formData.get("transactionType"),
  );
  const requestedDirection = Object.values(CariTransactionDirection).find(
    (direction) => direction === formData.get("direction"),
  );
  const rawAmount = formData.get("amount");
  const amountText = typeof rawAmount === "string" ? rawAmount.trim().replace(",", ".") : "";
  const manualDirection = transactionType === "OPENING_BALANCE" || transactionType === "ADJUSTMENT";

  if (!Number.isInteger(accountId) || accountId < 1 || accountId > 2147483647) {
    redirect(`${pagePath}?error=account`);
  }
  if (!transactionType) redirect(`${pagePath}?error=type`);
  if (manualDirection && !requestedDirection) redirect(`${pagePath}?error=direction`);
  if (!/^\d{1,15}(\.\d{1,4})?$/.test(amountText)) redirect(`${pagePath}?error=amount`);
  const amount = new Prisma.Decimal(amountText);
  if (!amount.gt(0)) redirect(`${pagePath}?error=amount`);

  const selectedAccount = await prisma.cari.findFirst({
    where: { id: accountId, salesPersonId: user.id, isActive: true },
    select: { currency: true },
  });
  if (!selectedAccount) redirect(`${pagePath}?error=account`);

  const quote = selectedAccount.currency === "EUR"
    ? await getTcmbEuroRate().catch((error: unknown) => {
        console.error("Could not load the TCMB EUR rate for saving", error);
        return null;
      })
    : null;
  if (selectedAccount.currency === "EUR" && !quote) {
    redirect(`${pagePath}?error=exchange-rate`);
  }

  const conversion = quote ? {
    exchangeRate: new Prisma.Decimal(quote.rate),
    exchangeRateDate: new Date(`${quote.publishedOn}T00:00:00Z`),
    amountTry: new Prisma.Decimal(convertEuroToTry(amountText, quote.rate)),
  } : {};

  const status = await prisma.$transaction(async (tx) => {
    const [lockedAccount] = await tx.$queryRaw<{ id: number }[]>`
      SELECT id FROM Cari
      WHERE id = ${accountId} AND salesPersonId = ${user.id} AND isActive = TRUE
        AND currency = ${selectedAccount.currency}
      FOR UPDATE
    `;
    if (!lockedAccount) return null;

    const account = await tx.cari.findUniqueOrThrow({
      where: { id: lockedAccount.id },
      select: { code: true, type: true, currency: true, riskLimit: true },
    });
    const isClient = account.type === CariType.CLIENT;
    const direction = manualDirection && requestedDirection
      ? requestedDirection
      : (transactionType === "INVOICE") === isClient ? "DEBIT" : "CREDIT";

    let requiresApproval = false;
    if (isClient && direction === "DEBIT" && account.riskLimit !== null) {
      const postedTotals = await tx.cariTransaction.groupBy({
        by: ["direction"],
        where: {
          cariCode: account.code,
          currency: account.currency,
          approvalStatus: { in: ["NOT_REQUIRED", "APPROVED"] },
        },
        _sum: { amount: true },
      });
      const debits = postedTotals.find((total) => total.direction === "DEBIT")?._sum.amount;
      const credits = postedTotals.find((total) => total.direction === "CREDIT")?._sum.amount;
      requiresApproval = amount.plus(debits ?? 0).minus(credits ?? 0).gt(account.riskLimit);
    }

    return tx.cariTransaction.create({
      data: {
        cariCode: account.code,
        transactionType,
        currency: account.currency,
        salesPersonId: user.id,
        amount,
        direction,
        approvalStatus: requiresApproval ? "PENDING" : "NOT_REQUIRED",
        ...conversion,
      },
      select: { approvalStatus: true },
    });
  }, { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted });

  if (!status) redirect(`${pagePath}?error=account`);
  const pending = status.approvalStatus === CariTransactionApproval.PENDING;
  revalidatePath(pagePath);
  if (pending) revalidatePath("/dashboard/cari-transactions/approvals");
  redirect(`${pagePath}?status=${pending ? "pending" : "created"}`);
}
