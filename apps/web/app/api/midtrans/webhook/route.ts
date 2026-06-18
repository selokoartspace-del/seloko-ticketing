import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase";
import { fulfilOrder } from "@/lib/fulfillment";
import {
  verifySignature,
  mapTransactionStatus,
  type MidtransNotification,
} from "@seloko/shared/integrations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let notif: MidtransNotification;
  try {
    notif = (await req.json()) as MidtransNotification;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!verifySignature(notif)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 403 });
  }

  const supabase = getAdminSupabase();
  const { data: order } = await supabase
    .from("orders")
    .select("*")
    .eq("order_number", notif.order_id)
    .maybeSingle();
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const status = mapTransactionStatus(notif);

  if (status === "paid") {
    if (order.status !== "paid") {
      await supabase
        .from("orders")
        .update({
          status: "paid",
          payment_type: notif.payment_type ?? null,
          paid_at: new Date().toISOString(),
        })
        .eq("id", order.id);
      await fulfilOrder(order.id);
    }
  } else if (status === "pending") {
    await supabase
      .from("orders")
      .update({ payment_type: notif.payment_type ?? null })
      .eq("id", order.id);
  } else {
    if (order.status !== "paid") {
      await supabase
        .from("orders")
        .update({ status })
        .eq("id", order.id);
    }
  }

  return NextResponse.json({ ok: true });
}
