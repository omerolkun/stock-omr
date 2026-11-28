import "dotenv/config";

import { userInfo } from "node:os";
import { Role } from "../generated/prisma/enums";
import { hashPassword } from "../lib/password";
import { prisma } from "../lib/prisma";

async function provision() {
  const [rawEmail, rawName, rawSurname, rawRole] = process.argv.slice(2);
  const email = rawEmail?.trim().toLowerCase();
  const name = rawName?.trim();
  const surname = rawSurname?.trim();
  const role = Object.values(Role).find((value) => value === rawRole);
  if (!email || email.length > 191 || !/^[^\s@]+@[^\s@]+$/.test(email) ||
      !name || name.length > 191 || !surname || surname.length > 191 ||
      !role || process.stdin.isTTY) {
    throw new Error("Usage: npm run staff:provision -- <email> <name> <surname> <role> (password on stdin)");
  }

  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of process.stdin) {
    const buffer = Buffer.from(chunk);
    size += buffer.length;
    if (size > 514) throw new Error("Password input exceeds the supported length.");
    chunks.push(buffer);
  }

  const password = Buffer.concat(chunks).toString("utf8").replace(/\r?\n$/, "");
  if (password.length < 15 || password.length > 128) {
    throw new Error("Use a password between 15 and 128 characters.");
  }
  const passwordHash = await hashPassword(password);
  const actorName = `CLI:${userInfo().username}`;

  await prisma.$transaction(async (tx) => {
    const existing = await tx.user.findUnique({ where: { email }, select: { id: true } });
    let userId: number;
    if (existing) {
      // Support provisioning legacy accounts before the NOT NULL migration.
      const updated = await tx.$executeRaw`
        UPDATE User
        SET name = ${name}, surname = ${surname}, role = ${role}, passwordHash = ${passwordHash}
        WHERE id = ${existing.id} AND passwordHash IS NULL
          AND (role IS NULL OR role = ${role})
      `;
      if (updated !== 1) {
        throw new Error("The account already has a password or a different role.");
      }
      userId = existing.id;
    } else {
      const user = await tx.user.create({ data: { email, name, surname, role, passwordHash } });
      userId = user.id;
    }

    await tx.auditLog.create({
      data: {
        actorName,
        action: existing ? "UPDATE" : "CREATE",
        targetType: "User",
        targetId: userId,
      },
    });
  });

  console.log(`Staff account provisioned for ${email}.`);
}

provision()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Staff provisioning failed.");
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
