import type { CariTransactionType } from "@/generated/prisma/enums";

export const transactionLabels: Record<CariTransactionType, string> = {
  INVOICE: "Fatura",
  PAYMENT: "Ödeme",
  OPENING_BALANCE: "Açılış bakiyesi",
  CREDIT_NOTE: "Alacak dekontu",
  ADJUSTMENT: "Bakiye düzeltmesi",
};
