import { PrismaClient } from "@prisma/client";

// Instance Prisma tunggal. Di lingkungan serverless (Vercel) tiap invocation
// dapat dipanggil ulang, jadi client disimpan pada global agar tidak membuka
// koneksi baru setiap kali hot-reload pada mode development.
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
