import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerSupabase } from "@/lib/supabase";
import { EventForm } from "@/components/EventForm";
import { TicketTypeForm } from "@/components/TicketTypeForm";
import { deleteEvent } from "@/app/(dashboard)/events/actions";
import type { EventRow, TicketTypeRow } from "@seloko/shared";

export const dynamic = "force-dynamic";

export default async function EditEventPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = getServerSupabase();
  const { data: event } = await supabase
    .from("events")
    .select("*")
    .eq("id", params.id)
    .maybeSingle();
  if (!event) notFound();

  const { data: types } = await supabase
    .from("ticket_types")
    .select("*")
    .eq("event_id", params.id)
    .order("price", { ascending: true });

  const ticketTypes = (types ?? []) as TicketTypeRow[];

  return (
    <div>
      <Link href="/events" className="text-sm text-slate-500 hover:underline">
        ← Kembali
      </Link>
      <div className="mt-2 flex items-center justify-between">
        <h1 className="text-2xl font-bold">{(event as EventRow).title}</h1>
        <form action={deleteEvent.bind(null, params.id)}>
          <button className="btn btn-danger">Hapus Event</button>
        </form>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="mb-3 text-lg font-semibold">Detail Event</h2>
          <EventForm event={event as EventRow} />
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold">Tipe Tiket</h2>
          <div className="space-y-4">
            {ticketTypes.map((t) => (
              <TicketTypeForm key={t.id} eventId={params.id} ticketType={t} />
            ))}
            <div>
              <p className="mb-2 text-sm font-medium text-slate-600">
                Tambah tipe tiket baru
              </p>
              <TicketTypeForm eventId={params.id} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
