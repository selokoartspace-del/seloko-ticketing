"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@seloko/shared";
import { pendingCount } from "@/lib/db";
import { syncQueue } from "@/lib/sync";

export function TopBar({ title }: { title: string }) {
  const router = useRouter();
  const [online, setOnline] = useState(true);
  const [pending, setPending] = useState(0);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    setOnline(navigator.onLine);
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      const count = await pendingCount();
      if (active) setPending(count);
    };
    refresh();
    const interval = setInterval(refresh, 3000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (online && pending > 0) {
      void handleSync();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online]);

  async function handleSync() {
    setSyncing(true);
    await syncQueue();
    setPending(await pendingCount());
    setSyncing(false);
  }

  async function signOut() {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-ink/80 px-4 py-3 backdrop-blur">
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <div className="mt-0.5 flex items-center gap-2 text-xs">
          <span
            className={`inline-flex items-center gap-1 ${
              online ? "text-emerald-400" : "text-amber-400"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                online ? "bg-emerald-400" : "bg-amber-400"
              }`}
            />
            {online ? "Online" : "Offline"}
          </span>
          {pending > 0 ? (
            <button
              onClick={handleSync}
              disabled={syncing || !online}
              className="text-white/60 underline disabled:no-underline"
            >
              {syncing ? "Sinkron…" : `${pending} menunggu sinkron`}
            </button>
          ) : null}
        </div>
      </div>
      <button onClick={signOut} className="text-sm text-white/60">
        Keluar
      </button>
    </header>
  );
}
