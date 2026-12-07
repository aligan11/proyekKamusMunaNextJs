"use client";

import { useEffect, useRef, useState } from "react";
import { ImageIcon, Loader2, Music, Trash2, UploadCloud, X } from "lucide-react";

import {
  EMPTY_WORD_FORM,
  type AdminCategory,
  type AdminWord,
  type WordFormValues,
} from "@/components/admin/types";

type Props = {
  open: boolean;
  categories: AdminCategory[];
  initial: AdminWord | null;
  onClose: () => void;
  onSaved: () => void;
};

function toFormValues(word: AdminWord | null): WordFormValues {
  if (!word) {
    return { ...EMPTY_WORD_FORM };
  }
  return {
    categoryId: String(word.categoryId),
    arabicText: word.arabicText,
    latinText: word.latinText,
    meaning: word.meaning,
    description: word.description ?? "",
    exampleSentence: word.exampleSentence ?? "",
    imagePath: word.imagePath ?? "",
    audioPath: word.audioPath ?? "",
    isTrending: word.isTrending,
  };
}

// Form tambah/edit kosakata + unggah aset gambar & audio ke Cloudinary.
export function WordForm({ open, categories, initial, onClose, onSaved }: Props) {
  const [values, setValues] = useState<WordFormValues>(EMPTY_WORD_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<"image" | "audio" | null>(null);

  const imageInput = useRef<HTMLInputElement>(null);
  const audioInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setValues(toFormValues(initial));
      setErrors({});
    }
  }, [open, initial]);

  if (!open) {
    return null;
  }

  function update<K extends keyof WordFormValues>(key: K, value: WordFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function upload(kind: "image" | "audio", file: File) {
    setUploading(kind);
    setErrors((prev) => ({ ...prev, [kind === "image" ? "imagePath" : "audioPath"]: "" }));

    try {
      const body = new FormData();
      body.append("file", file);
      body.append("kind", kind);

      const response = await fetch("/api/upload", { method: "POST", body });
      const data = (await response.json()) as { url?: string; error?: string };

      if (!response.ok || !data.url) {
        setErrors((prev) => ({
          ...prev,
          [kind === "image" ? "imagePath" : "audioPath"]: data.error ?? "Unggahan gagal.",
        }));
        return;
      }
      update(kind === "image" ? "imagePath" : "audioPath", data.url);
    } catch {
      setErrors((prev) => ({
        ...prev,
        [kind === "image" ? "imagePath" : "audioPath"]: "Tidak dapat menghubungi server.",
      }));
    } finally {
      setUploading(null);
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setErrors({});

    const payload = {
      categoryId: Number(values.categoryId),
      arabicText: values.arabicText.trim(),
      latinText: values.latinText.trim(),
      meaning: values.meaning.trim(),
      description: values.description.trim(),
      exampleSentence: values.exampleSentence.trim(),
      imagePath: values.imagePath,
      audioPath: values.audioPath,
      isTrending: values.isTrending,
    };

    try {
      const response = await fetch(initial ? `/api/words/${initial.id}` : "/api/words", {
        method: initial ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as {
        error?: string;
        fields?: Record<string, string>;
      };

      if (!response.ok) {
        setErrors(data.fields ?? { form: data.error ?? "Gagal menyimpan data." });
        return;
      }

      onSaved();
      onClose();
    } catch {
      setErrors({ form: "Tidak dapat menghubungi server." });
    } finally {
      setSaving(false);
    }
  }

  const error = (key: string) =>
    errors[key] ? <p className="mt-1 font-mono text-[11px] text-rose-500">{errors[key]}</p> : null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm">
      <div className="panel my-8 w-full max-w-2xl">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <p className="label-mono">{initial ? "Edit" : "Baru"}</p>
            <h2 className="font-serif text-lg font-semibold text-fg">
              {initial ? "Ubah kosakata" : "Tambah kosakata"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex size-8 items-center justify-center rounded-md border border-line text-muted transition hover:text-fg"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={submit} className="space-y-5 px-5 py-5">
          {errors.form ? (
            <p className="rounded-md border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-500">
              {errors.form}
            </p>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-mono">Kategori</label>
              <select
                value={values.categoryId}
                onChange={(event) => update("categoryId", event.target.value)}
                className="field mt-1.5"
              >
                <option value="">Pilih kategori…</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              {error("categoryId")}
            </div>

            <div className="flex items-end">
              <label className="flex cursor-pointer items-center gap-2.5 py-2">
                <input
                  type="checkbox"
                  checked={values.isTrending}
                  onChange={(event) => update("isTrending", event.target.checked)}
                  className="size-4 accent-accent"
                />
                <span className="text-sm text-fg">Tampilkan sebagai Trending</span>
              </label>
            </div>

            <div>
              <label className="label-mono">Teks Arab</label>
              <input
                dir="rtl"
                lang="ar"
                value={values.arabicText}
                onChange={(event) => update("arabicText", event.target.value)}
                placeholder="مَاء"
                className="field mt-1.5 font-arabic text-lg"
              />
              {error("arabicText")}
            </div>

            <div>
              <label className="label-mono">Transliterasi Latin</label>
              <input
                value={values.latinText}
                onChange={(event) => update("latinText", event.target.value)}
                placeholder="māʾ"
                className="field mt-1.5"
              />
              {error("latinText")}
            </div>
          </div>

          <div>
            <label className="label-mono">Arti</label>
            <input
              value={values.meaning}
              onChange={(event) => update("meaning", event.target.value)}
              placeholder="Air"
              className="field mt-1.5"
            />
            {error("meaning")}
          </div>

          <div>
            <label className="label-mono">Deskripsi</label>
            <textarea
              value={values.description}
              onChange={(event) => update("description", event.target.value)}
              rows={3}
              className="field mt-1.5 resize-y"
            />
            {error("description")}
          </div>

          <div>
            <label className="label-mono">Contoh Kalimat (Arab)</label>
            <textarea
              dir="rtl"
              lang="ar"
              value={values.exampleSentence}
              onChange={(event) => update("exampleSentence", event.target.value)}
              rows={2}
              className="field mt-1.5 resize-y font-arabic text-lg leading-loose"
            />
            {error("exampleSentence")}
          </div>

          {/* Unggah aset */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-line p-3">
              <p className="label-mono mb-2">Gambar Ilustrasi</p>
              {values.imagePath ? (
                <div className="mb-2 flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={values.imagePath}
                    alt="Pratinjau"
                    className="size-14 rounded-md border border-line object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => update("imagePath", "")}
                    className="flex items-center gap-1 text-xs text-rose-500 hover:underline"
                  >
                    <Trash2 className="size-3.5" /> Hapus
                  </button>
                </div>
              ) : null}
              <input
                ref={imageInput}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void upload("image", file);
                  event.target.value = "";
                }}
              />
              <button
                type="button"
                onClick={() => imageInput.current?.click()}
                disabled={uploading === "image"}
                className="btn-outline w-full"
              >
                {uploading === "image" ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <ImageIcon className="size-4" />
                )}
                {values.imagePath ? "Ganti gambar" : "Unggah gambar"}
              </button>
              <p className="mt-2 font-mono text-[10px] text-muted">JPG/PNG/WEBP · maks 4 MB</p>
              {error("imagePath")}
            </div>

            <div className="rounded-lg border border-line p-3">
              <p className="label-mono mb-2">Audio Makhraj</p>
              {values.audioPath ? (
                <div className="mb-2 flex items-center justify-between gap-2">
                  <audio controls src={values.audioPath} className="h-8 w-full" />
                  <button
                    type="button"
                    onClick={() => update("audioPath", "")}
                    className="flex shrink-0 items-center gap-1 text-xs text-rose-500 hover:underline"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              ) : null}
              <input
                ref={audioInput}
                type="file"
                accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/mp4,audio/x-m4a"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void upload("audio", file);
                  event.target.value = "";
                }}
              />
              <button
                type="button"
                onClick={() => audioInput.current?.click()}
                disabled={uploading === "audio"}
                className="btn-outline w-full"
              >
                {uploading === "audio" ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Music className="size-4" />
                )}
                {values.audioPath ? "Ganti audio" : "Unggah audio"}
              </button>
              <p className="mt-2 font-mono text-[10px] text-muted">
                Kosongkan untuk memakai Text-to-Speech otomatis · maks 8 MB
              </p>
              {error("audioPath")}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-line pt-4">
            <button type="button" onClick={onClose} className="btn-outline">
              Batal
            </button>
            <button type="submit" disabled={saving} className="btn-accent">
              {saving ? <Loader2 className="size-4 animate-spin" /> : <UploadCloud className="size-4" />}
              {initial ? "Simpan perubahan" : "Simpan kosakata"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
