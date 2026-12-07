/**
 * Utilitas aset media.
 *
 * Di Laravel, `image_path`/`audio_path` bisa berupa path relatif pada disk
 * `public` (diakses lewat symlink `storage`) atau URL absolut. Di Vercel tidak
 * ada filesystem persisten, sehingga semua aset baru disimpan sebagai URL
 * absolut Cloudinary. URL absolut dikembalikan apa adanya; path relatif lama
 * dianggap tidak tersedia.
 */

export function resolveAssetUrl(path?: string | null): string | null {
  if (!path) {
    return null;
  }
  return /^https?:\/\//i.test(path) ? path : null;
}

/**
 * URL audio untuk diputar. Bila belum ada berkas audio makhraj, fallback ke
 * Google Text-to-Speech berbahasa Arab — sama seperti accessor `audio_url`
 * pada model Vocabulary Laravel sehingga tombol speaker selalu dapat dibunyikan.
 */
export function getAudioUrl(word: {
  audioPath?: string | null;
  arabicText: string;
}): string | null {
  const resolved = resolveAssetUrl(word.audioPath);
  if (resolved) {
    return resolved;
  }
  if (!word.arabicText) {
    return null;
  }
  return `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ar&q=${encodeURIComponent(
    word.arabicText,
  )}`;
}
