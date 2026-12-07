import type { Metadata } from "next";
import {
  JetBrains_Mono,
  Newsreader,
  Noto_Naskh_Arabic,
  Plus_Jakarta_Sans,
} from "next/font/google";

import { Navbar } from "@/components/navbar";
import "./globals.css";

// Tipografi: Newsreader (editorial/serif), Plus Jakarta Sans (UI), JetBrains
// Mono (fonetik/label), Noto Naskh Arabic (glyph Arab).
const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

const notoArabic = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-arabic",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Qamuna · Kamus Visual Arab-Indonesia",
    template: "%s · Qamuna",
  },
  description:
    "Qamuna adalah kamus visual bahasa Arab interaktif. Telusuri kosakata Arab berharakat lengkap dengan transliterasi, arti bahasa Indonesia, contoh kalimat, dan audio makhraj.",
  applicationName: "Qamuna",
  metadataBase: new URL(process.env.AUTH_URL ?? "http://localhost:3000"),
};

// Menerapkan tema tersimpan sebelum paint untuk mencegah kedipan (FOUC).
// Dark mode adalah default.
const themeInitScript = `
(function () {
  try {
    var stored = localStorage.getItem("theme");
    var dark = stored ? stored === "dark" : true;
    document.documentElement.classList.toggle("dark", dark);
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className={`${newsreader.variable} ${jakarta.variable} ${jetbrains.variable} ${notoArabic.variable} min-h-screen bg-bg font-sans text-fg antialiased`}
      >
        <Navbar />
        <main className="mx-auto w-full max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
          {children}
        </main>
      </body>
    </html>
  );
}
