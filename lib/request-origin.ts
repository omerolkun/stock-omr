import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

export async function requireSameOrigin(errorPath: string) {
  const requestHeaders = await headers();
  const origin = requestHeaders.get("origin");
  const host = requestHeaders.get("host");
  const expectedOrigin = process.env.APP_ORIGIN ??
    (process.env.NODE_ENV === "development" && host ? `http://${host}` : undefined);

  if (!origin || origin !== expectedOrigin) redirect(errorPath);
}
