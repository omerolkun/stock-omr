import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

async function StockTable() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "WAREHOUSE") redirect("/dashboard");

  const stocks = await prisma.warehouseStock.findMany({
    orderBy: [{ warehouse: { name: "asc" } }, { product: { brand: "asc" } }, { productId: "asc" }],
    select: {
      warehouseId: true,
      productId: true,
      count: true,
      thresholdCount: true,
      warehouse: { select: { name: true } },
      product: { select: { type: true, brand: true, bagVolume: true } },
    },
  });

  if (!stocks.length) return <p>Henüz stok kaydı yok.</p>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b">
          <tr>
            <th scope="col" className="p-2">Depo</th>
            <th scope="col" className="p-2">Ürün</th>
            <th scope="col" className="p-2">Kg / Torba</th>
            <th scope="col" className="p-2">Stok adedi</th>
            <th scope="col" className="p-2">Toplam kg</th>
            <th scope="col" className="p-2">Kritik eşik</th>
            <th scope="col" className="p-2">Durum</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {stocks.map(({ warehouseId, productId, count, thresholdCount, warehouse, product }) => {
            const isCritical = thresholdCount !== null && count <= thresholdCount;
            return (
              <tr key={warehouseId + ":" + productId}>
                <td className="p-2">{warehouse.name}</td>
                <td className="p-2">#{productId} · {product.type} · {product.brand}</td>
                <td className="p-2">{product.bagVolume?.toFixed().replace(".", ",") ?? "—"}</td>
                <td className="p-2">{count}</td>
                <td className="p-2">{product.bagVolume?.times(count).toFixed().replace(".", ",") ?? "—"}</td>
                <td className="p-2">{thresholdCount ?? "—"}</td>
                <td className={isCritical ? "p-2 font-medium text-red-600 dark:text-red-400" : "p-2"}>
                  {isCritical ? "Kritik stok" : thresholdCount === null ? "—" : "Normal"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function StockInformationPage() {
  return (
    <main className="mx-auto w-full max-w-4xl space-y-4 px-6 py-16">
      <nav className="flex flex-wrap gap-4">
        <Link href="/dashboard" className="underline">Personel paneli</Link>
        <Link href="/dashboard/stock/operations" className="underline">Stok işlemleri</Link>
      </nav>
      <h1 className="text-2xl font-semibold">Stok bilgi sayfası</h1>
      <Suspense fallback={<p>Yükleniyor…</p>}><StockTable /></Suspense>
    </main>
  );
}
