"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireSameOrigin } from "@/lib/request-origin";
import { getCurrentUser } from "@/lib/session";
import { readProductInput } from "../product-input";
import { maxStockCount, readCount, readText } from "../stock-input";

const operationsPath = "/dashboard/stock/operations";

export async function receiveStock(formData: FormData) {
  await requireSameOrigin(operationsPath + "?error=origin");
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "WAREHOUSE") redirect("/dashboard");

  const warehouseId = readCount(readText(formData, "warehouseId"));
  const productOption = readText(formData, "productId");
  const isNewProduct = productOption === "new";
  const existingProductId = readCount(productOption);
  const count = readCount(readText(formData, "count"));
  const thresholdInput = readText(formData, "thresholdCount");
  const thresholdCount = thresholdInput ? readCount(thresholdInput) : null;

  if (!warehouseId || (!isNewProduct && !existingProductId) || !count ||
      (thresholdInput && thresholdCount === null)) {
    redirect(operationsPath + "?error=invalid");
  }

  const productInput = isNewProduct ? readProductInput(formData) : null;
  if (isNewProduct && !productInput) redirect(operationsPath + "?error=product");

  const result = await prisma.$transaction(async (tx) => {
    const warehouse = await tx.warehouse.findUnique({
      where: { id: warehouseId },
      select: { id: true },
    });
    if (!warehouse) return "missing";

    let productId: number;
    if (productInput) {
      const product = await tx.product.create({
        data: productInput,
        select: { id: true },
      });
      productId = product.id;
    } else {
      // Serialize stock changes for an existing product, even for its first receipt at a warehouse.
      const [product] = await tx.$queryRaw<{ id: number }[]>`
        SELECT id FROM Product WHERE id = ${existingProductId} FOR UPDATE
      `;
      if (!product) return "missing";
      productId = product.id;
    }

    const where = { warehouseId_productId: { warehouseId, productId } };
    const stock = await tx.warehouseStock.findUnique({ where, select: { count: true } });
    if (stock && stock.count > maxStockCount - count) return "overflow";

    await tx.warehouseStock.upsert({
      where,
      create: { warehouseId, productId, count, thresholdCount },
      update: {
        count: { increment: count },
        thresholdCount: thresholdCount ?? undefined,
      },
    });

    await tx.warehouseStockReceipt.create({
      data: { warehouseId, productId, count, recordedById: user.id },
    });
    return "received";
  }, { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted });

  if (result !== "received") redirect(operationsPath + "?error=" + result);
  revalidatePath("/dashboard/stock");
  revalidatePath("/dashboard/stock/movements");
  revalidatePath(operationsPath);
  revalidatePath("/dashboard/stock/transfers/new");
  redirect(operationsPath + "?status=received");
}
