import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-32 text-center">
      <p className="label-mono">404</p>
      <h1 className="font-serif text-3xl font-semibold text-fg">Halaman tidak ditemukan</h1>
      <p className="max-w-sm text-sm text-muted">
        Entri kamus atau halaman yang Anda cari tidak tersedia.
      </p>
      <Link href="/" className="btn-accent mt-2">
        Kembali ke katalog
      </Link>
    </div>
  );
}
