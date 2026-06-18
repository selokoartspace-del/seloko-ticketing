import { saveTicketType, deleteTicketType } from "@/app/(dashboard)/events/actions";
import { formatIDR } from "@seloko/shared";
import type { TicketTypeRow } from "@seloko/shared";

export function TicketTypeForm({
  eventId,
  ticketType,
}: {
  eventId: string;
  ticketType?: TicketTypeRow;
}) {
  const save = saveTicketType.bind(null, eventId, ticketType?.id ?? null);
  return (
    <form action={save} className="rounded-lg border border-slate-200 p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label">Nama</label>
          <input
            name="name"
            required
            defaultValue={ticketType?.name}
            className="input"
            placeholder="Regular / VIP"
          />
        </div>
        <div>
          <label className="label">Harga (IDR)</label>
          <input
            name="price"
            type="number"
            min={0}
            defaultValue={ticketType?.price ?? 0}
            className="input"
          />
        </div>
        <div>
          <label className="label">Kuota</label>
          <input
            name="quota"
            type="number"
            min={0}
            defaultValue={ticketType?.quota ?? 0}
            className="input"
          />
        </div>
        <div>
          <label className="label">Maks / pesanan</label>
          <input
            name="max_per_order"
            type="number"
            min={1}
            defaultValue={ticketType?.max_per_order ?? 10}
            className="input"
          />
        </div>
      </div>
      <div className="mt-3">
        <label className="label">Deskripsi</label>
        <input
          name="description"
          defaultValue={ticketType?.description ?? ""}
          className="input"
        />
      </div>
      <label className="mt-3 flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="is_active"
          defaultChecked={ticketType?.is_active ?? true}
        />
        Aktif (bisa dibeli)
      </label>
      <div className="mt-4 flex items-center justify-between">
        {ticketType ? (
          <span className="text-xs text-slate-500">
            Terjual {ticketType.sold} · {formatIDR(ticketType.price)}
          </span>
        ) : (
          <span />
        )}
        <div className="flex gap-2">
          {ticketType ? (
            <button
              formAction={deleteTicketType.bind(null, eventId, ticketType.id)}
              className="btn btn-danger"
            >
              Hapus
            </button>
          ) : null}
          <button type="submit" className="btn btn-primary">
            {ticketType ? "Perbarui" : "Tambah Tipe Tiket"}
          </button>
        </div>
      </div>
    </form>
  );
}
