import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { RequestedStaffRole } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { roleLabels } from "@/lib/staff";
import { reviewSignup } from "./actions";

type RequestPageProps = Pick<PageProps<"/dashboard/signup-requests">, "searchParams">;

async function PendingRequests({ searchParams }: RequestPageProps) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "OWNER") redirect("/dashboard");

  const [{ error, status }, requests] = await Promise.all([
    searchParams,
    prisma.signupRequest.findMany({
      where: { status: 0 },
      select: { id: true, name: true, surname: true, email: true, requestedRole: true },
      orderBy: { id: "asc" },
    }),
  ]);

  const errorMessage =
    error === "existing" ? "Bu e-posta adresiyle bir hesap zaten var." :
    error === "missing" ? "Bu başvuru daha önce işlenmiş." :
    error ? "İşlem doğrulanamadı." : null;
  const statusMessage =
    status === "approved" ? "Hesap onaylandı." :
    status === "rejected" ? "Başvuru reddedildi." : null;

  return (
    <>
      {errorMessage && <p role="alert" className="text-red-600 dark:text-red-400">{errorMessage}</p>}
      {statusMessage && <p role="status">{statusMessage}</p>}
      {requests.length === 0 ? <p>Bekleyen başvuru yok.</p> : (
        <>
          <p>Onaylamadan önce başvuran kişinin kimliğini doğrulayın.</p>
          <ul className="divide-y border-y">
            {requests.map((request) => (
              <li key={request.id} className="space-y-3 py-4">
                <p className="font-medium">{request.name} {request.surname}</p>
                <p className="break-all">{request.email} · {roleLabels[request.requestedRole]}</p>
                <form action={reviewSignup} className="flex flex-wrap items-end gap-3">
                  <input type="hidden" name="id" value={request.id} />
                  <label>
                    Atanacak rol
                    <select name="role" defaultValue={request.requestedRole}
                      className="mt-1 block rounded border bg-background px-3 py-2">
                      {Object.values(RequestedStaffRole).map((role) => (
                        <option key={role} value={role}>{roleLabels[role]}</option>
                      ))}
                    </select>
                  </label>
                  <button name="decision" value="approve" className="rounded bg-foreground px-4 py-2 text-background">
                    Onayla
                  </button>
                  <button name="decision" value="reject" className="rounded border px-4 py-2">
                    Reddet
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

export default function SignupRequestsPage({ searchParams }: RequestPageProps) {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-4 px-6 py-16">
      <Link href="/dashboard" className="underline">Personel paneli</Link>
      <h1 className="text-2xl font-semibold">Hesap başvuruları</h1>
      <Suspense fallback={<p>Yükleniyor…</p>}>
        <PendingRequests searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
