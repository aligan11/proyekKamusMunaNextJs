"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

// Toggle dark (default) ↔ light. Preferensi disimpan di localStorage dan
// dibaca kembali oleh skrip init di layout untuk mencegah kedipan tema.
export function ThemeToggle() {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      /* localStorage tidak tersedia — abaikan */
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
      title={isDark ? "Mode terang" : "Mode gelap"}
      className="flex size-9 items-center justify-center rounded-md border border-line text-muted transition hover:border-accent/60 hover:text-accent"
    >
      {isDark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
    </button>
  );
}
