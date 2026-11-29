import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

const movementFields = {
  id: true,
  count: true,
  recordedAt: true,
  product: { select: { id: true, type: true, brand: true, bagVolume: true } },
  recordedBy: { select: { name: true, surname: true } },
} as const;

const dateFormat = new Intl.DateTimeFormat("tr-TR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Europe/Istanbul",
});
const countFormat = new Intl.NumberFormat("tr-TR");

async function StockMovementsTable() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "OWNER") redirect("/dashboard");

  const [receipts, transfers] = await Promise.all([
    prisma.warehouseStockReceipt.findMany({
      select: { ...movementFields, warehouse: { select: { name: true } } },
    }),
    prisma.warehouseProductTransfer.findMany({
      select: {
        ...movementFields,
        source: { select: { name: true } },
        destination: { select: { name: true } },
      },
    }),
  ]);

  const movements = [
    ...receipts.map(({ warehouse, ...receipt }) => ({
      ...receipt,
      type: "Stok girişi",
      sourceName: null,
      destinationName: warehouse.name,
    })),
    ...transfers.map(({ source, destination, ...transfer }) => ({
      ...transfer,
      type: "Depolar arası transfer",
      sourceName: source.name,
      destinationName: destination.name,
    })),
  ].sort((a, b) => b.recordedAt.getTime() - a.recordedAt.getTime() || b.id - a.id);

  if (!movements.length) return <p>Henüz stok hareketi yok.</p>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b">
          <tr>
            {["Tarih", "Hareket türü", "Ürün", "Adet", "Nereden", "Nereye", "Kaydeden"].map((label) => (
              <th key={label} scope="col" className="p-2">{label}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {movements.map(({ id, type, sourceName, destinationName, product, count, recordedAt, recordedBy }) => (
            <tr key={type + ":" + id}>
              <td className="whitespace-nowrap p-2">
                <time dateTime={recordedAt.toISOString()}>{dateFormat.format(recordedAt)}</time>
              </td>
              <td className="p-2">{type}</td>
              <td className="p-2">
                #{product.id} · {product.type} · {product.brand}
                {product.bagVolume === null ? "" : " · " + product.bagVolume.toFixed().replace(".", ",") + " kg/torba"}
              </td>
              <td className="p-2">{countFormat.format(count)}</td>
              <td className="p-2">{sourceName ?? "—"}</td>
              <td className="p-2">{destinationName}</td>
              <td className="p-2">{recordedBy.name} {recordedBy.surname}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function StockMovementsPage() {
  return (
    <main className="mx-auto w-full max-w-5xl space-y-4 px-6 py-16">
      <Link href="/dashboard" className="underline">Personel paneli</Link>
      <h1 className="text-2xl font-semibold">Stok hareketleri</h1>
      <Suspense fallback={<p>Yükleniyor…</p>}><StockMovementsTable /></Suspense>
    </main>
  );
}
