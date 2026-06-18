import { createHash } from "node:crypto";

function isProduction(): boolean {
  return process.env.MIDTRANS_IS_PRODUCTION === "true";
}

function serverKey(): string {
  const key = process.env.MIDTRANS_SERVER_KEY;
  if (!key) throw new Error("Missing MIDTRANS_SERVER_KEY");
  return key;
}

function snapBaseUrl(): string {
  return isProduction()
    ? "https://app.midtrans.com/snap/v1/transactions"
    : "https://app.sandbox.midtrans.com/snap/v1/transactions";
}

export interface SnapItemDetail {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface CreateSnapParams {
  orderNumber: string;
  grossAmount: number;
  items: SnapItemDetail[];
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  callbackFinishUrl?: string;
  expiryMinutes?: number;
}

export interface SnapTransaction {
  token: string;
  redirect_url: string;
}

export async function createSnapTransaction(
  params: CreateSnapParams,
): Promise<SnapTransaction> {
  const auth = Buffer.from(`${serverKey()}:`).toString("base64");
  const [firstName, ...rest] = params.customer.name.split(" ");

  const body = {
    transaction_details: {
      order_id: params.orderNumber,
      gross_amount: params.grossAmount,
    },
    item_details: params.items,
    customer_details: {
      first_name: firstName || params.customer.name,
      last_name: rest.join(" ") || undefined,
      email: params.customer.email,
      phone: params.customer.phone,
    },
    credit_card: { secure: true },
    expiry: {
      unit: "minutes" as const,
      duration: params.expiryMinutes ?? 60,
    },
    callbacks: params.callbackFinishUrl
      ? { finish: params.callbackFinishUrl }
      : undefined,
  };

  const res = await fetch(snapBaseUrl(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Basic ${auth}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Midtrans Snap error ${res.status}: ${text}`);
  }

  return (await res.json()) as SnapTransaction;
}

export interface MidtransNotification {
  order_id: string;
  status_code: string;
  gross_amount: string;
  signature_key: string;
  transaction_status: string;
  fraud_status?: string;
  payment_type?: string;
  settlement_time?: string;
  transaction_time?: string;
}

export function verifySignature(n: MidtransNotification): boolean {
  const raw = `${n.order_id}${n.status_code}${n.gross_amount}${serverKey()}`;
  const expected = createHash("sha512").update(raw).digest("hex");
  return expected === n.signature_key;
}

export type NormalizedPaymentStatus =
  | "paid"
  | "pending"
  | "failed"
  | "expired"
  | "cancelled";

export function mapTransactionStatus(
  n: MidtransNotification,
): NormalizedPaymentStatus {
  const status = n.transaction_status;
  if (status === "capture") {
    return n.fraud_status === "challenge" ? "pending" : "paid";
  }
  if (status === "settlement") return "paid";
  if (status === "pending") return "pending";
  if (status === "deny" || status === "failure") return "failed";
  if (status === "expire") return "expired";
  if (status === "cancel") return "cancelled";
  return "pending";
}
