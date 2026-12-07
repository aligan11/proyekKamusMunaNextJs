import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { isAdminEmail } from "@/lib/admin";

export const dynamic = "force-dynamic";

// Proteksi server: halaman /admin hanya untuk sesi login dengan email yang
// terdaftar pada environment variable ADMIN_EMAILS.
export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();

  if (!session?.user) {
    redirect("/api/auth/signin?callbackUrl=/admin");
  }

  if (!isAdminEmail(session.user.email)) {
    redirect("/");
  }

  return <>{children}</>;
}
