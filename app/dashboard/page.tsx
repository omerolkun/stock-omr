import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/app/login/actions";
import { getCurrentUser } from "@/lib/session";
import { roleLabels } from "@/lib/staff";

async function StaffDashboard() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <>
      <p>{user.name} · {roleLabels[user.role]}</p>
      {user.role === "OWNER" && (
        <nav className="flex flex-wrap gap-4">
          <Link href="/dashboard/users" className="underline">Kullanıcı listesi</Link>
          <Link href="/dashboard/signup-requests" className="underline">Hesap başvuruları</Link>
        </nav>
      )}
      <form action={signOut}>
        <button className="rounded border px-4 py-2">Çıkış yap</button>
      </form>
    </>
  );
}

export default function DashboardPage() {
  return (
    <main className="mx-auto w-full max-w-lg space-y-4 px-6 py-16">
      <h1 className="text-2xl font-semibold">Personel paneli</h1>
      <Suspense fallback={<p>Yükleniyor…</p>}><StaffDashboard /></Suspense>
    </main>
  );
}
