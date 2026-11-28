import { Suspense } from "react";
import Link from "next/link";
import { signIn } from "./actions";

async function SignInMessage({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const { error } = await searchParams;
  const message =
    error === "credentials" ? "E-posta veya parola hatalı." :
    error === "limit" ? "Çok fazla giriş denemesi. Daha sonra tekrar deneyin." :
    error === "origin" ? "Giriş isteği doğrulanamadı." : null;
  return message && <p role="alert" className="text-red-600 dark:text-red-400">{message}</p>;
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="mx-auto w-full max-w-sm px-6 py-16">
      <h1 className="mb-6 text-2xl font-semibold">Personel girişi</h1>
      <form action={signIn} className="space-y-4">
        <label className="block">
          E-posta
          <input name="email" type="email" autoComplete="username" maxLength={191} required
            className="mt-1 block w-full rounded border px-3 py-2" />
        </label>
        <label className="block">
          Parola
          <input name="password" type="password" autoComplete="current-password" maxLength={128} required
            className="mt-1 block w-full rounded border px-3 py-2" />
        </label>
        <Suspense><SignInMessage searchParams={searchParams} /></Suspense>
        <button className="rounded bg-foreground px-4 py-2 text-background">Giriş yap</button>
      </form>
      <Link href="/signup" className="mt-6 inline-block underline">Personel hesabına başvur</Link>
    </main>
  );
}
