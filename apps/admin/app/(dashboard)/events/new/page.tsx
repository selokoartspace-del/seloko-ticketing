import Link from "next/link";
import { EventForm } from "@/components/EventForm";

export const dynamic = "force-dynamic";

export default function NewEventPage() {
  return (
    <div>
      <Link href="/events" className="text-sm text-slate-500 hover:underline">
        ← Kembali
      </Link>
      <h1 className="mt-2 text-2xl font-bold">Buat Event Baru</h1>
      <p className="mt-1 text-slate-500">
        Setelah disimpan, tambahkan tipe tiket pada halaman event.
      </p>
      <div className="mt-6">
        <EventForm />
      </div>
    </div>
  );
}
