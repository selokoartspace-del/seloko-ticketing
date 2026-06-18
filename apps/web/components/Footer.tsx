export function Footer() {
  return (
    <footer className="border-t border-white/10 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 text-sm text-white/60 sm:flex-row">
        <p>© {new Date().getFullYear()} Seloko Artspace. All rights reserved.</p>
        <p>Tiket untuk semua jenis event seni & pertunjukan.</p>
      </div>
    </footer>
  );
}
