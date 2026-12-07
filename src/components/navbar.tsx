import Link from "next/link";

import { auth } from "@/auth";
import { AuthControls } from "@/components/auth-controls";
import { ThemeToggle } from "@/components/theme-toggle";

// Header bersih dengan brand, navigasi, toggle tema, dan status login.
export async function Navbar() {
  const session = await auth();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-md bg-accent font-arabic text-xl font-bold leading-none text-accent-fg">
            ق
          </span>
          <span className="font-serif text-lg font-semibold tracking-tight text-fg">
            Qamuna
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <Link
            href="/"
            className="rounded-md px-3 py-2 text-sm font-medium text-muted transition hover:bg-elevated hover:text-fg"
          >
            Katalog
          </Link>
          {session?.user?.isAdmin ? (
            <Link
              href="/admin"
              className="rounded-md px-3 py-2 text-sm font-medium text-muted transition hover:bg-elevated hover:text-fg"
            >
              Panel Admin
            </Link>
          ) : null}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <AuthControls user={session?.user ?? null} />
        </div>
      </div>
    </header>
  );
}
