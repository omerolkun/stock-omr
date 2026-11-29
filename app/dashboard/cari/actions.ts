"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { CariCurrency, CariType, Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireSameOrigin } from "@/lib/request-origin";
import { getCurrentUser } from "@/lib/session";

const pagePath = "/dashboard/cari";

export async function createCari(formData: FormData) {
  await requireSameOrigin(`${pagePath}?error=invalid`);
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "SALESPERSON") redirect("/dashboard");

  function read(name: string) {
    const value = formData.get(name);
    return typeof value === "string" ? value.trim() : "";
  }

  const code = read("code");
  const name = read("name");
  const type = Object.values(CariType).find((value) => value === read("type"));
  const currencyInput = read("currency");
  const currency = Object.values(CariCurrency).find((value) => value === currencyInput);
  const riskLimit = read("riskLimit").replace(",", ".");
  const taxId = read("taxId");
  const details = {
    taxOffice: read("taxOffice"),
    email: read("email"),
    phone: read("phone"),
    city: read("city"),
    district: read("district"),
  };

  if (!code || !name || !type || !currency ||
      [code, name, ...Object.values(details)].some((value) => value.length > 191) ||
      (taxId && !/^\d{10,11}$/.test(taxId)) ||
      (details.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email)) ||
      (riskLimit && !/^\d{1,15}(\.\d{1,4})?$/.test(riskLimit))) {
    redirect(`${pagePath}?error=invalid`);
  }

  try {
    await prisma.cari.create({
      data: {
        code,
        name,
        type,
        currency,
        taxId: taxId || null,
        taxOffice: details.taxOffice || null,
        email: details.email || null,
        phone: details.phone || null,
        city: details.city || null,
        district: details.district || null,
        riskLimit: riskLimit ? new Prisma.Decimal(riskLimit) : null,
        isActive: formData.get("isActive") === "on",
        salesPersonId: user.id,
      },
      select: { id: true },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      redirect(`${pagePath}?error=duplicate`);
    }
    throw error;
  }

  revalidatePath(pagePath);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/cari-transactions/new");
  redirect(`${pagePath}?status=created`);
}
