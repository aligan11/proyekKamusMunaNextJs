import Link from "next/link";
import { Star } from "lucide-react";

import { AudioButton } from "@/components/audio-button";
import { getAudioUrl, resolveAssetUrl } from "@/lib/media";
import type { WordCard as WordCardData } from "@/lib/queries";

// Kartu entri kamus: pratinjau aset, kata Arab, transliterasi, arti, kelas
// kata, dan tombol putar audio makhraj bila tersedia.
export function WordCard({ word }: { word: WordCardData }) {
  const image = resolveAssetUrl(word.imagePath);
  const audio = getAudioUrl(word);

  return (
    <article className="panel group flex flex-col overflow-hidden transition hover:border-accent/50">
      <Link
        href={`/kosakata/${word.id}`}
        className="relative block aspect-square overflow-hidden bg-elevated"
      >
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={word.meaning}
            loading="lazy"
            decoding="async"
            className="size-full object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <span
            dir="rtl"
            lang="ar"
            className="flex size-full items-center justify-center font-arabic text-4xl font-semibold text-accent/70"
          >
            {word.arabicText}
          </span>
        )}

        {word.isTrending ? (
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded bg-amber-500 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-white">
            <Star className="size-3" fill="currentColor" stroke="none" />
            Trending
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col gap-2 border-t border-line p-4">
        <div className="flex items-start justify-between gap-2">
          <p
            dir="rtl"
            lang="ar"
            className="font-arabic text-2xl font-semibold leading-[1.6] text-fg"
          >
            {word.arabicText}
          </p>
          <AudioButton src={audio} label={`Putar makhraj ${word.meaning}`} />
        </div>

        <p className="font-mono text-xs italic text-muted">{word.latinText}</p>

        <p className="line-clamp-2 text-sm font-semibold text-fg">{word.meaning}</p>

        {word.category ? (
          <p className="label-mono mt-auto pt-2">{word.category.name}</p>
        ) : null}
      </div>
    </article>
  );
}
