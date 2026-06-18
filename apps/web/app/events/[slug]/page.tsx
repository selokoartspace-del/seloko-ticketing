import { notFound } from "next/navigation";
import { getEventBySlug } from "@/lib/queries";
import { Checkout } from "@/components/Checkout";
import { formatEventDate } from "@seloko/shared";

export const dynamic = "force-dynamic";

export default async function EventDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  let event = null;
  try {
    event = await getEventBySlug(params.slug);
  } catch {
    event = null;
  }
  if (!event) notFound();

  const activeTypes = (event.ticket_types ?? [])
    .filter((t) => t.is_active)
    .sort((a, b) => a.price - b.price);

  return (
    <div className="pt-20">
      <div className="relative h-[42vh] min-h-[320px] w-full overflow-hidden">
        {event.banner_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={event.banner_url}
            alt={event.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-seloko-purple to-seloko-pink" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
      </div>

      <div className="mx-auto -mt-24 grid max-w-6xl gap-10 px-5 pb-20 lg:grid-cols-[1.6fr_1fr]">
        <div className="relative">
          {event.category ? (
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs">
              {event.category}
            </span>
          ) : null}
          <h1 className="mt-3 font-display text-4xl font-bold">
            {event.title}
          </h1>
          <div className="mt-4 space-y-1 text-white/70">
            <p>🗓️ {formatEventDate(event.starts_at)}</p>
            <p>
              📍 {event.venue}
              {event.address ? `, ${event.address}` : ""}
              {event.city ? `, ${event.city}` : ""}
            </p>
            {event.organizer ? <p>🎫 Oleh {event.organizer}</p> : null}
          </div>
          {event.description ? (
            <div className="mt-8">
              <h2 className="font-display text-xl font-semibold">
                Tentang Event
              </h2>
              <p className="mt-3 whitespace-pre-line leading-relaxed text-white/75">
                {event.description}
              </p>
            </div>
          ) : null}
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <Checkout
            eventId={event.id}
            eventTitle={event.title}
            ticketTypes={activeTypes}
          />
        </div>
      </div>
    </div>
  );
}
