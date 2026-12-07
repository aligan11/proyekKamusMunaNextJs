import { v2 as cloudinary } from "cloudinary";

// Konfigurasi Cloudinary dari environment variable. API secret hanya dipakai
// di sisi server (API Route /api/upload) sehingga unggahan selalu tertandatangan.
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export { cloudinary };

/** Folder tujuan di Cloudinary, dipisah per jenis aset. */
export const CLOUDINARY_FOLDERS = {
  image: "qamuna/vocabularies/images",
  audio: "qamuna/vocabularies/audio",
  slide: "qamuna/promo-banners",
} as const;

export type UploadKind = keyof typeof CLOUDINARY_FOLDERS;
