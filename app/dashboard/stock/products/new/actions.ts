"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireSameOrigin } from "@/lib/request-origin";
import { getCurrentUser } from "@/lib/session";
import { readProductInput } from "../../product-input";

const pagePath = "/dashboard/stock/products/new";

export async function createProduct(formData: FormData) {
  await requireSameOrigin(pagePath + "?error=origin");
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "WAREHOUSE") redirect("/dashboard");

  const data = readProductInput(formData);
  if (!data) redirect(pagePath + "?error=invalid");

  await prisma.product.create({ data, select: { id: true } });

  revalidatePath("/dashboard/stock/operations");
  redirect(pagePath + "?status=created");
}
