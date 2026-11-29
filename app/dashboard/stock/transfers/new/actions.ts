"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireSameOrigin } from "@/lib/request-origin";
import { getCurrentUser } from "@/lib/session";
import { maxStockCount, readCount, readText } from "../../stock-input";

const pagePath = "/dashboard/stock/transfers/new";

export async function transferStock(formData: FormData) {
  await requireSameOrigin(pagePath + "?error=origin");
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "WAREHOUSE") redirect("/dashboard");

  const productId = readCount(readText(formData, "productId"));
  const count = readCount(readText(formData, "count"));
  const sourceId = readCount(readText(formData, "sourceId"));
  const destinationId = readCount(readText(formData, "destinationId"));
  if (!productId || !count || !sourceId || !destinationId) redirect(pagePath + "?error=invalid");
  if (sourceId === destinationId) redirect(pagePath + "?error=same-warehouse");

  const result = await prisma.$transaction(async (tx) => {
    // Receipts and transfers lock the same product before changing its stocks.
    const [product] = await tx.$queryRaw<{ id: number }[]>`
      SELECT id FROM Product WHERE id = ${productId} FOR UPDATE
    `;
    if (!product) return "missing";

    const warehouseCount = await tx.warehouse.count({ where: { id: { in: [sourceId, destinationId] } } });
    if (warehouseCount !== 2) return "missing";

    const source = { warehouseId_productId: { warehouseId: sourceId, productId } };
    const destination = { warehouseId_productId: { warehouseId: destinationId, productId } };
    const sourceStock = await tx.warehouseStock.findUnique({ where: source, select: { count: true } });
    if (!sourceStock || sourceStock.count < count) return "insufficient";

    const destinationStock = await tx.warehouseStock.findUnique({ where: destination, select: { count: true } });
    if (destinationStock && destinationStock.count > maxStockCount - count) return "overflow";

    await tx.warehouseStock.update({
      where: source,
      data: { count: { decrement: count } },
    });
    await tx.warehouseStock.upsert({
      where: destination,
      create: { warehouseId: destinationId, productId, count },
      update: { count: { increment: count } },
    });
    await tx.warehouseProductTransfer.create({
      data: { sourceId, destinationId, productId, count, recordedById: user.id },
    });
    return "transferred";
  }, { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted });

  if (result !== "transferred") redirect(pagePath + "?error=" + result);
  revalidatePath("/dashboard/stock");
  revalidatePath("/dashboard/stock/movements");
  revalidatePath(pagePath);
  redirect(pagePath + "?status=transferred");
}
