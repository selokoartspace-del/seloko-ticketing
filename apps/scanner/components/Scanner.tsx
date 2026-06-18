"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Html5Qrcode } from "html5-qrcode";
import { checkIn, downloadTickets, eventMeta, type ScanOutcome } from "@/lib/sync";

const RESULT_UI: Record<
  string,
  { label: string; bg: string; icon: string }
> = {
  valid: { label: "TIKET VALID", bg: "bg-emerald-500", icon: "✓" },
  already_used: { label: "SUDAH DIPAKAI", bg: "bg-amber-500", icon: "!" },
  wrong_event: { label: "EVENT BERBEDA", bg: "bg-amber-500", icon: "!" },
  invalid: { label: "TIDAK VALID", bg: "bg-red-500", icon: "✕" },
};

export function Scanner({
  eventId,
  eventTitle,
}: {
  eventId: string;
  eventTitle: string;
}) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const lastScanRef = useRef<{ code: string; at: number }>({
    code: "",
    at: 0,
  });
  const [scanning, setScanning] = useState(false);
  const [outcome, setOutcome] = useState<ScanOutcome | null>(null);
  const [downloaded, setDownloaded] = useState<number | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState("");

  useEffect(() => {
    eventMeta(eventId).then((m) => setDownloaded(m?.ticket_count ?? null));
  }, [eventId]);

  const handleResult = useCallback(
    async (code: string) => {
      const now = Date.now();
      if (
        lastScanRef.current.code === code &&
        now - lastScanRef.current.at < 3000
      ) {
        return;
      }
      lastScanRef.current = { code, at: now };
      try {
        const result = await checkIn(code, eventId);
        setOutcome(result);
        if (navigator.vibrate) {
          navigator.vibrate(result.result === "valid" ? 80 : [60, 40, 60]);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Gagal memproses scan.");
      }
    },
    [eventId],
  );

  const startScan = useCallback(async () => {
    setError(null);
    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const instance = new Html5Qrcode("qr-reader", { verbose: false });
      scannerRef.current = instance;
      await instance.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decodedText) => {
          void handleResult(decodedText.trim());
        },
        () => {},
      );
      setScanning(true);
    } catch (e) {
      setError(
        e instanceof Error
          ? `Kamera tidak dapat diakses: ${e.message}`
          : "Kamera tidak dapat diakses.",
      );
    }
  }, [handleResult]);

  const stopScan = useCallback(async () => {
    const instance = scannerRef.current;
    if (instance) {
      try {
        await instance.stop();
        instance.clear();
      } catch {
        // ignore
      }
      scannerRef.current = null;
    }
    setScanning(false);
  }, []);

  useEffect(() => {
    return () => {
      void stopScan();
    };
  }, [stopScan]);

  async function handleDownload() {
    setDownloading(true);
    setError(null);
    try {
      const count = await downloadTickets(eventId, eventTitle);
      setDownloaded(count);
    } catch (e) {
      setError(
        e instanceof Error
          ? `Gagal mengunduh tiket: ${e.message}`
          : "Gagal mengunduh tiket.",
      );
    } finally {
      setDownloading(false);
    }
  }

  const ui = outcome ? RESULT_UI[outcome.result] : null;

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">Tiket offline</p>
            <p className="text-xs text-white/50">
              {downloaded === null
                ? "Belum diunduh"
                : `${downloaded} tiket tersimpan`}
            </p>
          </div>
          <button
            onClick={handleDownload}
            disabled={downloading}
            className="btn btn-ghost"
          >
            {downloading ? "Mengunduh…" : "Unduh / Perbarui"}
          </button>
        </div>
      </div>

      <div className="card overflow-hidden p-4">
        <div id="qr-reader" className="overflow-hidden rounded-xl" />
        {!scanning ? (
          <button onClick={startScan} className="btn btn-primary mt-4 w-full">
            Mulai Scan
          </button>
        ) : (
          <button onClick={stopScan} className="btn btn-ghost mt-4 w-full">
            Hentikan
          </button>
        )}
      </div>

      <div className="card p-4">
        <p className="mb-2 text-sm font-medium">Input manual</p>
        <div className="flex gap-2">
          <input
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            placeholder="SLK-XXXX-XXXX-XXXX"
            className="input"
          />
          <button
            onClick={() => {
              if (manualCode.trim()) {
                lastScanRef.current = { code: "", at: 0 };
                void handleResult(manualCode.trim());
                setManualCode("");
              }
            }}
            className="btn btn-primary"
          >
            Cek
          </button>
        </div>
      </div>

      {error ? (
        <div className="card border-red-500/40 p-4 text-sm text-red-300">
          {error}
        </div>
      ) : null}

      {ui ? (
        <div
          className={`fixed inset-x-0 bottom-0 z-20 ${ui.bg} px-5 pb-8 pt-6 text-center text-white shadow-2xl`}
          onClick={() => setOutcome(null)}
        >
          <div className="mx-auto max-w-md">
            <div className="text-5xl font-black">{ui.icon}</div>
            <p className="mt-2 text-xl font-bold">{ui.label}</p>
            {outcome?.attendee_name ? (
              <p className="mt-1">{outcome.attendee_name}</p>
            ) : null}
            {outcome?.ticket_type ? (
              <p className="text-sm opacity-90">{outcome.ticket_type}</p>
            ) : null}
            <p className="mt-1 font-mono text-xs opacity-80">
              {outcome?.ticket_code}
            </p>
            {outcome?.offline ? (
              <p className="mt-2 text-xs opacity-90">
                Mode offline — akan disinkron saat online
              </p>
            ) : null}
            <p className="mt-3 text-xs opacity-70">Ketuk untuk menutup</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
