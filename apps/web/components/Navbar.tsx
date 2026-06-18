import Link from "next/link";

export function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-seloko-purple to-seloko-pink font-display text-lg font-bold">
            S
          </span>
          <span className="font-display text-lg font-semibold tracking-wide">
            Seloko Artspace
          </span>
        </Link>
        <nav className="flex items-center gap-6 text-sm text-white/80">
          <Link href="/events" className="hover:text-white">
            Semua Event
          </Link>
          <Link
            href="/events"
            className="btn-primary rounded-full px-4 py-2 font-medium text-white"
          >
            Beli Tiket
          </Link>
        </nav>
      </div>
    </header>
  );
}
