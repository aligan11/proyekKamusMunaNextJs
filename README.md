# Qamuna — Kamus Visual Arab-Indonesia (Versi Vercel)

Rekonstruksi aplikasi **proyekKamusMunaLaravel** (Laravel + Filament) dengan stack
yang dapat di-deploy penuh ke **Vercel**:

| Lapisan | Teknologi |
| --- | --- |
| Framework | Next.js (App Router) + TypeScript |
| Styling | Tailwind CSS (tema Swiss Typographic Lexicon, dark mode default) |
| Database | MySQL (TiDB Cloud / Aiven) via **Prisma ORM** |
| Autentikasi | **Auth.js (NextAuth v5)** — Google Provider + PrismaAdapter |
| Aset media | **Cloudinary** (unggah lewat `/api/upload`, signed server-side) |

Fitur publik (katalog, pencarian live, filter kategori, detail kata, audio
makhraj) dan panel admin (`/admin`, pengganti Filament) mengikuti alur data
aplikasi Laravel aslinya.

---

## 1. Prasyarat

- Node.js 18.18+ (disarankan 20+)
- Database MySQL (lokal, TiDB Cloud, atau Aiven for MySQL)
- Akun Google Cloud (OAuth Client ID)
- Akun Cloudinary (cloud name, API key, API secret)

## 2. Instalasi

```bash
cd proyekKamusVercel
npm install
cp .env.example .env      # Windows: copy .env.example .env
```

Isi `.env` (lihat penjelasan tiap variabel di `.env.example`):

```dotenv
DATABASE_URL="mysql://user:pass@host:3306/qomuna_db"
AUTH_SECRET="hasil dari: npx auth secret"
AUTH_URL="http://localhost:3000"
AUTH_GOOGLE_ID="..."
AUTH_GOOGLE_SECRET="..."
ADMIN_EMAILS="admin@example.com,admin2@example.com"
CLOUDINARY_CLOUD_NAME="..."
CLOUDINARY_API_KEY="..."
CLOUDINARY_API_SECRET="..."
```

Buat secret Auth.js:

```bash
npx auth secret
```

## 3. Migrasi & Seeder Database

```bash
npx prisma generate        # buat Prisma Client
npx prisma db push         # sinkronkan schema ke MySQL (tanpa file migrasi)
npm run db:seed            # isi 11 kategori, 66 kosakata, 2 slide promo
```

Alternatif berversi (disarankan untuk produksi):

```bash
npx prisma migrate dev --name init
```

## 4. Jalankan Lokal

```bash
npm run dev
```

- Katalog publik: http://localhost:3000
- Panel admin (perlu login Google dg email di `ADMIN_EMAILS`): http://localhost:3000/admin

## 5. Google OAuth

Di [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials),
buat **OAuth 2.0 Client ID (Web application)** dan daftarkan Authorized redirect URI:

- Lokal: `http://localhost:3000/api/auth/callback/google`
- Produksi: `https://<domain-vercel-anda>/api/auth/callback/google`

## 6. Struktur Penting

```
prisma/
  schema.prisma          # model kamus + model Auth.js (MySQL)
  seed.ts                # port KamusSeeder & PromoSlideSeeder
src/
  auth.ts                # konfigurasi Auth.js v5 (Google + PrismaAdapter)
  lib/
    prisma.ts            # instance PrismaClient (singleton)
    cloudinary.ts        # konfigurasi + folder Cloudinary
    admin.ts             # helper email admin (ADMIN_EMAILS)
    media.ts             # resolusi URL aset + fallback audio TTS
    validation.ts        # skema Zod (form & API)
    queries.ts           # query Prisma (katalog, detail, related)
  app/
    page.tsx             # katalog (search live, filter kategori, promo, grid)
    kosakata/[id]/page.tsx
    admin/               # layout guard admin + halaman manajemen
    api/
      auth/[...nextauth]/route.ts
      words/route.ts
      words/[id]/route.ts
      upload/route.ts
  components/            # navbar, search, kartu, carousel, form admin, dll.
```

## 7. Hak Akses

- **Publik**: membaca/mencari kosakata (`GET`).
- **Admin** (email pada `ADMIN_EMAILS`): akses `/admin`, serta `POST`, `PUT`,
  `PATCH`, `DELETE` pada `/api/words` dan unggah ke `/api/upload`.
- Proteksi dilakukan di server (layout `/admin` + tiap route handler).

## 8. Deploy ke Vercel

### A. Push ke Git

```bash
git init
git add .
git commit -m "feat: Qamuna versi Next.js"
git remote add origin <repo-url>
git push -u origin main
```

### B. Import di Vercel

1. Buka https://vercel.com/new → import repository.
2. Framework preset: **Next.js** (build & output otomatis).
3. Tambahkan **Environment Variables** (Production + Preview + Development):

   | Name | Nilai |
   | --- | --- |
   | `DATABASE_URL` | DSN MySQL cloud (aktifkan SSL bila perlu, mis. `?sslaccept=strict`) |
   | `AUTH_SECRET` | hasil `npx auth secret` |
   | `AUTH_URL` | `https://<domain-vercel-anda>` |
   | `AUTH_GOOGLE_ID` | Google OAuth Client ID |
   | `AUTH_GOOGLE_SECRET` | Google OAuth Client Secret |
   | `ADMIN_EMAILS` | email admin, dipisah koma |
   | `CLOUDINARY_CLOUD_NAME` | dari dashboard Cloudinary |
   | `CLOUDINARY_API_KEY` | dari dashboard Cloudinary |
   | `CLOUDINARY_API_SECRET` | dari dashboard Cloudinary |

4. Deploy. Build command bawaan sudah menjalankan `prisma generate` lalu `next build`.

### C. Migrasi & seed database produksi (dari mesin lokal)

```bash
# arahkan DATABASE_URL ke database produksi pada .env terlebih dahulu
npx prisma migrate deploy     # atau: npx prisma db push
npm run db:seed
```

### D. Daftarkan redirect URI produksi

Tambahkan `https://<domain-vercel-anda>/api/auth/callback/google` ke Authorized
redirect URIs pada Google OAuth Client.

---

## 9. Perbedaan dengan Versi Laravel

| Aspek | Laravel/Filament | Versi ini |
| --- | --- | --- |
| Penyimpanan aset | Disk `storage/` lokal | Cloudinary (`/api/upload`) |
| Auth admin | Session + kolom `is_admin` | Auth.js Google + `ADMIN_EMAILS` |
| ORM | Eloquent | Prisma (MySQL) |
| Panel admin | Filament `/admin` | Halaman React kustom `/admin` |
| Pencarian | `scopeSearch` (LIKE) | Prisma `contains` (collation MySQL) |
| Audio kosong | Fallback Google TTS | Dipertahankan (lihat `lib/media.ts`) |
