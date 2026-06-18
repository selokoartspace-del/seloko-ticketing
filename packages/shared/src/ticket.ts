import QRCode from "qrcode";
import type { EventRow, TicketRow } from "./types";
import { formatEventDate, formatIDR } from "./utils";

export async function ticketQrDataUrl(ticketCode: string): Promise<string> {
  return QRCode.toDataURL(ticketCode, {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 320,
  });
}

export async function ticketQrBuffer(ticketCode: string): Promise<Buffer> {
  return QRCode.toBuffer(ticketCode, {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 320,
  });
}

export interface TicketEmailData {
  event: EventRow;
  tickets: TicketRow[];
  customerName: string;
  orderNumber: string;
  total: number;
  qrCids: Record<string, string>;
}

export function ticketEmailHtml(data: TicketEmailData): string {
  const rows = data.tickets
    .map(
      (t) => `
      <tr>
        <td style="padding:16px;border:1px solid #eee;border-radius:12px;">
          <div style="font-family:monospace;font-size:18px;letter-spacing:1px;color:#111;">${t.ticket_code}</div>
          <div style="color:#666;font-size:13px;margin-top:4px;">${t.attendee_name ?? data.customerName}</div>
          <img src="cid:${data.qrCids[t.id] ?? ""}" alt="QR ${t.ticket_code}" width="160" height="160" style="margin-top:12px;"/>
        </td>
      </tr>`,
    )
    .join("");

  return `
  <div style="max-width:560px;margin:0 auto;font-family:Arial,Helvetica,sans-serif;color:#111;">
    <div style="background:linear-gradient(135deg,#6d28d9,#db2777);padding:28px;border-radius:16px 16px 0 0;color:#fff;">
      <h1 style="margin:0;font-size:22px;">Seloko Artspace</h1>
      <p style="margin:6px 0 0;opacity:.9;">E-Ticket Confirmation</p>
    </div>
    <div style="border:1px solid #eee;border-top:none;padding:24px;border-radius:0 0 16px 16px;">
      <p>Halo <strong>${data.customerName}</strong>,</p>
      <p>Terima kasih! Pembayaran Anda untuk pesanan <strong>${data.orderNumber}</strong> telah kami terima.</p>
      <h2 style="font-size:18px;margin:20px 0 4px;">${data.event.title}</h2>
      <p style="color:#666;margin:0 0 4px;">${formatEventDate(data.event.starts_at)}</p>
      <p style="color:#666;margin:0 0 16px;">${data.event.venue ?? ""}${data.event.city ? `, ${data.event.city}` : ""}</p>
      <p style="margin:0 0 12px;">Total dibayar: <strong>${formatIDR(data.total)}</strong></p>
      <table style="width:100%;border-collapse:separate;border-spacing:0 12px;">${rows}</table>
      <p style="color:#999;font-size:12px;margin-top:20px;">Tunjukkan QR code ini di pintu masuk. Setiap tiket hanya dapat digunakan satu kali.</p>
    </div>
  </div>`;
}

export function ticketWhatsAppMessage(data: {
  customerName: string;
  eventTitle: string;
  eventDate: string;
  orderNumber: string;
  ticketCodes: string[];
}): string {
  return [
    `*Seloko Artspace - E-Ticket*`,
    ``,
    `Halo ${data.customerName}, pembayaran Anda berhasil! 🎉`,
    ``,
    `*Event:* ${data.eventTitle}`,
    `*Waktu:* ${data.eventDate}`,
    `*No. Pesanan:* ${data.orderNumber}`,
    ``,
    `*Kode Tiket:*`,
    ...data.ticketCodes.map((c) => `• ${c}`),
    ``,
    `Tiket lengkap beserta QR code telah dikirim ke email Anda. Tunjukkan QR code di pintu masuk. Sampai jumpa! 🎭`,
  ].join("\n");
}
