import Link from "next/link";
import type { EventRow } from "@seloko/shared";
import { formatDateShort } from "@seloko/shared";

export function EventCard({ event }: { event: EventRow }) {
  return (
    <Link
      href={`/events/${event.slug}`}
      className="group glass overflow-hidden rounded-2xl transition hover:border-white/25"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        {event.banner_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={event.banner_url}
            alt={event.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-seloko-purple to-seloko-pink" />
        )}
        {event.category ? (
          <span className="absolute left-3 top-3 rounded-full bg-black/50 px-3 py-1 text-xs font-medium backdrop-blur">
            {event.category}
          </span>
        ) : null}
      </div>
      <div className="p-5">
        <p className="text-xs text-seloko-gold">
          {formatDateShort(event.starts_at)}
        </p>
        <h3 className="mt-1 font-display text-lg font-semibold leading-snug">
          {event.title}
        </h3>
        <p className="mt-1 text-sm text-white/60">
          {event.venue}
          {event.city ? `, ${event.city}` : ""}
        </p>
      </div>
    </Link>
  );
}
