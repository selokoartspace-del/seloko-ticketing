"use client";

import type { ScanResult } from "@seloko/shared";

const DB_NAME = "seloko-scanner";
const DB_VERSION = 1;

export interface LocalTicket {
  ticket_code: string;
  event_id: string;
  attendee_name: string | null;
  ticket_type: string | null;
  status: "valid" | "used" | "void";
}

export interface QueuedScan {
  id?: number;
  ticket_code: string;
  event_id: string;
  device_id: string;
  scanned_at: string;
  local_result: ScanResult;
  synced: boolean;
}

export interface EventMeta {
  event_id: string;
  title: string;
  ticket_count: number;
  synced_at: string;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("tickets")) {
        db.createObjectStore("tickets", { keyPath: "ticket_code" });
      }
      if (!db.objectStoreNames.contains("queue")) {
        db.createObjectStore("queue", {
          keyPath: "id",
          autoIncrement: true,
        });
      }
      if (!db.objectStoreNames.contains("meta")) {
        db.createObjectStore("meta", { keyPath: "event_id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function tx<T>(
  store: string,
  mode: IDBTransactionMode,
  fn: (s: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const transaction = db.transaction(store, mode);
        const request = fn(transaction.objectStore(store));
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      }),
  );
}

export async function bulkPutTickets(tickets: LocalTicket[]): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction("tickets", "readwrite");
    const store = transaction.objectStore("tickets");
    for (const t of tickets) store.put(t);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

export async function getTicket(
  code: string,
): Promise<LocalTicket | undefined> {
  return tx<LocalTicket | undefined>("tickets", "readonly", (s) =>
    s.get(code),
  );
}

export async function putTicket(ticket: LocalTicket): Promise<void> {
  await tx("tickets", "readwrite", (s) => s.put(ticket));
}

export async function enqueueScan(scan: QueuedScan): Promise<void> {
  await tx("queue", "readwrite", (s) => s.add(scan));
}

export async function getQueue(): Promise<QueuedScan[]> {
  return tx<QueuedScan[]>("queue", "readonly", (s) => s.getAll());
}

export async function markScanSynced(id: number): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction("queue", "readwrite");
    const store = transaction.objectStore("queue");
    store.delete(id);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

export async function pendingCount(): Promise<number> {
  const queue = await getQueue();
  return queue.filter((q) => !q.synced).length;
}

export async function putMeta(meta: EventMeta): Promise<void> {
  await tx("meta", "readwrite", (s) => s.put(meta));
}

export async function getMeta(
  eventId: string,
): Promise<EventMeta | undefined> {
  return tx<EventMeta | undefined>("meta", "readonly", (s) => s.get(eventId));
}

export function getDeviceId(): string {
  const key = "seloko-device-id";
  let id = localStorage.getItem(key);
  if (!id) {
    id = `dev-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(key, id);
  }
  return id;
}
