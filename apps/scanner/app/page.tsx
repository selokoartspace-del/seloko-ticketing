import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase";
import { TopBar } from "@/components/TopBar";
import { formatDateShort } from "@seloko/shared";
import type { EventRow } from "@seloko/shared";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const profile = await requireStaff();
  const supabase = getServerSupabase();
  const { data } = await supabase
    .from("events")
    .select("*")
    .neq("status", "draft")
    .order("starts_at", { ascending: true });
  const events = (data ?? []) as EventRow[];

  return (
    <div className="min-h-screen">
      <TopBar title={`Halo, ${profile.full_name ?? profile.email}`} />
      <div className="mx-auto max-w-md px-4 py-6">
        <h1 className="text-lg font-bold">Pilih Event untuk Scan</h1>
        <p className="mt-1 text-sm text-white/50">
          Unduh tiket saat online agar bisa scan walau sinyal hilang.
        </p>
        <div className="mt-5 space-y-3">
          {events.length === 0 ? (
            <div className="card p-6 text-center text-white/50">
              Belum ada event tersedia.
            </div>
          ) : (
            events.map((e) => (
              <Link
                key={e.id}
                href={`/scan/${e.id}?title=${encodeURIComponent(e.title)}`}
                className="card flex items-center justify-between p-4 active:bg-white/10"
              >
                <div>
                  <p className="font-semibold">{e.title}</p>
                  <p className="text-xs text-white/50">
                    {formatDateShort(e.starts_at)} · {e.city ?? "-"}
                  </p>
                </div>
                <span className="text-white/40">›</span>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
