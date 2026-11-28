import "server-only";

import { prisma } from "@/lib/prisma";

export const roleLabels = {
  OWNER: "Patron",
  ACCOUNTANT: "Muhasebe",
  WAREHOUSE: "Depo",
  SALESPERSON: "Satışçı",
};

export function listStaff() {
  return prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, createdAt: true },
    orderBy: { id: "asc" },
  });
}
