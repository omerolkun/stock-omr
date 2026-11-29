import { Prisma } from "@/generated/prisma/client";

export function readProductInput(formData: FormData) {
  const brandInput = formData.get("brand");
  const typeInput = formData.get("type");
  const bagVolumeInput = formData.get("bagVolume");
  if (typeof brandInput !== "string" || typeof typeInput !== "string" ||
      (bagVolumeInput !== null && typeof bagVolumeInput !== "string")) return null;

  const brand = brandInput.trim();
  const type = typeInput.trim();
  const weight = bagVolumeInput?.trim().replace(",", ".") ?? "";
  if (!brand || brand.length > 191 || !type || type.length > 191) return null;
  if (!weight) return { brand, type, bagVolume: null };
  if (!/^\d{1,7}(\.\d{1,3})?$/.test(weight)) return null;

  const bagVolume = new Prisma.Decimal(weight);
  return bagVolume.gt(0) ? { brand, type, bagVolume } : null;
}
