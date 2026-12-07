"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export type PromoSlide = {
  eyebrow: string;
  title: string;
  note: string | null;
  arabic: string | null;
  href: string;
  cta: string;
  image: string | null;
  overlay: string;
};

// Carousel banner: slide pertama berasal dari kosakata trending, sisanya dari
// tabel promo_slides. Auto-berpindah tiap 5 detik dan berhenti saat kursor di atasnya.
export function PromoCarousel({ slides }: { slides: PromoSlide[] }) {
  const total = slides.length;
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (total <= 1 || paused) {
      return;
    }
    const timer = setInterval(() => {
      setCurrent((index) => (index + 1) % total);
    }, 5000);
    return () => clearInterval(timer);
  }, [total, paused]);

  if (total === 0) {
    return null;
  }

  return (
    <section
      className="relative mb-8 h-44 overflow-hidden rounded-lg border border-line bg-surface sm:h-52"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {slides.map((slide, index) => (
        <Link
          key={`${slide.title}-${index}`}
          href={slide.href || "/"}
          aria-hidden={index !== current}
          tabIndex={index === current ? 0 : -1}
          className={`absolute inset-0 block transition-opacity duration-500 ${
            index === current ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          {slide.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={slide.image}
              alt={slide.title}
              loading={index === 0 ? "eager" : "lazy"}
              decoding="async"
              className="absolute inset-0 size-full object-cover"
            />
          ) : null}

          <span className={`absolute inset-0 bg-gradient-to-r ${slide.overlay}`} />

          <span className="relative flex h-full flex-col justify-center gap-2 px-6 sm:px-10">
            <span className="label-mono w-fit rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-white backdrop-blur-sm">
              {slide.eyebrow}
            </span>
            <span className="max-w-lg font-serif text-xl font-semibold leading-snug text-white sm:text-2xl">
              {slide.title}
            </span>
            {slide.note ? (
              <span className="max-w-md text-xs text-white/85 sm:text-sm">{slide.note}</span>
            ) : null}
            <span className="mt-1 flex w-fit items-center gap-1.5 font-mono text-xs font-semibold text-white">
              {slide.cta}
              <ChevronRight className="size-4" />
            </span>
          </span>

          {slide.arabic ? (
            <span
              dir="rtl"
              lang="ar"
              className="pointer-events-none absolute -right-1 bottom-1 font-arabic text-6xl font-bold leading-none text-white/20 sm:text-7xl"
            >
              {slide.arabic}
            </span>
          ) : null}
        </Link>
      ))}

      {total > 1 ? (
        <>
          <div className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-1.5">
            {slides.map((slide, index) => (
              <button
                key={`dot-${slide.title}-${index}`}
                type="button"
                onClick={() => setCurrent(index)}
                aria-label={`Buka slide ${index + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  index === current ? "w-5 bg-white" : "w-1.5 bg-white/50 hover:bg-white/80"
                }`}
              />
            ))}
          </div>

          <div className="absolute inset-y-0 right-0 flex items-center px-2">
            <button
              type="button"
              onClick={() => setCurrent((index) => (index + 1) % total)}
              aria-label="Slide berikutnya"
              className="flex size-8 items-center justify-center rounded-md border border-white/25 bg-black/20 text-white backdrop-blur transition hover:bg-black/40"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
          <div className="absolute inset-y-0 left-0 flex items-center px-2">
            <button
              type="button"
              onClick={() => setCurrent((index) => (index - 1 + total) % total)}
              aria-label="Slide sebelumnya"
              className="flex size-8 items-center justify-center rounded-md border border-white/25 bg-black/20 text-white backdrop-blur transition hover:bg-black/40"
            >
              <ChevronLeft className="size-4" />
            </button>
          </div>
        </>
      ) : null}
    </section>
  );
}
