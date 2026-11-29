"use client";

import { useState, type ReactNode } from "react";
import type { CariType } from "@/generated/prisma/enums";

type AccountOption = {
  id: number;
  code: string;
  name: string;
  currency: string;
  type: CariType;
};

export function AccountCurrencyFields({
  accounts,
  inputClass,
  children,
}: {
  accounts: AccountOption[];
  inputClass: string;
  children: ReactNode;
}) {
  const [accountId, setAccountId] = useState("");
  const account = accounts.find((option) => String(option.id) === accountId);

  return (
    <>
      <div className="sm:col-span-2">
        <label htmlFor="transaction-cari-account">Cari hesap</label>
        <div className="flex items-center justify-between gap-2">
          <select
            id="transaction-cari-account"
            name="accountId"
            required
            value={account?.id ?? ""}
            onChange={(event) => setAccountId(event.target.value)}
            className={`${inputClass} min-w-0 flex-1`}
          >
            <option value="" disabled>Cari hesap seçin</option>
            {accounts.map((option) => (
              <option key={option.id} value={option.id}>
                {option.code} · {option.name}
              </option>
            ))}
          </select>
          <span aria-live="polite" className="mt-1 shrink-0 text-sm font-medium">
            {account && (account.type === "CLIENT" ? "Müşteri" : "Tedarikçi")}
          </span>
        </div>
      </div>
      {children}
      <div>
        <label htmlFor="transaction-amount">Tutar</label>
        <div className="flex gap-2">
          <input
            id="transaction-amount"
            name="amount"
            inputMode="decimal"
            required
            maxLength={20}
            pattern="[0-9]{1,15}([.,][0-9]{1,4})?"
            placeholder="1250,50"
            className={`${inputClass} min-w-0 flex-1`}
          />
          <input
            aria-label="Para birimi"
            value={account?.currency ?? ""}
            readOnly
            className="mt-1 w-16 shrink-0 rounded border bg-foreground/5 px-2 py-2 text-center"
          />
        </div>
      </div>
    </>
  );
}
