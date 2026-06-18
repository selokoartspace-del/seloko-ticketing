import { EventCard } from "@/components/EventCard";
import { getPublishedEvents } from "@/lib/queries";
import type { EventRow } from "@seloko/shared";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Semua Event — Seloko Artspace",
};

export default async function EventsPage() {
  let events: EventRow[] = [];
  let failed = false;
  try {
    events = await getPublishedEvents();
  } catch {
    failed = true;
  }

  return (
    <div className="mx-auto max-w-6xl px-5 pb-20 pt-28">
      <h1 className="font-display text-4xl font-bold">Semua Event</h1>
      <p className="mt-2 text-white/60">
        Temukan dan pesan tiket untuk event favoritmu.
      </p>

      {failed ? (
        <div className="mt-10 glass rounded-2xl p-10 text-center text-white/60">
          Tidak dapat memuat event. Pastikan Supabase telah dikonfigurasi.
        </div>
      ) : events.length === 0 ? (
        <div className="mt-10 glass rounded-2xl p-10 text-center text-white/60">
          Belum ada event yang dipublikasikan.
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
}
