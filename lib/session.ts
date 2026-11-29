import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";

const cookieName = process.env.NODE_ENV === "production" ? "__Host-voqa-session" : "voqa-session";
const sessionDuration = 8 * 60 * 60 * 1000;

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function startSession(userId: number) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + sessionDuration);
  const store = await cookies();
  const previousToken = store.get(cookieName)?.value;

  await prisma.$transaction([
    prisma.session.deleteMany({
      where: {
        OR: [
          { expiresAt: { lte: new Date() } },
          ...(previousToken ? [{ tokenHash: hashToken(previousToken) }] : []),
        ],
      },
    }),
    prisma.session.create({ data: { tokenHash: hashToken(token), userId, expiresAt } }),
  ]);

  store.set(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function endSession() {
  const store = await cookies();
  const token = store.get(cookieName)?.value;
  if (token) {
    await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
  store.delete(cookieName);
}

export async function getCurrentUser() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;

  await connection();
  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token), expiresAt: { gt: new Date() } },
    select: { user: { select: { id: true, name: true, surname: true, role: true } } },
  });

  return session?.user ?? null;
}
