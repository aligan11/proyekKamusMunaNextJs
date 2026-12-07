"use client";

import Link from "next/link";
import { signIn, signOut } from "next-auth/react";
import { LogOut, ShieldCheck } from "lucide-react";

export type SessionUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  isAdmin?: boolean;
};

// Kontrol autentikasi di header: tombol Google login untuk tamu, atau identitas
// akun + aksi keluar untuk pengguna yang sudah masuk.
export function AuthControls({ user }: { user: SessionUser | null }) {
  if (!user) {
    return (
      <button
        type="button"
        onClick={() => signIn("google", { redirectTo: "/" })}
        className="btn-outline"
      >
        <GoogleMark className="size-4" />
        Login with Google
      </button>
    );
  }

  const initial = (user.name ?? user.email ?? "?").trim().charAt(0).toUpperCase();

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-2.5 rounded-md border border-line bg-surface py-1 pl-1 pr-3">
        {user.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.image}
            alt={user.name ?? "Avatar"}
            className="size-7 rounded-full object-cover"
            referrerPolicy="no-referrer"
          />
        ) : (
          <span className="flex size-7 items-center justify-center rounded-full bg-accent font-mono text-xs font-bold text-accent-fg">
            {initial}
          </span>
        )}
        <span className="hidden max-w-24 truncate text-sm font-medium text-fg sm:block">
          {user.name ?? user.email}
        </span>
        {user.isAdmin ? (
          <span className="label-mono rounded bg-accent/12 px-1.5 py-0.5 text-accent">
            Admin
          </span>
        ) : null}
      </div>

      {user.isAdmin ? (
        <Link
          href="/admin"
          className="hidden items-center gap-1.5 rounded-md border border-line px-3 py-2 text-sm font-medium text-muted transition hover:border-accent/60 hover:text-accent sm:inline-flex"
        >
          <ShieldCheck className="size-4" />
          Panel
        </Link>
      ) : null}

      <button
        type="button"
        onClick={() => signOut({ redirectTo: "/" })}
        aria-label="Keluar"
        title="Keluar"
        className="flex size-9 items-center justify-center rounded-md border border-line text-muted transition hover:border-rose-500/50 hover:text-rose-500"
      >
        <LogOut className="size-[18px]" />
      </button>
    </div>
  );
}

function GoogleMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.86c2.26-2.08 3.56-5.15 3.56-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29a7.2 7.2 0 0 1 0-4.58V6.62H1.29a12 12 0 0 0 0 10.76l3.98-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.7 0 3.99 2.47 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75Z"
      />
    </svg>
  );
}
