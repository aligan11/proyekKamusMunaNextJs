"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";

import { WordForm } from "@/components/admin/word-form";
import {
  PAGE_SIZE,
  type AdminCategory,
  type AdminWord,
} from "@/components/admin/types";

type Props = {
  categories: AdminCategory[];
  initialWords: AdminWord[];
  initialTotal: number;
};

// Tabel manajemen kosakata (pengganti resource Filament) + form tambah/edit.
export function AdminManager({ categories, initialWords, initialTotal }: Props) {
  const [words, setWords] = useState<AdminWord[]>(initialWords);
  const [total, setTotal] = useState(initialTotal);
  const [q, setQ] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminWord | null>(null);

  const isFirstRun = useRef(true);

  async function load(nextQ = q, nextCategory = categoryId, nextPage = page) {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (nextQ.trim()) params.set("q", nextQ.trim());
      if (nextCategory) params.set("category", nextCategory);
      params.set("page", String(nextPage));

      const response = await fetch(`/api/words?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Gagal memuat data.");
      }
      const data = (await response.json()) as { items: AdminWord[]; total: number };
      setWords(data.items);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }
    const timer = setTimeout(() => {
      void load(q, categoryId, page);
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, categoryId, page]);

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(word: AdminWord) {
    setEditing(word);
    setFormOpen(true);
  }

  async function remove(word: AdminWord) {
    if (!window.confirm(`Hapus kosakata "${word.meaning}"? Tindakan ini tidak bisa dibatalkan.`)) {
      return;
    }
    const response = await fetch(`/api/words/${word.id}`, { method: "DELETE" });
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? "Gagal menghapus kosakata.");
      return;
    }
    void load();
  }

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="pt-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-mono">Manajemen Data</p>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-fg">
            Kosakata
          </h1>
        </div>
        <button type="button" onClick={openCreate} className="btn-accent">
          <Plus className="size-4" />
          Tambah kosakata
        </button>
      </div>

      {/* Toolbar: pencarian + filter kategori */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-52">
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-muted">
            <Search className="size-4" />
          </span>
          <input
            value={q}
            onChange={(event) => {
              setQ(event.target.value);
              setPage(1);
            }}
            placeholder="Cari arti, latin, atau teks Arab…"
            className="field h-10 pl-9"
          />
        </div>
        <select
          value={categoryId}
          onChange={(event) => {
            setCategoryId(event.target.value);
            setPage(1);
          }}
          className="field h-10 w-52"
        >
          <option value="">Semua kategori</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        {loading ? <Loader2 className="size-4 animate-spin text-accent" /> : null}
      </div>

      {error ? (
        <p className="mb-4 rounded-md border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-500">
          {error}
        </p>
      ) : null}

      {/* Tabel */}
      <div className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-line text-left">
                <th className="label-mono px-4 py-3">Aset</th>
                <th className="label-mono px-4 py-3">Teks Arab</th>
                <th className="label-mono px-4 py-3">Latin</th>
                <th className="label-mono px-4 py-3">Arti</th>
                <th className="label-mono px-4 py-3">Kategori</th>
                <th className="label-mono px-4 py-3">Trending</th>
                <th className="label-mono px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {words.length === 0 && !loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-16 text-center text-sm text-muted">
                    Tidak ada data.
                  </td>
                </tr>
              ) : null}

              {words.map((word) => (
                <tr key={word.id} className="border-b border-line last:border-0 hover:bg-elevated">
                  <td className="px-4 py-3">
                    {word.imagePath ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={word.imagePath}
                        alt={word.meaning}
                        className="size-10 rounded border border-line object-cover"
                      />
                    ) : (
                      <span
                        dir="rtl"
                        lang="ar"
                        className="flex size-10 items-center justify-center rounded border border-line bg-elevated font-arabic text-sm text-accent/70"
                      >
                        {word.arabicText.slice(0, 2)}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-arabic text-lg text-fg" dir="rtl" lang="ar">
                    {word.arabicText}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs italic text-muted">{word.latinText}</td>
                  <td className="px-4 py-3 font-medium text-fg">{word.meaning}</td>
                  <td className="px-4 py-3">
                    {word.category ? (
                      <span className="label-mono rounded border border-line px-2 py-0.5">
                        {word.category.name}
                      </span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3">
                    {word.isTrending ? (
                      <Star className="size-4 text-amber-500" fill="currentColor" stroke="none" />
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(word)}
                        aria-label={`Edit ${word.meaning}`}
                        className="flex size-8 items-center justify-center rounded-md border border-line text-muted transition hover:border-accent/60 hover:text-accent"
                      >
                        <Pencil className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(word)}
                        aria-label={`Hapus ${word.meaning}`}
                        className="flex size-8 items-center justify-center rounded-md border border-line text-muted transition hover:border-rose-500/50 hover:text-rose-500"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Paginasi */}
      <div className="mt-4 flex items-center justify-between">
        <p className="label-mono">
          {total} entri · hal {page}/{pageCount}
        </p>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            disabled={page <= 1}
            className="flex size-9 items-center justify-center rounded-md border border-line text-muted transition hover:border-accent/50 hover:text-accent disabled:opacity-40"
            aria-label="Halaman sebelumnya"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
            disabled={page >= pageCount}
            className="flex size-9 items-center justify-center rounded-md border border-line text-muted transition hover:border-accent/50 hover:text-accent disabled:opacity-40"
            aria-label="Halaman berikutnya"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      <p className="mt-8 text-center">
        <Link href="/" className="font-mono text-xs text-accent hover:underline">
          ← Kembali ke katalog
        </Link>
      </p>

      <WordForm
        open={formOpen}
        categories={categories}
        initial={editing}
        onClose={() => setFormOpen(false)}
        onSaved={() => void load()}
      />
    </div>
  );
}
