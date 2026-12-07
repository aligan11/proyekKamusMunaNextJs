import { AdminManager } from "@/components/admin/admin-manager";
import type { AdminWord } from "@/components/admin/types";
import { getCategories, getWords } from "@/lib/queries";

export const dynamic = "force-dynamic";

// Halaman /admin — pengganti panel Filament. Data awal diambil di server, lalu
// tabel dikelola di klien (cari, edit, hapus, tambah, unggah aset).
export default async function AdminPage() {
  const [categories, result] = await Promise.all([
    getCategories(),
    getWords({ page: 1 }),
  ]);

  const initialWords = result.items as AdminWord[];

  return (
    <AdminManager
      categories={categories}
      initialWords={initialWords}
      initialTotal={result.total}
    />
  );
}
