import type { DefaultSession } from "next-auth";

// Menambah field kustom pada sesi Auth.js (NextAuth v5).
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      isAdmin: boolean;
    } & DefaultSession["user"];
  }
}
