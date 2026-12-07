import { NextResponse } from "next/server";
import type { Session } from "next-auth";

import { auth } from "@/auth";
import { isAdminEmail } from "@/lib/admin";

export type AdminGuard =
  | { ok: true; session: Session }
  | { ok: false; response: NextResponse };

/**
 * Memverifikasi sesi admin untuk route handler API.
 *
 * Mengembalikan 401 bila pengguna belum login sama sekali, dan 403 bila sudah
 * login tetapi emailnya tidak terdaftar pada `ADMIN_EMAILS`. Dengan begitu
 * klien dapat membedakan "belum login" dari "tidak punya hak akses".
 */
export async function requireAdmin(
  message = "Akses ditolak. Hanya admin yang dapat melakukan operasi ini.",
): Promise<AdminGuard> {
  const session = await auth();

  if (!session?.user) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Anda belum masuk. Silakan login terlebih dahulu." },
        { status: 401 },
      ),
    };
  }

  if (!isAdminEmail(session.user.email)) {
    return {
      ok: false,
      response: NextResponse.json({ error: message }, { status: 403 }),
    };
  }

  return { ok: true, session };
}
