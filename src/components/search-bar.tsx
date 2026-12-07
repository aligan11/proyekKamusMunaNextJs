"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Loader2, Search, X } from "lucide-react";

// Bilah pencarian utama dengan live search (debounce 350 ms) — meniru perilaku
// Livewire `wire:model.live.debounce.350ms` pada katalog Laravel. Menekan "/"
// di mana pun akan memfokuskan kolom ini.
export function SearchBar({ defaultValue }: { defaultValue: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [value, setValue] = useState(defaultValue);
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const isFirstRun = useRef(true);

  useEffect(() => {
    setValue(defaultValue);
  }, [defaultValue]);

  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }
    if (value === defaultValue) {
      return;
    }

    const timer = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (value.trim()) {
        params.set("q", value.trim());
      } else {
        params.delete("q");
      }
      params.delete("page");
      startTransition(() => {
        router.replace(`${pathname}?${params.toString()}`, { scroll: false });
      });
    }, 350);

    return () => clearTimeout(timer);
  }, [value, defaultValue, pathname, router, searchParams]);

  // Pintasan "/" untuk fokus ke kolom pencarian.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const tag = (document.activeElement?.tagName ?? "").toLowerCase();
      if (event.key === "/" && tag !== "input" && tag !== "textarea") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="relative flex-1">
      <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted">
        <Search className="size-[18px]" />
      </span>

      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Cari kosakata Arab, latin, atau arti…"
        aria-label="Cari kosakata"
        autoComplete="off"
        spellCheck={false}
        className="field h-11 pl-10 pr-20 text-base"
      />

      <div className="absolute inset-y-0 right-0 flex items-center gap-2 pr-3">
        {isPending ? (
          <Loader2 className="size-4 animate-spin text-accent" />
        ) : value ? (
          <button
            type="button"
            onClick={() => setValue("")}
            aria-label="Hapus kata kunci"
            className="text-muted transition hover:text-fg"
          >
            <X className="size-4" />
          </button>
        ) : (
          <kbd className="hidden rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-muted sm:block">
            /
          </kbd>
        )}
      </div>
    </div>
  );
}
