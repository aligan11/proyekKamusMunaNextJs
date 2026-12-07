import { Suspense } from "react";
import Link from "next/link";
import { SearchX } from "lucide-react";

import { CategoryRail } from "@/components/category-rail";
import { Pagination } from "@/components/pagination";
import { PromoCarousel, type PromoSlide } from "@/components/promo-carousel";
import { SearchBar } from "@/components/search-bar";
import { WordCard } from "@/components/word-card";
import { resolveAssetUrl } from "@/lib/media";
import {
  getCategories,
  getPromoSlides,
  getTrending,
  getWords,
  PAGE_SIZE,
} from "@/lib/queries";

// Halaman selalu dirender saat runtime (query Prisma + parameter pencarian),
// sehingga tidak dieksekusi pada saat build Vercel.
export const dynamic = "force-dynamic";

type SearchParams = Promise<{ q?: string; kategori?: string; page?: string }>;

export default async function HomePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;

  const q = params.q?.trim() ?? "";
  const parsedCategory = params.kategori ? Number(params.kategori) : NaN;
  const categoryId = Number.isFinite(parsedCategory) && parsedCategory > 0 ? parsedCategory : undefined;
  const parsedPage = params.page ? Number(params.page) : 1;
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const [categories, dbSlides, trending, result] = await Promise.all([
    getCategories(),
    getPromoSlides(),
    getTrending(),
    getWords({ q, categoryId, page }),
  ]);

  const featured = trending[0];

  // Slide pertama selalu "Kata Hari Ini" dari kosakata trending, sisanya dari DB.
  const promoSlides: PromoSlide[] = [
    {
      eyebrow: "Kata Hari Ini",
      title: featured?.meaning ?? "Perluas kosakata harianmu",
      note: featured?.latinText ?? "Mulai dari kata yang paling sering dipakai",
      arabic: featured?.arabicText ?? "قَامُوس",
      href: featured ? `/kosakata/${featured.id}` : "/",
      cta: "Pelajari sekarang",
      image: resolveAssetUrl(featured?.imagePath),
      overlay: "from-emerald-800/95 via-emerald-700/75 to-teal-500/35",
    },
    ...dbSlides.map((slide) => ({
      eyebrow: slide.eyebrow,
      title: slide.title,
      note: slide.note,
      arabic: slide.arabic,
      href: slide.href || "/",
      cta: slide.cta,
      image: resolveAssetUrl(slide.imagePath),
      overlay: slide.overlay,
    })),
  ];

  const query: Record<string, string> = {};
  if (q) {
    query.q = q;
  }
  if (categoryId) {
    query.kategori = String(categoryId);
  }

  const activeCategory = categories.find((category) => category.id === categoryId);

  return (
    <div className="animate-fade-up pt-6">
      {/* Hero editorial */}
      <div className="mb-6 flex flex-col gap-1">
        <p className="label-mono">Kamus Visual Arab — Indonesia</p>
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
          Telusuri kosakata Arab
        </h1>
        <p className="max-w-xl text-sm text-muted">
          Berharakat lengkap dengan transliterasi latin, arti bahasa Indonesia, contoh
          kalimat, dan audio pelafalan.
        </p>
      </div>

      <Suspense fallback={<div className="h-11 rounded-md border border-line bg-surface" />}>
        <SearchBar defaultValue={q} />
      </Suspense>

      <div className="mt-6">
        <PromoCarousel slides={promoSlides} />
      </div>

      <Suspense fallback={<div className="h-28 rounded-md border border-line bg-surface" />}>
        <CategoryRail categories={categories} activeId={categoryId ?? null} />
      </Suspense>

      {/* Ringkasan hasil */}
      <div className="flex items-baseline justify-between gap-3 py-5">
        <h2 className="text-sm font-semibold text-fg">
          {q ? (
            <>
              Hasil untuk <span className="text-accent">“{q}”</span>
            </>
          ) : activeCategory ? (
            <>Kategori: {activeCategory.name}</>
          ) : (
            "Kosakata populer"
          )}
        </h2>
        <p className="label-mono">
          {result.total} kata · hal {result.page}/{result.pageCount}
        </p>
      </div>

      {result.items.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-line px-6 py-20 text-center">
          <span className="flex size-12 items-center justify-center rounded-full border border-line text-muted">
            <SearchX className="size-6" />
          </span>
          <div>
            <p className="text-sm font-semibold text-fg">Kosakata tidak ditemukan</p>
            <p className="mt-1 text-xs text-muted">
              Coba kata kunci lain atau pilih kategori yang berbeda.
            </p>
          </div>
          <Link href="/" className="btn-accent mt-1">
            Reset pencarian
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {result.items.map((word) => (
            <WordCard key={word.id} word={word} />
          ))}
        </div>
      )}

      <Pagination page={result.page} pageCount={result.pageCount} query={query} />

      <p className="py-10 text-center font-mono text-[11px] text-muted">
        Menampilkan maksimum {PAGE_SIZE} entri per halaman · Qamuna
      </p>
    </div>
  );
}
