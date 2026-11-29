import { Prisma } from "@/generated/prisma/browser";

const ConversionDecimal = Prisma.Decimal.clone({ precision: 40 });

export function convertEuroToTry(amount: string, rate: string) {
  return new ConversionDecimal(amount).times(rate).toFixed(2, ConversionDecimal.ROUND_HALF_UP);
}
