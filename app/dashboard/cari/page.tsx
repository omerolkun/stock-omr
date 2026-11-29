import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/session";
import { CariRecordsTable } from "../cari-records-table";
import { createCari } from "./actions";

type CariPageProps = {
  searchParams: Promise<{ error?: string | string[]; status?: string | string[] }>;
};

const inputClass = "mt-1 block w-full rounded border bg-background px-3 py-2";
const textFields = [
  { name: "code", label: "Cari kodu", required: true },
  { name: "name", label: "Ad / Unvan", required: true },
  { name: "taxId", label: "VKN / TCKN", maxLength: 11, pattern: "[0-9]{10,11}", inputMode: "numeric" },
  { name: "taxOffice", label: "Vergi dairesi" },
  { name: "email", label: "E-posta", type: "email" },
  { name: "phone", label: "Telefon", type: "tel" },
  { name: "city", label: "İl" },
  { name: "district", label: "İlçe" },
] as const;

async function CariPageContent({ searchParams }: CariPageProps) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "SALESPERSON") redirect("/dashboard");

  const { error, status } = await searchParams;

  return (
    <>
      {error && (
        <p role="alert" className="text-red-600 dark:text-red-400">
          {error === "duplicate" ? "Bu cari kodu zaten kullanılıyor." : "Form bilgilerini kontrol edin."}
        </p>
      )}
      {status === "created" && <p role="status">Cari kaydı oluşturuldu.</p>}
      <form action={createCari} className="grid gap-4 sm:grid-cols-2">
        {textFields.map(({ name, label, ...attributes }) => (
          <label key={name}>
            {label}
            <input name={name} maxLength={191} {...attributes} className={inputClass} />
          </label>
        ))}
        <label>
          Cari tipi
          <select name="type" className={inputClass}>
            <option value="CLIENT">Müşteri</option>
            <option value="SUPPLIER">Tedarikçi</option>
          </select>
        </label>
        <label>
          Para birimi
          <select name="currency" required defaultValue="TRY" className={inputClass}>
            <option value="TRY">TRY</option>
            <option value="EUR">EUR</option>
          </select>
        </label>
        <label>
          Risk limiti
          <input name="riskLimit" inputMode="decimal" pattern="[0-9]{1,15}([.,][0-9]{1,4})?" className={inputClass} />
        </label>
        <label>
          Satış temsilcisi
          <input
            value={`${user.name} ${user.surname}`}
            disabled
            className={`${inputClass} disabled:bg-foreground/5`}
          />
        </label>
        <label className="flex items-center gap-2 sm:col-span-2">
          <input type="checkbox" name="isActive" defaultChecked />
          Aktif
        </label>
        <div className="sm:col-span-2">
          <button type="submit" className="rounded bg-foreground px-4 py-2 text-background">
            Cari kaydını oluştur
          </button>
        </div>
      </form>
      <CariRecordsTable scope={user.id} />
    </>
  );
}

export default function CariPage({ searchParams }: CariPageProps) {
  return (
    <main className="mx-auto w-full max-w-2xl space-y-4 px-6 py-16">
      <Link href="/dashboard" className="underline">Personel paneli</Link>
      <h1 className="text-2xl font-semibold">Cari kayıtları</h1>
      <Suspense fallback={<p>Yükleniyor…</p>}>
        <CariPageContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
