/**
 * Helper hak akses admin berbasis environment variable `ADMIN_EMAILS`.
 *
 * Modul ini sengaja tidak mengimpor `auth()` maupun Prisma agar bebas dari
 * circular import (auth.ts memakai `isAdminEmail`). Pemanggil (route handler
 * / layout server) yang bertanggung jawab memverifikasi sesi via `auth()`.
 */

export function getAdminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email?: string | null): boolean {
  if (!email) {
    return false;
  }
  return getAdminEmails().includes(email.trim().toLowerCase());
}
