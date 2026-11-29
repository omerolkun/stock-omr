import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { maxStockCount } from "../../stock-input";
import { transferStock } from "./actions";

type TransferPageProps = {
  searchParams: Promise<{ status?: string | string[]; error?: string | string[] }>;
};

const inputClass = "mt-1 block w-full rounded border bg-background px-3 py-2";

async function TransferForm({ searchParams }: TransferPageProps) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "WAREHOUSE") redirect("/dashboard");

  const [{ status, error }, products, warehouses] = await Promise.all([
    searchParams,
    prisma.product.findMany({
      where: { stock: { some: { count: { gt: 0 } } } },
      orderBy: [{ type: "asc" }, { brand: "asc" }, { bagVolume: "asc" }, { id: "asc" }],
      select: { id: true, type: true, brand: true, bagVolume: true },
    }),
    prisma.warehouse.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  const errorMessage =
    error === "same-warehouse" ? "Kaynak ve hedef depolar farklı olmalıdır." :
    error === "insufficient" ? "Kaynak depoda yeterli stok yok." :
    error === "overflow" ? "Hedef deponun stok adedi izin verilen sınırı aşıyor." :
    error === "missing" ? "Seçilen ürün veya depo bulunamadı." :
    error === "origin" ? "Gönderim adresi doğrulanamadı." :
    error ? "Ürünü, adedi ve depoları kontrol edin." : null;

  return (
    <>
      {errorMessage && <p role="alert" className="text-red-600 dark:text-red-400">{errorMessage}</p>}
      {status === "transferred" && <p role="status">Stok transferi kaydedildi.</p>}
      {warehouses.length < 2 ? <p>Transfer için en az iki depo gerekli.</p> :
        products.length === 0 ? (
          <p>Transfer edilebilecek stok yok. <Link href="/dashboard/stock/operations" className="underline">Stok girişi yap</Link></p>
        ) : (
          <form action={transferStock} className="grid gap-4 sm:grid-cols-2">
            <label>
              Ürün
              <select name="productId" required defaultValue="" className={inputClass}>
                <option value="" disabled>Ürün seçin</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    #{product.id} · {product.type} · {product.brand}
                    {product.bagVolume === null ? "" : " · " + product.bagVolume.toFixed().replace(".", ",") + " kg/torba"}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Adet
              <input name="count" type="number" min={1} max={maxStockCount} step={1} required className={inputClass} />
            </label>
            {([["sourceId", "Nereden"], ["destinationId", "Nereye"]] as const).map(([name, label]) => (
              <label key={name}>
                {label}
                <select name={name} required defaultValue="" className={inputClass}>
                  <option value="" disabled>Depo seçin</option>
                  {warehouses.map((warehouse) => <option key={warehouse.id} value={warehouse.id}>{warehouse.name}</option>)}
                </select>
              </label>
            ))}
            <div className="sm:col-span-2">
              <button type="submit" className="rounded bg-foreground px-4 py-2 text-background">Transferi kaydet</button>
            </div>
          </form>
        )}
    </>
  );
}

export default function NewStockTransferPage({ searchParams }: TransferPageProps) {
  return (
    <main className="mx-auto w-full max-w-2xl space-y-4 px-6 py-16">
      <nav className="flex flex-wrap gap-4">
        <Link href="/dashboard/stock/operations" className="underline">Stok işlemleri</Link>
        <Link href="/dashboard/stock" className="underline">Stok bilgi sayfası</Link>
      </nav>
      <h1 className="text-2xl font-semibold">Depolar arası transfer</h1>
      <Suspense fallback={<p>Yükleniyor…</p>}><TransferForm searchParams={searchParams} /></Suspense>
    </main>
  );
}
