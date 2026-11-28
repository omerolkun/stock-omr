"use client";

import { useState } from "react";
import { transactionLabels } from "../transaction-labels";

export function TransactionTypeFields({ inputClass }: { inputClass: string }) {
  const [type, setType] = useState("INVOICE");
  const requiresDirection = type === "OPENING_BALANCE" || type === "ADJUSTMENT";

  return (
    <>
      <label>
        Hareket türü
        <select name="transactionType" value={type} onChange={(event) => setType(event.target.value)} className={inputClass}>
          {Object.entries(transactionLabels).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>
      <label>
        Borç / Alacak
        {requiresDirection ? (
          <select key={type} name="direction" required defaultValue="" className={inputClass}>
            <option value="" disabled>Borç veya Alacak seçin</option>
            <option value="DEBIT">Borç</option>
            <option value="CREDIT">Alacak</option>
          </select>
        ) : (
          <input value="Otomatik" readOnly className={`${inputClass} read-only:bg-foreground/5`} />
        )}
      </label>
    </>
  );
}
