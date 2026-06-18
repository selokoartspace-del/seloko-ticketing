import Link from "next/link";
import { getServerSupabase } from "@/lib/supabase";
import { formatDateShort } from "@seloko/shared";
import type { EventRow } from "@seloko/shared";

export const dynamic = "force-dynamic";

const STATUS_STYLE: Record<string, string> = {
  published: "bg-emerald-100 text-emerald-700",
  draft: "bg-slate-100 text-slate-600",
  ended: "bg-amber-100 text-amber-700",
};

export default async function EventsListPage() {
  const supabase = getServerSupabase();
  const { data } = await supabase
    .from("events")
    .select("*")
    .order("starts_at", { ascending: false });
  const events = (data ?? []) as EventRow[];

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Event</h1>
          <p className="mt-1 text-slate-500">Kelola semua event Anda.</p>
        </div>
        <Link href="/events/new" className="btn btn-primary">
          + Buat Event
        </Link>
      </div>

      <div className="card mt-6 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Judul</th>
              <th className="px-4 py-3 font-medium">Tanggal</th>
              <th className="px-4 py-3 font-medium">Kota</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {events.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-slate-400">
                  Belum ada event. Klik “Buat Event”.
                </td>
              </tr>
            ) : (
              events.map((e) => (
                <tr key={e.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium">{e.title}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {formatDateShort(e.starts_at)}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{e.city ?? "-"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        STATUS_STYLE[e.status] ?? ""
                      }`}
                    >
                      {e.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/events/${e.id}`}
                      className="text-seloko-purple hover:underline"
                    >
                      Kelola
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
