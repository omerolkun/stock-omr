import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { AccountCurrencyFields } from "./account-currency-fields";
import { createCariTransaction } from "./actions";
import { TransactionRecordsTable } from "./transaction-records-table";
import { TransactionTypeFields } from "./transaction-type-fields";

type PageParams = {
  searchParams: Promise<{ error?: string | string[]; status?: string | string[] }>;
};

const inputClass = "mt-1 block w-full rounded border bg-background px-3 py-2";

async function TransactionForm({ searchParams }: PageParams) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "SALESPERSON") redirect("/dashboard");

  const [{ error, status }, accounts] = await Promise.all([
    searchParams,
    prisma.cari.findMany({
      where: { salesPersonId: user.id, isActive: true },
      orderBy: [{ name: "asc" }, { code: "asc" }],
      select: { id: true, code: true, name: true, currency: true, type: true },
    }),
  ]);
  const errorMessage =
    error === "account" ? "Size atanmış aktif bir cari hesap seçin." :
    error === "type" ? "Geçerli bir hareket türü seçin." :
    error === "direction" ? "Açılış bakiyesi veya bakiye düzeltmesi için Borç ya da Alacak seçin." :
    error === "amount" ? "Sıfırdan büyük bir tutar girin. Binlik ayırıcı kullanmayın ve en fazla dört ondalık basamak girin." :
    error === "exchange-rate" ? "TCMB EUR kuru alınamadığı için hareket kaydedilemedi. Tekrar deneyin." :
    error === "origin" ? "Gönderim adresi doğrulanamadı. Uygulamayı giriş yaptığınız adres üzerinden açıp tekrar deneyin." :
    error ? "Formu yeniden gönderin." : null;

  return (
    <>
      {errorMessage && (
        <p role="alert" className="text-red-600 dark:text-red-400">
          {errorMessage}
        </p>
      )}
      {status === "created" && <p role="status">Cari hareket kaydedildi.</p>}
      {status === "pending" && <p role="status">Cari hareket kaydedildi ve risk limiti nedeniyle onay bekliyor.</p>}
      {accounts.length === 0 ? (
        <p>Size atanmış aktif cari hesap yok. <Link href="/dashboard/cari" className="underline">Cari hesap oluştur</Link></p>
      ) : (
        <form action={createCariTransaction} className="grid gap-4 sm:grid-cols-2">
          <AccountCurrencyFields accounts={accounts} inputClass={inputClass}>
            <TransactionTypeFields inputClass={inputClass} />
          </AccountCurrencyFields>
          <label>
            Satış temsilcisi
            <input value={`${user.name} ${user.surname}`} disabled className={`${inputClass} disabled:bg-foreground/5`} />
          </label>
          <div className="sm:col-span-2">
            <button type="submit" className="rounded bg-foreground px-4 py-2 text-background">Cari hareketi kaydet</button>
          </div>
        </form>
      )}
      <Suspense fallback={<p>Cari hareketler yükleniyor…</p>}>
        <TransactionRecordsTable salesPersonId={user.id} />
      </Suspense>
    </>
  );
}

export default function NewCariTransactionPage({ searchParams }: PageParams) {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-4 px-6 py-16">
      <Link href="/dashboard" className="underline">Personel paneli</Link>
      <h1 className="text-2xl font-semibold">Yeni cari hareket</h1>
      <Suspense fallback={<p>Yükleniyor…</p>}>
        <TransactionForm searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
