const FONNTE_URL = "https://api.fonnte.com/send";

function token(): string {
  const t = process.env.FONNTE_TOKEN;
  if (!t) throw new Error("Missing FONNTE_TOKEN");
  return t;
}

/** Normalize an Indonesian phone number to the 62xxxx format Fonnte expects. */
export function normalizePhone(input: string): string {
  let p = input.replace(/[^0-9]/g, "");
  if (p.startsWith("0")) p = `62${p.slice(1)}`;
  if (p.startsWith("8")) p = `62${p}`;
  return p;
}

export interface SendWhatsAppParams {
  target: string;
  message: string;
}

export async function sendWhatsApp(
  params: SendWhatsAppParams,
): Promise<{ ok: boolean; detail: string }> {
  const res = await fetch(FONNTE_URL, {
    method: "POST",
    headers: {
      Authorization: token(),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      target: normalizePhone(params.target),
      message: params.message,
    }).toString(),
  });

  const detail = await res.text();
  return { ok: res.ok, detail };
}
