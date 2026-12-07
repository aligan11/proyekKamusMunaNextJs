import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Paginasi server-side yang mempertahankan parameter pencarian & kategori.
export function Pagination({
  page,
  pageCount,
  query,
}: {
  page: number;
  pageCount: number;
  query: Record<string, string>;
}) {
  if (pageCount <= 1) {
    return null;
  }

  function href(target: number) {
    const params = new URLSearchParams(query);
    if (target > 1) {
      params.set("page", String(target));
    } else {
      params.delete("page");
    }
    const qs = params.toString();
    return qs ? `/?${qs}` : "/";
  }

  // Jendela nomor halaman di sekitar halaman aktif.
  const pages: number[] = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(pageCount, start + 4);
  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }

  const linkClass = "flex size-9 items-center justify-center rounded-md border text-sm transition";
  const inactive = "border-line text-muted hover:border-accent/50 hover:text-accent";

  return (
    <nav className="mt-10 flex items-center justify-center gap-1.5" aria-label="Navigasi halaman">
      {page > 1 ? (
        <Link href={href(page - 1)} aria-label="Halaman sebelumnya" className={`${linkClass} ${inactive}`}>
          <ChevronLeft className="size-4" />
        </Link>
      ) : (
        <span className={`${linkClass} border-line text-muted opacity-40`}>
          <ChevronLeft className="size-4" />
        </span>
      )}

      {pages.map((item) => (
        <Link
          key={item}
          href={href(item)}
          aria-current={item === page ? "page" : undefined}
          className={`${linkClass} ${
            item === page
              ? "border-accent bg-accent/12 font-semibold text-accent"
              : inactive
          }`}
        >
          {item}
        </Link>
      ))}

      {page < pageCount ? (
        <Link href={href(page + 1)} aria-label="Halaman berikutnya" className={`${linkClass} ${inactive}`}>
          <ChevronRight className="size-4" />
        </Link>
      ) : (
        <span className={`${linkClass} border-line text-muted opacity-40`}>
          <ChevronRight className="size-4" />
        </span>
      )}
    </nav>
  );
}
