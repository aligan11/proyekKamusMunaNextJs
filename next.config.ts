import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Aset media disajikan dari Cloudinary, sehingga perlu didaftarkan untuk
  // komponen next/image (preview gambar kamus di panel admin & halaman detail).
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
  },
};

export default nextConfig;
