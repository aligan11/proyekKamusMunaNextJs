"use client";

import { useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LayoutGrid, Loader2 } from "lucide-react";

import type { CategoryItem } from "@/lib/queries";

// Rail kategori: mengklik kategori aktif akan membatalkan filter (toggle),
// sama seperti method `selectCategory` pada komponen ArabicCatalog Laravel.
export function CategoryRail({
  categories,
  activeId,
}: {
  categories: CategoryItem[];
  activeId: number | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  function select(id: number | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (id === null || id === activeId) {
      params.delete("kategori");
    } else {
      params.set("kategori", String(id));
    }
    params.delete("page");
    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    });
  }

  const itemClass = (active: boolean) =>
    `flex w-16 shrink-0 flex-col items-center gap-2 transition ${
      active ? "text-accent" : "text-muted hover:text-fg"
    }`;

  const circleClass = (active: boolean) =>
    `flex size-14 items-center justify-center rounded-full border transition ${
      active
        ? "border-accent bg-accent/10 text-accent"
        : "border-line bg-surface hover:border-accent/50"
    }`;

  return (
    <section
      id="kategori"
      className="scroll-mt-20 border-b border-line py-4"
    >
      <div className="flex items-center justify-between pb-3">
        <span className="label-mono">Kategori</span>
        {isPending ? <Loader2 className="size-3.5 animate-spin text-accent" /> : null}
      </div>

      <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
        <button type="button" onClick={() => select(null)} className={itemClass(activeId === null)}>
          <span className={circleClass(activeId === null)}>
            <LayoutGrid className="size-6" />
          </span>
          <span className="w-full truncate text-center text-[11px] font-medium leading-tight">
            Semua
          </span>
        </button>

        {categories.map((category) => {
          const active = activeId === category.id;
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => select(category.id)}
              className={itemClass(active)}
            >
              <span className={circleClass(active)}>
                <span className="font-mono text-[13px] font-semibold">
                  {category.name.slice(0, 2).toUpperCase()}
                </span>
              </span>
              <span className="w-16 truncate text-center text-[11px] font-medium leading-tight">
                {category.name}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
