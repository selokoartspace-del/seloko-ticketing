export const dynamic = "force-static";

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 text-center">
      <div>
        <h1 className="text-xl font-bold">Anda sedang offline</h1>
        <p className="mt-2 text-sm text-white/50">
          Halaman ini belum tersedia di cache. Buka kembali saat online untuk
          menyimpannya, lalu scanner dapat digunakan tanpa sinyal.
        </p>
      </div>
    </div>
  );
}
