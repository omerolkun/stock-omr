import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { transactionLabels } from "../transaction-labels";
import { reviewCariTransaction } from "./actions";

type ApprovalsPageProps = {
  searchParams: Promise<{ error?: string | string[]; status?: string | string[] }>;
};

function displayAmount(amount: Prisma.Decimal, currency: string) {
  return `${amount.toFixed().replace(".", ",")} ${currency}`;
}

async function PendingTransactions({ searchParams }: ApprovalsPageProps) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "OWNER") redirect("/dashboard");

  const [{ error, status }, pending] = await Promise.all([
    searchParams,
    prisma.cariTransaction.findMany({
      where: { approvalStatus: "PENDING" },
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      select: {
        id: true,
        cariCode: true,
        transactionType: true,
        currency: true,
        amount: true,
        direction: true,
        cari: { select: { name: true, currency: true, riskLimit: true } },
        salesPerson: { select: { name: true, surname: true } },
      },
    }),
  ]);

  const balances = new Map<string, Prisma.Decimal>();
  if (pending.length) {
    const postedTotals = await prisma.cariTransaction.groupBy({
      by: ["cariCode", "currency", "direction"],
      where: {
        cariCode: { in: [...new Set(pending.map((transaction) => transaction.cariCode))] },
        approvalStatus: { in: ["NOT_REQUIRED", "APPROVED"] },
      },
      _sum: { amount: true },
    });
    for (const total of postedTotals) {
      const key = JSON.stringify([total.cariCode, total.currency]);
      const balance = balances.get(key) ?? new Prisma.Decimal(0);
      const amount = total._sum.amount ?? 0;
      balances.set(key, total.direction === "DEBIT" ? balance.plus(amount) : balance.minus(amount));
    }
  }

  const errorMessage =
    error === "missing" ? "Bu hareket artık onay beklemiyor." :
    error === "origin" ? "Gönderim adresi doğrulanamadı." :
    error ? "İşlem doğrulanamadı." : null;

  return (
    <>
      {errorMessage && <p role="alert" className="text-red-600 dark:text-red-400">{errorMessage}</p>}
      {status === "approved" && <p role="status">Cari hareket onaylandı.</p>}
      {status === "rejected" && <p role="status">Cari hareket reddedildi.</p>}
      {pending.length === 0 ? <p>Onay bekleyen cari hareket yok.</p> : (
        <ul className="divide-y border-y">
          {pending.map((transaction) => {
            const { id, cariCode, cari, salesPerson, transactionType, currency, amount, direction } = transaction;
            const balance = balances.get(JSON.stringify([cariCode, currency])) ?? new Prisma.Decimal(0);
            const projected = direction === "DEBIT" ? balance.plus(amount) : balance.minus(amount);

            return (
              <li key={id} className="space-y-3 py-4">
                <p className="font-semibold">{cariCode} · {cari.name}</p>
                <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                  <div><dt className="font-medium">Hareket</dt><dd>{transactionLabels[transactionType]} · {direction === "DEBIT" ? "Borç" : "Alacak"}</dd></div>
                  <div><dt className="font-medium">Tutar</dt><dd>{displayAmount(amount, currency)}</dd></div>
                  <div><dt className="font-medium">Satış temsilcisi</dt><dd>{salesPerson ? `${salesPerson.name} ${salesPerson.surname}` : "Atanmamış"}</dd></div>
                  <div><dt className="font-medium">Risk limiti</dt><dd>{cari.riskLimit === null ? "Limitsiz" : displayAmount(cari.riskLimit, cari.currency)}</dd></div>
                  <div><dt className="font-medium">Mevcut bakiye</dt><dd>{displayAmount(balance, currency)}</dd></div>
                  <div><dt className="font-medium">Onay sonrası bakiye</dt><dd>{displayAmount(projected, currency)}</dd></div>
                </dl>
                <form action={reviewCariTransaction} className="flex gap-3">
                  <input type="hidden" name="id" value={id} />
                  <button type="submit" name="decision" value="approve" className="rounded bg-foreground px-4 py-2 text-background">Onayla</button>
                  <button type="submit" name="decision" value="reject" className="rounded border px-4 py-2">Reddet</button>
                </form>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

export default function CariApprovalsPage({ searchParams }: ApprovalsPageProps) {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-4 px-6 py-16">
      <Link href="/dashboard" className="underline">Personel paneli</Link>
      <h1 className="text-2xl font-semibold">Cari hareket onayları</h1>
      <Suspense fallback={<p>Yükleniyor…</p>}>
        <PendingTransactions searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
