import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../src/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient() {
  const url = new URL(process.env.DATABASE_URL!);

  // TiDB Cloud mewajibkan TLS. Lokal (localhost) tidak memakai SSL.
  const isLocal = ["localhost", "127.0.0.1"].includes(url.hostname);

  const adapter = new PrismaMariaDb({
    host: url.hostname,
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.slice(1),
    connectionLimit: 5,
    connectTimeout: 10_000,
    acquireTimeout: 20_000,
    ssl: isLocal
      ? undefined
      : { minVersion: "TLSv1.2", rejectUnauthorized: true },
  });

  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;