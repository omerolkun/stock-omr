import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/session";
import { ProductDetailsFields } from "../../product-details-fields";
import { createProduct } from "./actions";

type NewProductPageProps = {
  searchParams: Promise<{ status?: string | string[]; error?: string | string[] }>;
};

const inputClass = "mt-1 block w-full rounded border bg-background px-3 py-2";

async function ProductForm({ searchParams }: NewProductPageProps) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "WAREHOUSE") redirect("/dashboard");

  const { status, error } = await searchParams;

  return (
    <>
      {error && (
        <p role="alert" className="text-red-600 dark:text-red-400">
          {error === "origin" ? "Gönderim adresi doğrulanamadı." : "Ürün tipi ve marka girin. Torba ağırlığı girerseniz sıfırdan büyük olmalıdır."}
        </p>
      )}
      {status === "created" && <p role="status">Ürün oluşturuldu. Stok işlemlerinde bu ürünü seçebilirsiniz.</p>}
      <form action={createProduct} className="grid gap-4 sm:grid-cols-2">
        <ProductDetailsFields inputClass={inputClass} />
        <div className="sm:col-span-2">
          <button type="submit" className="rounded bg-foreground px-4 py-2 text-background">Ürünü kaydet</button>
        </div>
      </form>
    </>
  );
}

export default function NewProductPage({ searchParams }: NewProductPageProps) {
  return (
    <main className="mx-auto w-full max-w-2xl space-y-4 px-6 py-16">
      <Link href="/dashboard/stock/operations" className="underline">Stok işlemleri</Link>
      <h1 className="text-2xl font-semibold">Ürün oluştur</h1>
      <Suspense fallback={<p>Yükleniyor…</p>}><ProductForm searchParams={searchParams} /></Suspense>
    </main>
  );
}
