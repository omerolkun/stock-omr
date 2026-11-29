import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { receiveStock } from "./actions";
import { ProductFields } from "./product-fields";

type OperationsPageProps = {
  searchParams: Promise<{ status?: string | string[]; error?: string | string[] }>;
};

const inputClass = "mt-1 block w-full rounded border bg-background px-3 py-2";

async function StockReceiptForm({ searchParams }: OperationsPageProps) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "WAREHOUSE") redirect("/dashboard");

  const [{ status, error }, warehouses, products] = await Promise.all([
    searchParams,
    prisma.warehouse.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.product.findMany({
      orderBy: [{ brand: "asc" }, { bagVolume: "asc" }, { id: "asc" }],
      select: { id: true, type: true, brand: true, bagVolume: true },
    }),
  ]);

  const errorMessage =
    error === "missing" ? "Seçilen depo veya ürün bulunamadı." :
    error === "overflow" ? "Toplam stok adedi izin verilen sınırı aşıyor." :
    error === "product" ? "Ürün tipi ve marka girin. Torba ağırlığı girerseniz sıfırdan büyük olmalıdır." :
    error === "origin" ? "Gönderim adresi doğrulanamadı." :
    error ? "Depoyu, ürünü ve torba adetlerini kontrol edin." : null;

  return (
    <>
      {errorMessage && <p role="alert" className="text-red-600 dark:text-red-400">{errorMessage}</p>}
      {status === "received" && <p role="status">Stok girişi kaydedildi.</p>}
      {warehouses.length === 0 ? <p>Stok girişi için tanımlı depo yok.</p> : (
        <form action={receiveStock} className="grid gap-4 sm:grid-cols-2">
          <label>
            Depo
            <select name="warehouseId" required defaultValue="" className={inputClass}>
              <option value="" disabled>Depo seçin</option>
              {warehouses.map((warehouse) => <option key={warehouse.id} value={warehouse.id}>{warehouse.name}</option>)}
            </select>
          </label>
          <ProductFields
            products={products.map((product) => ({ ...product, bagVolume: product.bagVolume?.toFixed() ?? null }))}
            inputClass={inputClass}
          />
          <label>
            Giriş miktarı (adet)
            <input name="count" type="number" min={1} max={2147483647} step={1} required className={inputClass} />
          </label>
          <label>
            Kritik stok eşiği (adet)
            <input name="thresholdCount" type="number" min={0} max={2147483647} step={1} className={inputClass} />
            <span className="mt-1 block text-sm">Torbalı ürünlerde bir torba bir adettir. Boş bırakılırsa mevcut eşik korunur.</span>
          </label>
          <div className="sm:col-span-2">
            <button type="submit" className="rounded bg-foreground px-4 py-2 text-background">Stok girişini kaydet</button>
          </div>
        </form>
      )}
    </>
  );
}

export default function StockOperationsPage({ searchParams }: OperationsPageProps) {
  return (
    <main className="mx-auto w-full max-w-2xl space-y-4 px-6 py-16">
      <nav className="flex flex-wrap gap-4">
        <Link href="/dashboard" className="underline">Personel paneli</Link>
        <Link href="/dashboard/stock" className="underline">Stok bilgi sayfası</Link>
        <Link href="/dashboard/stock/products/new" className="underline">Ürün oluştur</Link>
        <Link href="/dashboard/stock/transfers/new" className="underline">Depolar arası transfer</Link>
      </nav>
      <h1 className="text-2xl font-semibold">Stok işlemleri</h1>
      <Suspense fallback={<p>Yükleniyor…</p>}><StockReceiptForm searchParams={searchParams} /></Suspense>
    </main>
  );
}
