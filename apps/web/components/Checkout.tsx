"use client";

import { useMemo, useState } from "react";
import type { TicketTypeRow } from "@seloko/shared";
import { formatIDR } from "@seloko/shared";

interface CheckoutProps {
  eventId: string;
  eventTitle: string;
  ticketTypes: TicketTypeRow[];
}

export function Checkout({ eventId, eventTitle, ticketTypes }: CheckoutProps) {
  const [qty, setQty] = useState<Record<string, number>>({});
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const items = useMemo(
    () =>
      ticketTypes
        .map((t) => ({ type: t, quantity: qty[t.id] ?? 0 }))
        .filter((i) => i.quantity > 0),
    [ticketTypes, qty],
  );

  const total = items.reduce((sum, i) => sum + i.type.price * i.quantity, 0);
  const totalQty = items.reduce((sum, i) => sum + i.quantity, 0);

  function setQuantity(id: string, value: number, max: number) {
    const clamped = Math.max(0, Math.min(value, max));
    setQty((prev) => ({ ...prev, [id]: clamped }));
  }

  async function handleCheckout() {
    setError(null);
    if (totalQty === 0) {
      setError("Pilih minimal satu tiket.");
      return;
    }
    if (!name || !email || !phone) {
      setError("Lengkapi nama, email, dan nomor WhatsApp.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId,
          customer: { name, email, phone },
          items: items.map((i) => ({
            ticketTypeId: i.type.id,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Gagal membuat pesanan.");
      }
      if (data.redirectUrl) {
        window.location.href = data.redirectUrl;
      } else {
        throw new Error("Tidak ada URL pembayaran.");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan.");
      setLoading(false);
    }
  }

  if (ticketTypes.length === 0) {
    return (
      <div className="glass rounded-2xl p-6 text-center text-white/60">
        Tiket belum tersedia untuk event ini.
      </div>
    );
  }

  return (
    <div className="glass rounded-2xl p-6">
      <h2 className="font-display text-xl font-semibold">Pesan Tiket</h2>
      <p className="mt-1 text-sm text-white/60">{eventTitle}</p>

      <div className="mt-5 space-y-3">
        {ticketTypes.map((t) => {
          const remaining = Math.max(0, t.quota - t.sold);
          const max = Math.min(t.max_per_order, remaining);
          const current = qty[t.id] ?? 0;
          return (
            <div
              key={t.id}
              className="rounded-xl border border-white/10 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{t.name}</p>
                  {t.description ? (
                    <p className="text-xs text-white/50">{t.description}</p>
                  ) : null}
                  <p className="mt-1 text-seloko-gold">{formatIDR(t.price)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Kurangi"
                    onClick={() => setQuantity(t.id, current - 1, max)}
                    disabled={current <= 0}
                    className="h-8 w-8 rounded-full border border-white/20 disabled:opacity-30"
                  >
                    −
                  </button>
                  <span className="w-6 text-center">{current}</span>
                  <button
                    type="button"
                    aria-label="Tambah"
                    onClick={() => setQuantity(t.id, current + 1, max)}
                    disabled={current >= max}
                    className="h-8 w-8 rounded-full border border-white/20 disabled:opacity-30"
                  >
                    +
                  </button>
                </div>
              </div>
              {remaining <= 0 ? (
                <p className="mt-2 text-xs text-red-400">Habis terjual</p>
              ) : remaining <= 10 ? (
                <p className="mt-2 text-xs text-white/40">
                  Sisa {remaining} tiket
                </p>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="mt-5 space-y-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nama lengkap"
          className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 outline-none focus:border-seloko-pink"
        />
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
          placeholder="Email (untuk e-ticket)"
          className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 outline-none focus:border-seloko-pink"
        />
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Nomor WhatsApp (cth: 0812xxxx)"
          className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 outline-none focus:border-seloko-pink"
        />
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
        <span className="text-white/60">Total</span>
        <span className="font-display text-2xl font-bold">
          {formatIDR(total)}
        </span>
      </div>

      {error ? <p className="mt-3 text-sm text-red-400">{error}</p> : null}

      <button
        type="button"
        onClick={handleCheckout}
        disabled={loading}
        className="btn-primary mt-4 w-full rounded-full py-3.5 font-semibold text-white disabled:opacity-60"
      >
        {loading ? "Memproses…" : "Bayar Sekarang"}
      </button>
      <p className="mt-3 text-center text-xs text-white/40">
        Pembayaran aman via Midtrans. E-ticket dikirim ke email & WhatsApp.
      </p>
    </div>
  );
}
