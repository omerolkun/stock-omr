import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prismaInstance?: { client: PrismaClient; constructor: typeof PrismaClient };
};

const cached = globalForPrisma.prismaInstance;

export const prisma = cached?.constructor === PrismaClient
  ? cached.client
  : new PrismaClient({
      adapter: new PrismaMariaDb({
        host: process.env.DATABASE_HOST!,
        port: Number(process.env.DATABASE_PORT),
        user: process.env.DATABASE_USER!,
        password: process.env.DATABASE_PASSWORD!,
        database: process.env.DATABASE_NAME!,
        connectionLimit: 5,
      }),
    });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prismaInstance = { client: prisma, constructor: PrismaClient };
}
