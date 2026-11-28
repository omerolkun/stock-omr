import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/session";
import { listStaff, roleLabels } from "@/lib/staff";

async function UserDirectory() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "OWNER") redirect("/dashboard");

  const users = await listStaff();
  return (
    <>
      <Link href="/dashboard" className="underline">Personel paneli</Link>
      <h1 className="text-2xl font-semibold">Kullanıcı listesi</h1>
      <table className="w-full text-left">
        <thead><tr><th>Ad</th><th>E-posta</th><th>Rol</th></tr></thead>
        <tbody>
          {users.map(({ id, name, email, role }) => (
            <tr key={id} className="border-t">
              <td className="py-2">{name}</td>
              <td className="py-2">{email}</td>
              <td className="py-2">{role ? roleLabels[role] : "Atanmamış"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

export default function UsersPage() {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-4 px-6 py-16">
      <Suspense fallback={<p>Yükleniyor…</p>}><UserDirectory /></Suspense>
    </main>
  );
}
