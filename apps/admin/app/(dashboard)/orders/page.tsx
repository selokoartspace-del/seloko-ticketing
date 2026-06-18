import { getServerSupabase } from "@/lib/supabase";
import { formatIDR, formatDateShort } from "@seloko/shared";

export const dynamic = "force-dynamic";

const STATUS_STYLE: Record<string, string> = {
  paid: "bg-emerald-100 text-emerald-700",
  pending: "bg-amber-100 text-amber-700",
  expired: "bg-slate-100 text-slate-500",
  cancelled: "bg-red-100 text-red-600",
  failed: "bg-red-100 text-red-600",
};

interface OrderWithEvent {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  total: number;
  status: string;
  created_at: string;
  events: { title: string } | null;
}

export default async function OrdersPage() {
  const supabase = getServerSupabase();
  const { data } = await supabase
    .from("orders")
    .select("id, order_number, customer_name, customer_email, total, status, created_at, events(title)")
    .order("created_at", { ascending: false })
    .limit(200);
  const orders = (data ?? []) as unknown as OrderWithEvent[];

  return (
    <div>
      <h1 className="text-2xl font-bold">Pesanan</h1>
      <p className="mt-1 text-slate-500">Daftar transaksi terbaru.</p>

      <div className="card mt-6 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">No. Pesanan</th>
              <th className="px-4 py-3 font-medium">Event</th>
              <th className="px-4 py-3 font-medium">Pelanggan</th>
              <th className="px-4 py-3 font-medium">Total</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Tanggal</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                  Belum ada pesanan.
                </td>
              </tr>
            ) : (
              orders.map((o) => (
                <tr key={o.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-mono text-xs">
                    {o.order_number}
                  </td>
                  <td className="px-4 py-3">{o.events?.title ?? "-"}</td>
                  <td className="px-4 py-3">
                    <div>{o.customer_name}</div>
                    <div className="text-xs text-slate-400">
                      {o.customer_email}
                    </div>
                  </td>
                  <td className="px-4 py-3">{formatIDR(o.total)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        STATUS_STYLE[o.status] ?? ""
                      }`}
                    >
                      {o.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {formatDateShort(o.created_at)}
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
