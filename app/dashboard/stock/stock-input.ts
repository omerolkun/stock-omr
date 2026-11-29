export const maxStockCount = 2_147_483_647;

export function readText(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export function readCount(value: string) {
  if (!/^\d{1,10}$/.test(value)) return null;
  const count = Number(value);
  return count <= maxStockCount ? count : null;
}
