import { NextResponse } from "next/server";
import type { UploadApiResponse } from "cloudinary";

import { requireAdmin } from "@/lib/api-guard";
import { CLOUDINARY_FOLDERS, cloudinary, type UploadKind } from "@/lib/cloudinary";

// Batas ukuran & tipe berkas — diselaraskan dengan aturan FileUpload Filament
// (gambar 4 MB, audio 8 MB).
const RULES: Record<
  UploadKind,
  { maxBytes: number; types: string[]; label: string }
> = {
  image: {
    maxBytes: 4 * 1024 * 1024,
    types: ["image/jpeg", "image/png", "image/webp"],
    label: "Gambar (JPG/PNG/WEBP, maks 4 MB)",
  },
  slide: {
    maxBytes: 4 * 1024 * 1024,
    types: ["image/jpeg", "image/png", "image/webp"],
    label: "Banner (JPG/PNG/WEBP, maks 4 MB)",
  },
  audio: {
    maxBytes: 8 * 1024 * 1024,
    types: ["audio/mpeg", "audio/mp3", "audio/wav", "audio/x-wav", "audio/ogg", "audio/mp4", "audio/x-m4a"],
    label: "Audio (MP3/WAV/OGG, maks 8 MB)",
  },
};

function isUploadKind(value: string): value is UploadKind {
  return value === "image" || value === "audio" || value === "slide";
}

// POST /api/upload — unggah gambar/audio ke Cloudinary (khusus admin).
export async function POST(request: Request) {
  const guard = await requireAdmin("Akses ditolak. Hanya admin yang dapat mengunggah berkas.");
  if (!guard.ok) {
    return guard.response;
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");
  const kindValue = String(formData?.get("kind") ?? "image");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Berkas tidak ditemukan." }, { status: 400 });
  }
  if (!isUploadKind(kindValue)) {
    return NextResponse.json({ error: "Jenis unggahan tidak dikenal." }, { status: 400 });
  }

  const rule = RULES[kindValue];
  if (!rule.types.includes(file.type)) {
    return NextResponse.json(
      { error: `Tipe berkas tidak didukung. ${rule.label}.` },
      { status: 400 },
    );
  }
  if (file.size > rule.maxBytes) {
    return NextResponse.json({ error: `Ukuran berkas melebihi batas. ${rule.label}.` }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    const result = await new Promise<UploadApiResponse>((resolve, reject) => {
      const upload = cloudinary.uploader.upload_stream(
        {
          folder: CLOUDINARY_FOLDERS[kindValue],
          // Cloudinary menyimpan audio sebagai resource_type "video".
          resource_type: kindValue === "audio" ? "video" : "image",
        },
        (error, uploaded) => {
          if (error || !uploaded) {
            reject(error ?? new Error("Unggahan gagal."));
            return;
          }
          resolve(uploaded);
        },
      );
      upload.end(buffer);
    });

    return NextResponse.json({
      url: result.secure_url,
      publicId: result.public_id,
      kind: kindValue,
    });
  } catch (error) {
    console.error("Cloudinary upload gagal:", error);
    return NextResponse.json(
      { error: "Gagal mengunggah berkas ke Cloudinary." },
      { status: 502 },
    );
  }
}
