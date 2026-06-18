import { getServerSupabase } from "@/lib/supabase";
import { formatIDR } from "@seloko/shared";

export const dynamic = "force-dynamic";

async function getStats() {
  const supabase = getServerSupabase();

  const [events, paidOrders, tickets, usedTickets] = await Promise.all([
    supabase.from("events").select("id", { count: "exact", head: true }),
    supabase
      .from("orders")
      .select("total", { count: "exact" })
      .eq("status", "paid"),
    supabase.from("tickets").select("id", { count: "exact", head: true }),
    supabase
      .from("tickets")
      .select("id", { count: "exact", head: true })
      .eq("status", "used"),
  ]);

  const revenue = (paidOrders.data ?? []).reduce(
    (sum, o) => sum + (o.total ?? 0),
    0,
  );

  return {
    events: events.count ?? 0,
    paidOrders: paidOrders.count ?? 0,
    revenue,
    tickets: tickets.count ?? 0,
    checkedIn: usedTickets.count ?? 0,
  };
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-5">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold">{value}</p>
    </div>
  );
}

export default async function DashboardPage() {
  const stats = await getStats();
  return (
    <div>
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="mt-1 text-slate-500">Ringkasan performa Seloko Artspace.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Total Event" value={String(stats.events)} />
        <Stat label="Pesanan Terbayar" value={String(stats.paidOrders)} />
        <Stat label="Pendapatan" value={formatIDR(stats.revenue)} />
        <Stat
          label="Tiket (Check-in)"
          value={`${stats.checkedIn} / ${stats.tickets}`}
        />
      </div>
    </div>
  );
}
