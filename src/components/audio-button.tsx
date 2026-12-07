"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Volume2 } from "lucide-react";

type Props = {
  src: string | null;
  variant?: "icon" | "full";
  label?: string;
};

// Pemutar audio makhraj. Bila `src` null (tidak ada berkas & teks Arab kosong),
// tombol dinonaktifkan. Fallback ke Google TTS sudah disiapkan di server.
export function AudioButton({ src, variant = "icon", label = "Dengarkan makhraj" }: Props) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!src) {
      return;
    }
    const audio = new Audio(src);
    audioRef.current = audio;

    const handlePlay = () => setPlaying(true);
    const handleStop = () => setPlaying(false);

    audio.addEventListener("play", handlePlay);
    audio.addEventListener("ended", handleStop);
    audio.addEventListener("pause", handleStop);

    return () => {
      audio.pause();
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("ended", handleStop);
      audio.removeEventListener("pause", handleStop);
      audioRef.current = null;
    };
  }, [src]);

  function toggle() {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }
    if (playing) {
      audio.pause();
      audio.currentTime = 0;
      return;
    }
    audio.currentTime = 0;
    void audio.play();
  }

  if (variant === "full") {
    return (
      <button type="button" onClick={toggle} disabled={!src} className="btn-accent">
        {playing ? <Pause className="size-5" /> : <Volume2 className="size-5" />}
        <span>{playing ? "Berhenti" : label}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={!src}
      aria-label={label}
      title={label}
      className={`flex size-8 shrink-0 items-center justify-center rounded-md border transition disabled:cursor-not-allowed disabled:opacity-40 ${
        playing
          ? "border-accent bg-accent/15 text-accent"
          : "border-line text-muted hover:border-accent/60 hover:text-accent"
      }`}
    >
      {playing ? <Pause className="size-4" /> : <Volume2 className="size-4" />}
    </button>
  );
}
