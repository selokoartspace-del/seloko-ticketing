# Seloko Artspace

Platform **event ticketing** untuk semua jenis event (musik, pameran, teater, dll). Monorepo berisi tiga aplikasi Next.js:

| App | Path | Port | Login | Deskripsi |
| --- | --- | --- | --- | --- |
| **Web Utama** | `apps/web` | 3000 | ❌ Tidak | Landing 3D, daftar event, detail, checkout & pembayaran (publik) |
| **Web Admin** | `apps/admin` | 3001 | ✅ Ya | Dashboard, CRUD event & tiket, daftar pesanan, statistik |
| **Web Scanner** | `apps/scanner` | 3002 | ✅ Ya | Scan QR tiket, **siap offline** (PWA + IndexedDB + sync) |

Integrasi: **Supabase** (DB/Auth/Storage), **Midtrans** (pembayaran), **Fonnte** (WhatsApp), **SMTP Gmail** (email e-ticket), **Vercel** (hosting).

## Arsitektur

```
seloko-artspace/
├─ apps/
│  ├─ web/       # publik, react-three-fiber 3D, checkout Midtrans (Snap)
│  ├─ admin/     # Supabase Auth (role admin), event/ticket CRUD
│  └─ scanner/   # PWA offline, html5-qrcode, IndexedDB queue + sync
├─ packages/
│  └─ shared/    # types, supabase clients, utils, integrasi (midtrans/fonnte/email), QR & template
└─ supabase/
   ├─ migrations/  # skema, RLS, RPC check-in
   └─ seed.sql     # data demo
```

### Alur pembayaran & e-ticket
1. Pengunjung pilih tiket di `apps/web` → `POST /api/checkout`.
2. Server membuat `order` (status `pending`) + transaksi **Midtrans Snap**, lalu redirect ke halaman pembayaran.
3. Midtrans memanggil `POST /api/midtrans/webhook` → verifikasi signature → jika `paid`: buat `tickets` (QR unik), update kuota terjual, kirim **e-ticket via Email (SMTP) + WhatsApp (Fonnte)**.

### Scanner offline
- Saat online, scanner mengunduh seluruh `ticket_code` event ke **IndexedDB**.
- Saat **offline**, scan divalidasi lokal (valid / sudah dipakai / tidak valid) dan antrian check-in disimpan lokal.
- Saat kembali online, antrian disinkronkan ke server via RPC `check_in_ticket` (sumber kebenaran otoritatif). App shell di-cache oleh service worker sehingga tetap terbuka tanpa sinyal.

## Prasyarat
- Node.js 20+
- pnpm 9+
- Project Supabase
- Akun Midtrans, Fonnte, dan Gmail (App Password)

## Setup lokal

```bash
pnpm install

# 1. Jalankan migrasi Supabase (SQL Editor / CLI) dari folder supabase/migrations berurutan
#    lalu (opsional) supabase/seed.sql untuk data demo.

# 2. Siapkan environment variables (lihat .env.example) untuk tiap app.
cp .env.example apps/web/.env.local
cp .env.example apps/admin/.env.local
cp .env.example apps/scanner/.env.local
# isi nilainya pada masing-masing file.

# 3. Jalankan
pnpm dev            # semua app
pnpm dev:web        # hanya web (3000)
pnpm dev:admin      # hanya admin (3001)
pnpm dev:scanner    # hanya scanner (3002)
```

### Membuat user staff (admin / scanner)
1. Buat user di Supabase Auth (Dashboard → Authentication → Add user, dengan email & password).
2. Tambahkan baris di tabel `profiles`:
   ```sql
   insert into profiles (id, email, full_name, role)
   values ('<auth-user-uuid>', 'admin@seloko.art', 'Admin', 'admin');  -- atau role 'scanner'
   ```

## Environment variables

Lihat [`.env.example`](./.env.example). Ringkasan:

| Variable | Dipakai oleh | Keterangan |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | semua | Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | web | Membuat order/tiket (bypass RLS, server only) |
| `NEXT_PUBLIC_SITE_URL` | web | Untuk callback Midtrans |
| `MIDTRANS_SERVER_KEY` / `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY` / `MIDTRANS_IS_PRODUCTION` | web | Pembayaran |
| `FONNTE_TOKEN` | web | WhatsApp |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `SMTP_FROM` | web | Email e-ticket |

> **Midtrans webhook**: arahkan Payment Notification URL ke `https://<web-domain>/api/midtrans/webhook`.

## Deploy ke Vercel (monorepo)
Buat **tiga project** Vercel dari repo yang sama, masing-masing dengan *Root Directory* berbeda:

| Project | Root Directory | Build Command | Output |
| --- | --- | --- | --- |
| seloko-web | `apps/web` | `next build` (default) | `.next` |
| seloko-admin | `apps/admin` | `next build` | `.next` |
| seloko-scanner | `apps/scanner` | `next build` | `.next` |

- Install Command: `pnpm install` (root workspace terdeteksi otomatis).
- Aktifkan "Include source files outside of the Root Directory in the Build Step".
- Set environment variables sesuai tabel di atas pada tiap project.

## Kualitas kode
```bash
pnpm lint
pnpm typecheck
pnpm build
```
