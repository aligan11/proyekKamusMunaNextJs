import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";

import { isAdminEmail } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

/**
 * Konfigurasi Auth.js (NextAuth v5) dengan Google Provider.
 *
 * Sesi disimpan di database lewat PrismaAdapter. Flag `isAdmin` dihitung dari
 * daftar email pada environment variable `ADMIN_EMAILS`, bukan dari kolom DB,
 * sehingga admin dapat ditambah/dihapus tanpa migrasi data.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "database" },
  trustHost: true,
  providers: [
    Google({
      allowDangerousEmailAccountLinking: true,
    }),
  ],
  callbacks: {
    session({ session, user }) {
      if (session.user) {
        session.user.id = user.id;
        session.user.isAdmin = isAdminEmail(user.email);
      }
      return session;
    },
  },
});
