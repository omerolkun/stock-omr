import type { CariTransactionApproval } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { transactionLabels } from "../transaction-labels";

const approvalLabels: Record<CariTransactionApproval, string> = {
  NOT_REQUIRED: "Onay gerekmiyor",
  PENDING: "Onay bekliyor",
  APPROVED: "Onaylandı",
  REJECTED: "Reddedildi",
};

const dateFormat = new Intl.DateTimeFormat("tr-TR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Europe/Istanbul",
});

export async function TransactionRecordsTable({ salesPersonId }: { salesPersonId: number }) {
  const records = await prisma.cariTransaction.findMany({
    where: { cari: { salesPersonId } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: {
      id: true,
      cariCode: true,
      cari: { select: { name: true } },
      transactionType: true,
      direction: true,
      amount: true,
      currency: true,
      approvalStatus: true,
      createdAt: true,
    },
  });

  return (
    <section aria-labelledby="transaction-records-heading" className="space-y-3 border-t pt-4">
      <h2 id="transaction-records-heading" className="text-xl font-semibold">Cari hareketlerim</h2>
      {records.length === 0 ? <p>Size atanmış hesaplarda henüz cari hareket yok.</p> : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b">
              <tr>
                <th scope="col" className="p-2">Cari hesap</th>
                <th scope="col" className="p-2">Hareket türü</th>
                <th scope="col" className="p-2">Borç / Alacak</th>
                <th scope="col" className="p-2">Tutar</th>
                <th scope="col" className="p-2">Tarih</th>
                <th scope="col" className="p-2">Onay durumu</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {records.map((record) => (
                <tr key={record.id}>
                  <td className="p-2">{record.cariCode} · {record.cari.name}</td>
                  <td className="p-2">{transactionLabels[record.transactionType]}</td>
                  <td className="p-2">{record.direction === "DEBIT" ? "Borç" : "Alacak"}</td>
                  <td className="whitespace-nowrap p-2">{record.amount.toFixed().replace(".", ",")} {record.currency}</td>
                  <td className="whitespace-nowrap p-2">
                    <time dateTime={record.createdAt.toISOString()}>{dateFormat.format(record.createdAt)}</time>
                  </td>
                  <td className="p-2">{approvalLabels[record.approvalStatus]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
