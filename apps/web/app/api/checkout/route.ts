import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase";
import { generateOrderNumber, siteUrl } from "@seloko/shared";
import {
  createSnapTransaction,
  type SnapItemDetail,
} from "@seloko/shared/integrations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface CheckoutItem {
  ticketTypeId: string;
  quantity: number;
}

interface CheckoutBody {
  eventId: string;
  customer: { name: string; email: string; phone: string };
  items: CheckoutItem[];
}

export async function POST(req: Request) {
  let body: CheckoutBody;
  try {
    body = (await req.json()) as CheckoutBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { eventId, customer, items } = body;
  if (!eventId || !customer?.name || !customer?.email || !customer?.phone) {
    return NextResponse.json(
      { error: "Data pelanggan tidak lengkap." },
      { status: 400 },
    );
  }
  if (!Array.isArray(items) || items.length === 0) {
    return NextResponse.json(
      { error: "Tidak ada tiket yang dipilih." },
      { status: 400 },
    );
  }

  const supabase = getAdminSupabase();

  const { data: event, error: eventErr } = await supabase
    .from("events")
    .select("id, title, status")
    .eq("id", eventId)
    .maybeSingle();
  if (eventErr || !event || event.status !== "published") {
    return NextResponse.json(
      { error: "Event tidak ditemukan." },
      { status: 404 },
    );
  }

  const typeIds = items.map((i) => i.ticketTypeId);
  const { data: types, error: typeErr } = await supabase
    .from("ticket_types")
    .select("*")
    .in("id", typeIds)
    .eq("event_id", eventId);
  if (typeErr || !types) {
    return NextResponse.json(
      { error: "Gagal memuat tiket." },
      { status: 500 },
    );
  }

  const snapItems: SnapItemDetail[] = [];
  const orderItems: {
    ticket_type_id: string;
    quantity: number;
    unit_price: number;
    subtotal: number;
  }[] = [];
  let subtotal = 0;

  for (const item of items) {
    const t = types.find((x) => x.id === item.ticketTypeId);
    if (!t || !t.is_active) {
      return NextResponse.json(
        { error: "Tiket tidak tersedia." },
        { status: 400 },
      );
    }
    if (item.quantity <= 0 || item.quantity > t.max_per_order) {
      return NextResponse.json(
        { error: `Jumlah tiket ${t.name} tidak valid.` },
        { status: 400 },
      );
    }
    const remaining = t.quota - t.sold;
    if (item.quantity > remaining) {
      return NextResponse.json(
        { error: `Tiket ${t.name} tidak mencukupi.` },
        { status: 409 },
      );
    }
    const lineSubtotal = t.price * item.quantity;
    subtotal += lineSubtotal;
    orderItems.push({
      ticket_type_id: t.id,
      quantity: item.quantity,
      unit_price: t.price,
      subtotal: lineSubtotal,
    });
    snapItems.push({
      id: t.id,
      name: `${event.title} - ${t.name}`.slice(0, 50),
      price: t.price,
      quantity: item.quantity,
    });
  }

  const orderNumber = generateOrderNumber();
  const total = subtotal;
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();

  const { data: order, error: orderErr } = await supabase
    .from("orders")
    .insert({
      order_number: orderNumber,
      event_id: eventId,
      customer_name: customer.name,
      customer_email: customer.email,
      customer_phone: customer.phone,
      status: "pending",
      subtotal,
      fees: 0,
      total,
      expires_at: expiresAt,
    })
    .select()
    .single();
  if (orderErr || !order) {
    return NextResponse.json(
      { error: "Gagal membuat pesanan." },
      { status: 500 },
    );
  }

  const { error: itemsErr } = await supabase.from("order_items").insert(
    orderItems.map((oi) => ({ ...oi, order_id: order.id })),
  );
  if (itemsErr) {
    return NextResponse.json(
      { error: "Gagal menyimpan item pesanan." },
      { status: 500 },
    );
  }

  try {
    const snap = await createSnapTransaction({
      orderNumber,
      grossAmount: total,
      items: snapItems,
      customer,
      callbackFinishUrl: `${siteUrl}/order/${orderNumber}`,
      expiryMinutes: 60,
    });

    await supabase
      .from("orders")
      .update({
        snap_token: snap.token,
        snap_redirect_url: snap.redirect_url,
      })
      .eq("id", order.id);

    return NextResponse.json({
      orderNumber,
      token: snap.token,
      redirectUrl: snap.redirect_url,
    });
  } catch (e) {
    await supabase
      .from("orders")
      .update({ status: "failed" })
      .eq("id", order.id);
    return NextResponse.json(
      {
        error:
          e instanceof Error
            ? `Gateway pembayaran error: ${e.message}`
            : "Gateway pembayaran error.",
      },
      { status: 502 },
    );
  }
}
