import { prisma } from "@/lib/prisma";

export async function CariRecordsTable({ scope }: { scope: number | "all" }) {
  const isOwnerView = scope === "all";
  const records = await prisma.cari.findMany({
    where: isOwnerView ? undefined : { salesPersonId: scope },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: {
      id: true,
      code: true,
      name: true,
      type: true,
      currency: true,
      riskLimit: true,
      isActive: true,
      salesPerson: isOwnerView ? { select: { name: true, surname: true } } : false,
    },
  });

  return (
    <section aria-labelledby="cari-records-heading" className="space-y-3 border-t pt-4">
      <h2 id="cari-records-heading" className="text-xl font-semibold">{isOwnerView ? "Cari kayıtları" : "Cari kayıtlarım"}</h2>
      {records.length === 0 ? (
        <p>{isOwnerView ? "Henüz cari kayıt yok." : "Henüz size atanmış cari kayıt yok."}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b">
              <tr>
                <th scope="col" className="p-2">Cari kodu</th>
                <th scope="col" className="p-2">Ad / Unvan</th>
                <th scope="col" className="p-2">Tip</th>
                <th scope="col" className="p-2">Para birimi</th>
                <th scope="col" className="p-2">Risk limiti</th>
                {isOwnerView && <th scope="col" className="p-2">Satış temsilcisi</th>}
                <th scope="col" className="p-2">Durum</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {records.map((record) => (
                <tr key={record.id}>
                  <td className="p-2">{record.code}</td>
                  <td className="p-2">{record.name}</td>
                  <td className="p-2">{record.type === "CLIENT" ? "Müşteri" : "Tedarikçi"}</td>
                  <td className="p-2">{record.currency}</td>
                  <td className="p-2">{record.riskLimit?.toFixed().replace(".", ",") ?? "—"}</td>
                  {isOwnerView && (
                    <td className="p-2">
                      {record.salesPerson ? `${record.salesPerson.name} ${record.salesPerson.surname}` : "Atanmamış"}
                    </td>
                  )}
                  <td className="p-2">{record.isActive ? "Aktif" : "Pasif"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
