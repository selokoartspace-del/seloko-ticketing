import { saveEvent } from "@/app/(dashboard)/events/actions";
import type { EventRow } from "@seloko/shared";

function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toISOString().slice(0, 16);
}

export function EventForm({ event }: { event?: EventRow }) {
  const action = saveEvent.bind(null, event?.id ?? null);
  return (
    <form action={action} className="card max-w-2xl space-y-4 p-6">
      <div>
        <label className="label">Judul Event *</label>
        <input
          name="title"
          required
          defaultValue={event?.title}
          className="input"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Slug (opsional)</label>
          <input name="slug" defaultValue={event?.slug} className="input" />
        </div>
        <div>
          <label className="label">Kategori</label>
          <input
            name="category"
            defaultValue={event?.category ?? ""}
            className="input"
            placeholder="Music / Exhibition / Theatre"
          />
        </div>
      </div>
      <div>
        <label className="label">Deskripsi</label>
        <textarea
          name="description"
          rows={4}
          defaultValue={event?.description ?? ""}
          className="input"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Waktu Mulai * (UTC)</label>
          <input
            type="datetime-local"
            name="starts_at"
            required
            defaultValue={toLocalInput(event?.starts_at ?? null)}
            className="input"
          />
        </div>
        <div>
          <label className="label">Waktu Selesai (UTC)</label>
          <input
            type="datetime-local"
            name="ends_at"
            defaultValue={toLocalInput(event?.ends_at ?? null)}
            className="input"
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label">Venue</label>
          <input name="venue" defaultValue={event?.venue ?? ""} className="input" />
        </div>
        <div>
          <label className="label">Kota</label>
          <input name="city" defaultValue={event?.city ?? ""} className="input" />
        </div>
        <div>
          <label className="label">Organizer</label>
          <input
            name="organizer"
            defaultValue={event?.organizer ?? ""}
            className="input"
          />
        </div>
      </div>
      <div>
        <label className="label">Alamat</label>
        <input
          name="address"
          defaultValue={event?.address ?? ""}
          className="input"
        />
      </div>
      <div>
        <label className="label">Banner URL</label>
        <input
          name="banner_url"
          defaultValue={event?.banner_url ?? ""}
          className="input"
          placeholder="https://…"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Status</label>
          <select
            name="status"
            defaultValue={event?.status ?? "draft"}
            className="input"
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="ended">Ended</option>
          </select>
        </div>
        <label className="flex items-center gap-2 self-end pb-2 text-sm">
          <input
            type="checkbox"
            name="is_featured"
            defaultChecked={event?.is_featured ?? false}
          />
          Tampilkan sebagai event unggulan
        </label>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="submit" className="btn btn-primary">
          Simpan
        </button>
      </div>
    </form>
  );
}
