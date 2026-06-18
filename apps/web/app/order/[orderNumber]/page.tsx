import Link from "next/link";
import { getAdminSupabase } from "@/lib/supabase";
import { formatIDR } from "@seloko/shared";

export const dynamic = "force-dynamic";

const STATUS_LABELS: Record<string, { label: string; tone: string }> = {
  paid: { label: "Pembayaran Berhasil", tone: "text-emerald-400" },
  pending: { label: "Menunggu Pembayaran", tone: "text-amber-400" },
  expired: { label: "Pembayaran Kedaluwarsa", tone: "text-red-400" },
  cancelled: { label: "Dibatalkan", tone: "text-red-400" },
  failed: { label: "Pembayaran Gagal", tone: "text-red-400" },
};

export default async function OrderStatusPage({
  params,
}: {
  params: { orderNumber: string };
}) {
  const supabase = getAdminSupabase();
  const { data: order } = await supabase
    .from("orders")
    .select("*")
    .eq("order_number", params.orderNumber)
    .maybeSingle();

  return (
    <div className="mx-auto max-w-xl px-5 pb-20 pt-28">
      <div className="glass rounded-2xl p-8 text-center">
        {!order ? (
          <>
            <h1 className="font-display text-2xl font-bold">
              Pesanan tidak ditemukan
            </h1>
            <p className="mt-2 text-white/60">
              Periksa kembali nomor pesanan Anda.
            </p>
          </>
        ) : (
          <>
            <p className="text-sm text-white/50">
              Pesanan #{order.order_number}
            </p>
            <h1
              className={`mt-2 font-display text-3xl font-bold ${
                STATUS_LABELS[order.status]?.tone ?? "text-white"
              }`}
            >
              {STATUS_LABELS[order.status]?.label ?? order.status}
            </h1>
            <p className="mt-4 text-white/70">
              Total {formatIDR(order.total)}
            </p>
            {order.status === "paid" ? (
              <p className="mt-4 text-white/60">
                E-ticket telah dikirim ke{" "}
                <strong>{order.customer_email}</strong> dan WhatsApp Anda.
              </p>
            ) : order.status === "pending" ? (
              <p className="mt-4 text-white/60">
                Selesaikan pembayaran Anda. Halaman ini akan memperbarui status
                setelah pembayaran diterima.
              </p>
            ) : null}
            {order.status === "pending" && order.snap_redirect_url ? (
              <a
                href={order.snap_redirect_url}
                className="btn-primary mt-6 inline-block rounded-full px-7 py-3 font-semibold text-white"
              >
                Lanjutkan Pembayaran
              </a>
            ) : null}
          </>
        )}
        <div className="mt-6">
          <Link href="/events" className="text-sm text-seloko-gold hover:underline">
            ← Kembali ke daftar event
          </Link>
        </div>
      </div>
    </div>
  );
}
