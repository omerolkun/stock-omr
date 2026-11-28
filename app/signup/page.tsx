import Link from "next/link";
import { Suspense } from "react";
import { RequestedStaffRole } from "@/generated/prisma/enums";
import { roleLabels } from "@/lib/staff";
import { requestSignup } from "./actions";

const inputClass = "mt-1 block w-full rounded border bg-background px-3 py-2";

async function SignupForm({ searchParams }: Pick<PageProps<"/signup">, "searchParams">) {
  const { error, status } = await searchParams;
  if (status === "received") {
    return <p role="status">Başvurunuz alındı. Hesabınız onaylandıktan sonra giriş yapabilirsiniz.</p>;
  }

  const errorMessage =
    error === "invalid" ? "Bilgilerinizi kontrol edin. Parola en az 15 karakter olmalı." :
    error === "limit" ? "Şu anda başvuru alınamıyor. Daha sonra tekrar deneyin." :
    error === "origin" ? "Başvuru isteği doğrulanamadı." : null;

  return (
    <form action={requestSignup} className="space-y-4">
      {errorMessage && <p role="alert" className="text-red-600 dark:text-red-400">{errorMessage}</p>}
      <label className="block">
        Ad
        <input name="name" autoComplete="given-name" maxLength={191} required className={inputClass} />
      </label>
      <label className="block">
        Soyad
        <input name="surname" autoComplete="family-name" maxLength={191} required className={inputClass} />
      </label>
      <label className="block">
        E-posta
        <input name="email" type="email" autoComplete="email" maxLength={191} required className={inputClass} />
      </label>
      <label className="block">
        Parola
        <input name="password" type="password" autoComplete="new-password" minLength={15} maxLength={128}
          required aria-describedby="password-hint" className={inputClass} />
        <span id="password-hint" className="text-sm">En az 15 karakter.</span>
      </label>
      <label className="block">
        Talep edilen rol
        <select name="role" defaultValue="" required className={inputClass}>
          <option value="" disabled>Rol seçin</option>
          {Object.values(RequestedStaffRole).map((role) => (
            <option key={role} value={role}>{roleLabels[role]}</option>
          ))}
        </select>
      </label>
      <button className="rounded bg-foreground px-4 py-2 text-background">Başvuru gönder</button>
    </form>
  );
}

export default function SignupPage({ searchParams }: PageProps<"/signup">) {
  return (
    <main className="mx-auto w-full max-w-sm space-y-5 px-6 py-16">
      <h1 className="text-2xl font-semibold">Personel hesabı başvurusu</h1>
      <p>Giriş yapabilmek için başvurunuzun Patron tarafından onaylanması gerekir.</p>
      <Suspense fallback={<p>Yükleniyor…</p>}><SignupForm searchParams={searchParams} /></Suspense>
      <Link href="/login" className="inline-block underline">Giriş ekranına dön</Link>
    </main>
  );
}
