import Link from "next/link";
import { HeroCanvas } from "@/components/HeroCanvas";
import { EventCard } from "@/components/EventCard";
import { getFeaturedEvents } from "@/lib/queries";
import type { EventRow } from "@seloko/shared";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let featured: EventRow[] = [];
  try {
    featured = await getFeaturedEvents();
  } catch {
    featured = [];
  }

  return (
    <>
      <section className="relative flex min-h-screen items-center overflow-hidden">
        <HeroCanvas />
        <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-ink/40 to-ink" />
        <div className="mx-auto w-full max-w-6xl px-5">
          <div className="max-w-2xl">
            <span className="glass inline-block rounded-full px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-white/70">
              Event Ticketing Platform
            </span>
            <h1 className="mt-6 font-display text-5xl font-bold leading-tight sm:text-7xl">
              <span className="gradient-text">Seloko Artspace</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/70">
              Pesan tiket untuk semua jenis event — musik, pameran, teater, dan
              lebih banyak lagi. Cepat, aman, tanpa ribet.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/events"
                className="btn-primary rounded-full px-7 py-3.5 font-semibold text-white"
              >
                Jelajahi Event
              </Link>
              <Link
                href="/events"
                className="glass rounded-full px-7 py-3.5 font-semibold text-white hover:border-white/30"
              >
                Cara Pesan
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <h2 className="font-display text-3xl font-bold">Event Unggulan</h2>
            <p className="mt-2 text-white/60">
              Jangan lewatkan event pilihan yang sedang berlangsung.
            </p>
          </div>
          <Link
            href="/events"
            className="hidden text-sm text-seloko-gold hover:underline sm:block"
          >
            Lihat semua →
          </Link>
        </div>

        {featured.length === 0 ? (
          <div className="glass rounded-2xl p-10 text-center text-white/60">
            Belum ada event unggulan. Konfigurasikan Supabase lalu tambahkan
            event melalui dashboard admin.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
