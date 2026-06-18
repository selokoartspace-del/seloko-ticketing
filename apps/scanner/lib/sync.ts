"use client";

import { createSupabaseBrowserClient } from "@seloko/shared";
import type { CheckInResult, ScanResult } from "@seloko/shared";
import {
  bulkPutTickets,
  enqueueScan,
  getDeviceId,
  getMeta,
  getQueue,
  getTicket,
  markScanSynced,
  putMeta,
  putTicket,
  type LocalTicket,
} from "./db";

const PAGE = 1000;

/** Download every ticket for an event into IndexedDB for offline validation. */
export async function downloadTickets(
  eventId: string,
  eventTitle: string,
): Promise<number> {
  const supabase = createSupabaseBrowserClient();
  let from = 0;
  let total = 0;
  for (;;) {
    const { data, error } = await supabase
      .from("tickets")
      .select("ticket_code, event_id, attendee_name, status, ticket_types(name)")
      .eq("event_id", eventId)
      .range(from, from + PAGE - 1);
    if (error) throw error;
    if (!data || data.length === 0) break;

    const rows: LocalTicket[] = data.map((t) => {
      const tt = t.ticket_types as unknown as { name: string } | null;
      return {
        ticket_code: t.ticket_code,
        event_id: t.event_id,
        attendee_name: t.attendee_name,
        ticket_type: tt?.name ?? null,
        status: t.status,
      };
    });
    await bulkPutTickets(rows);
    total += rows.length;
    if (data.length < PAGE) break;
    from += PAGE;
  }
  await putMeta({
    event_id: eventId,
    title: eventTitle,
    ticket_count: total,
    synced_at: new Date().toISOString(),
  });
  return total;
}

export interface ScanOutcome {
  result: ScanResult;
  ticket_code: string;
  attendee_name?: string | null;
  ticket_type?: string | null;
  offline: boolean;
}

async function checkInOnline(
  code: string,
  eventId: string,
): Promise<ScanOutcome> {
  const supabase = createSupabaseBrowserClient();
  const { data, error } = await supabase.rpc("check_in_ticket", {
    p_ticket_code: code,
    p_event_id: eventId,
    p_device_id: getDeviceId(),
    p_scanned_at: new Date().toISOString(),
  });
  if (error) throw error;
  const res = data as CheckInResult;
  const local = await getTicket(code);
  if (local && res.result === "valid") {
    await putTicket({ ...local, status: "used" });
  }
  return {
    result: res.result,
    ticket_code: res.ticket_code,
    attendee_name: res.attendee_name,
    ticket_type: res.ticket_type,
    offline: false,
  };
}

async function checkInOffline(
  code: string,
  eventId: string,
): Promise<ScanOutcome> {
  const local = await getTicket(code);
  let result: ScanResult;
  if (!local) {
    result = "invalid";
  } else if (local.event_id !== eventId) {
    result = "wrong_event";
  } else if (local.status === "used") {
    result = "already_used";
  } else if (local.status === "void") {
    result = "invalid";
  } else {
    result = "valid";
    await putTicket({ ...local, status: "used" });
  }

  await enqueueScan({
    ticket_code: code,
    event_id: eventId,
    device_id: getDeviceId(),
    scanned_at: new Date().toISOString(),
    local_result: result,
    synced: false,
  });

  return {
    result,
    ticket_code: code,
    attendee_name: local?.attendee_name ?? null,
    ticket_type: local?.ticket_type ?? null,
    offline: true,
  };
}

export async function checkIn(
  code: string,
  eventId: string,
): Promise<ScanOutcome> {
  if (typeof navigator !== "undefined" && navigator.onLine) {
    try {
      return await checkInOnline(code, eventId);
    } catch {
      return checkInOffline(code, eventId);
    }
  }
  return checkInOffline(code, eventId);
}

/** Flush queued offline scans to the server. Returns number synced. */
export async function syncQueue(): Promise<number> {
  if (typeof navigator !== "undefined" && !navigator.onLine) return 0;
  const supabase = createSupabaseBrowserClient();
  const queue = await getQueue();
  let synced = 0;
  for (const item of queue) {
    if (item.id === undefined) continue;
    const { error } = await supabase.rpc("check_in_ticket", {
      p_ticket_code: item.ticket_code,
      p_event_id: item.event_id,
      p_device_id: item.device_id,
      p_scanned_at: item.scanned_at,
    });
    if (!error) {
      await markScanSynced(item.id);
      synced += 1;
    }
  }
  return synced;
}

export async function eventMeta(eventId: string) {
  return getMeta(eventId);
}
