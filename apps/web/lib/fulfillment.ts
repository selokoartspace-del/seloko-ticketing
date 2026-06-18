import { getAdminSupabase } from "./supabase";
import {
  generateTicketCode,
  ticketQrBuffer,
  ticketEmailHtml,
  ticketWhatsAppMessage,
  formatEventDate,
  type TicketRow,
} from "@seloko/shared";
import { sendEmail, sendWhatsApp } from "@seloko/shared/integrations";

/**
 * Idempotently fulfil a paid order: create tickets, bump sold counters, and
 * deliver e-tickets via email + WhatsApp. Safe to call more than once — if
 * tickets already exist for the order it returns early.
 */
export async function fulfilOrder(orderId: string): Promise<void> {
  const supabase = getAdminSupabase();

  const { data: existing } = await supabase
    .from("tickets")
    .select("id")
    .eq("order_id", orderId)
    .limit(1);
  if (existing && existing.length > 0) return;

  const { data: order } = await supabase
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .single();
  if (!order) return;

  const { data: event } = await supabase
    .from("events")
    .select("*")
    .eq("id", order.event_id)
    .single();
  if (!event) return;

  const { data: items } = await supabase
    .from("order_items")
    .select("*")
    .eq("order_id", orderId);
  if (!items) return;

  const ticketInserts = items.flatMap((item) =>
    Array.from({ length: item.quantity }, () => ({
      ticket_code: generateTicketCode(),
      order_id: orderId,
      ticket_type_id: item.ticket_type_id,
      event_id: order.event_id,
      attendee_name: order.customer_name,
      status: "valid" as const,
    })),
  );

  const { data: tickets } = await supabase
    .from("tickets")
    .insert(ticketInserts)
    .select();
  if (!tickets) return;

  for (const item of items) {
    await supabase.rpc("increment_sold", {
      p_ticket_type_id: item.ticket_type_id,
      p_qty: item.quantity,
    });
  }

  await deliverTickets(order, event, tickets as TicketRow[]);
}

async function deliverTickets(
  order: { customer_name: string; customer_email: string; customer_phone: string; order_number: string; total: number },
  event: Parameters<typeof ticketEmailHtml>[0]["event"],
  tickets: TicketRow[],
) {
  const qrCids: Record<string, string> = {};
  const attachments = [];
  for (const t of tickets) {
    const cid = `qr-${t.id}@seloko`;
    qrCids[t.id] = cid;
    attachments.push({
      filename: `${t.ticket_code}.png`,
      content: await ticketQrBuffer(t.ticket_code),
      contentType: "image/png",
      cid,
    });
  }

  try {
    await sendEmail({
      to: order.customer_email,
      subject: `E-Ticket — ${event.title}`,
      html: ticketEmailHtml({
        event,
        tickets,
        customerName: order.customer_name,
        orderNumber: order.order_number,
        total: order.total,
        qrCids,
      }),
      attachments,
    });
  } catch (e) {
    console.error("email delivery failed", e);
  }

  try {
    await sendWhatsApp({
      target: order.customer_phone,
      message: ticketWhatsAppMessage({
        customerName: order.customer_name,
        eventTitle: event.title,
        eventDate: formatEventDate(event.starts_at),
        orderNumber: order.order_number,
        ticketCodes: tickets.map((t) => t.ticket_code),
      }),
    });
  } catch (e) {
    console.error("whatsapp delivery failed", e);
  }
}
