import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Star } from "lucide-react";

import { AudioButton } from "@/components/audio-button";
import { WordCard } from "@/components/word-card";
import { getAudioUrl, resolveAssetUrl } from "@/lib/media";
import { getRelated, getWord } from "@/lib/queries";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const word = await getWord(Number(id));

  if (!word) {
    return { title: "Kosakata tidak ditemukan" };
  }

  const image = resolveAssetUrl(word.imagePath);
  return {
    title: `${word.meaning} (${word.latinText})`,
    description:
      word.description ??
      `Arti "${word.meaning}" dalam bahasa Arab: ${word.arabicText} (${word.latinText}). Lengkap dengan contoh kalimat dan audio makhraj.`,
    openGraph: image ? { images: [image] } : undefined,
  };
}

export default async function WordDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  const wordId = Number(id);

  if (!Number.isInteger(wordId) || wordId <= 0) {
    notFound();
  }

  const word = await getWord(wordId);
  if (!word) {
    notFound();
  }

  const related = await getRelated(word.categoryId, word.id);
  const audio = getAudioUrl(word);
  const image = resolveAssetUrl(word.imagePath);

  return (
    <div className="animate-fade-up pt-6">
      {/* Sub-header */}
      <div className="mb-6 flex items-center gap-3">
        <Link
          href="/"
          aria-label="Kembali ke katalog"
          className="flex size-9 items-center justify-center rounded-md border border-line text-muted transition hover:border-accent/60 hover:text-accent"
        >
          <ArrowLeft className="size-[18px]" />
        </Link>
        <p className="label-mono">Detail Kosakata</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Media */}
        <div className="relative overflow-hidden rounded-lg border border-line bg-elevated">
          <div className="relative aspect-square w-full">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image} alt={word.meaning} className="size-full object-cover" />
            ) : (
              <span
                dir="rtl"
                lang="ar"
                className="flex size-full items-center justify-center font-arabic text-8xl font-semibold text-accent/70"
              >
                {word.arabicText}
              </span>
            )}

            {word.isTrending ? (
              <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded bg-amber-500 px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wide text-white">
                <Star className="size-3.5" fill="currentColor" stroke="none" />
                Trending
              </span>
            ) : null}
          </div>
        </div>

        {/* Detail */}
        <div className="flex flex-col">
          {word.category ? (
            <Link
              href={`/?kategori=${word.category.id}`}
              className="label-mono w-fit rounded-full border border-line px-3 py-1 text-accent transition hover:border-accent/60"
            >
              {word.category.name}
            </Link>
          ) : null}

          <p
            dir="rtl"
            lang="ar"
            className="mt-5 font-arabic text-5xl font-semibold leading-[1.5] text-fg"
          >
            {word.arabicText}
          </p>

          <p className="mt-3 font-mono text-base italic text-muted">{word.latinText}</p>

          <p className="mt-5 font-serif text-3xl font-semibold text-accent">{word.meaning}</p>

          <div className="mt-6">
            <AudioButton src={audio} variant="full" />
          </div>

          {word.description ? (
            <div className="mt-8 border-t border-line pt-6">
              <h2 className="label-mono">Deskripsi</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">{word.description}</p>
            </div>
          ) : null}

          {word.exampleSentence ? (
            <div className="mt-6">
              <h2 className="label-mono">Contoh Penggunaan</h2>
              <div className="mt-2.5 rounded-lg border border-line bg-elevated p-4">
                <p dir="rtl" lang="ar" className="font-arabic text-2xl leading-loose text-fg">
                  {word.exampleSentence}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Kosakata serupa */}
      {related.length > 0 ? (
        <section className="mt-14">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-fg">Kosakata serupa</h2>
            <Link
              href={`/?kategori=${word.categoryId}`}
              className="font-mono text-xs text-accent transition hover:underline"
            >
              Lihat semua
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {related.map((item) => (
              <WordCard key={item.id} word={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
