# Sushiyang Restaurant — React + Express + MySQL + Midtrans

Project starter full-stack yang mengikuti UI referensi yang kamu kirim: palette teal/aqua, sidebar desktop, layout mobile, floating cart, animasi tambah barang, 3 role, QR meja, dashboard admin, kasir realtime, MySQL, dan Midtrans Snap.

## Teknologi
- Frontend: React + Vite + React Router + Framer Motion + Lucide React + Socket.IO Client + Axios.
- Backend: Node.js + Express + MySQL (`mysql2`) + JWT + bcryptjs + Socket.IO + `midtrans-client`.
- Database: MySQL 8+.

## Role & alur
### Customer
Tidak login. Customer scan QR meja → membuka URL dengan `table` + `token` → melihat home/menu → tambah ke keranjang → checkout → Midtrans → status order.

### Kasir
Login staff → melihat Pesanan Masuk → notifikasi realtime saat pembayaran sukses → `Proses` (`PREPARING`, kartu hijau) → `Selesai` (`READY`) → `Tutup Pesanan` (`COMPLETED`) → masuk Riwayat.

### Admin
Login staff → Dashboard → Kelola Menu → Pesanan → Akun Kasir → Penghasilan.

## 1. Setup MySQL
Jalankan di MySQL Workbench/phpMyAdmin:
```sql
SOURCE database/schema.sql;
SOURCE database/seed.sql;
```

## 2. Environment
Copy:
```text
server/.env.example → server/.env
```
Isi minimal:
```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=sushiyang
DB_USER=root
DB_PASSWORD=
JWT_SECRET=ganti-dengan-string-random-yang-panjang
MIDTRANS_IS_PRODUCTION=false
MIDTRANS_SERVER_KEY=SB-Mid-server-...
MIDTRANS_CLIENT_KEY=SB-Mid-client-...
```

## 3. Install
```bash
npm install
```

Karena project memakai npm workspaces, dependency `client` dan `server` ikut terpasang.

## 4. Run
Semua sekaligus:
```bash
npm run dev
```

Atau terpisah:
```bash
npm run client
npm run server
```

URL:
- Customer: `http://localhost:5173/?table=5&token=sushi-table-5-demo`
- Admin: `http://localhost:5173/login`
- Kasir: `http://localhost:5173/login`
- API health: `http://localhost:4000/api/health`

Login demo:
- Admin: `admin` / `admin123`
- Kasir: `kasir1` / `cashier123`

Ganti password demo sebelum dipakai sungguhan.

## 5. QR code & tes di HP

**Kenapa QR dulu tidak bisa di-scan/dibuka:** QR berisi `http://localhost:5173`. Di HP, `localhost` = HP itu sendiri, bukan laptop. Sekarang QR otomatis memakai IP laptop di jaringan WiFi.

### Cara A — satu WiFi (paling mudah)
1. Laptop dan HP harus **di WiFi yang sama** (bukan data seluler, dan WiFi tidak boleh mengaktifkan "AP/Client isolation", biasanya WiFi tamu/kafe).
2. Jalankan MySQL, lalu `npm run dev`. Terminal Vite akan menampilkan baris `Network: http://192.168.x.x:5173/`.
3. Generate QR (IP LAN terdeteksi otomatis):
   ```bash
   npm run qr
   ```
4. Buka `qr/index.html` di laptop, lalu scan QR di layar dengan kamera HP.
5. Jika HP tidak bisa membuka halaman, izinkan port di firewall laptop:
   - Windows (PowerShell Admin): `netsh advfirewall firewall add rule name="Sushiyang" dir=in action=allow protocol=TCP localport=5173,4000`
   - Saat Windows menanyakan akses jaringan untuk Node.js, pilih **Private networks**.
   - Mac: izinkan "Node" di System Settings -> Network -> Firewall.
6. Cek cepat: ketik `http://IP-LAPTOP:5173` di browser HP. Jika terbuka, QR pasti bisa.

Jika IP yang terdeteksi salah (banyak adapter), tentukan manual:
```bash
APP_BASE_URL=http://192.168.1.10:5173 npm run qr
```
Windows PowerShell: `$env:APP_BASE_URL="http://192.168.1.10:5173"; npm run qr`

### Cara B — tunnel HTTPS (tanpa harus satu WiFi, cocok untuk tes Midtrans)
```bash
npx cloudflared tunnel --url http://localhost:5173
# atau: ngrok http 5173
```
Salin URL `https://xxxx.trycloudflare.com`, lalu:
```bash
APP_BASE_URL=https://xxxx.trycloudflare.com npm run qr
```
Isi juga `FRONTEND_URL=https://xxxx.trycloudflare.com` di `server/.env` dan restart server (dipakai untuk redirect setelah bayar).

### Produksi
```bash
APP_BASE_URL=https://domainkamu.com npm run qr
```
Jumlah meja: `TABLES=12 npm run qr`.

QR membawa `table_number` dan `qr_token`, sehingga customer tidak perlu login.

## 6. Midtrans
Frontend mengambil Client Key dari endpoint `/api/public/config` lalu memuat Snap.js saat tombol bayar ditekan. Server menyimpan Server Key di `.env` dan membuat Snap transaction token lewat `midtrans-client`.

Set **Payment Notification URL** di Midtrans Dashboard ke:
```text
https://domainkamu.com/api/payments/notification
```

Untuk testing dari localhost, endpoint notification harus bisa diakses publik (misalnya memakai tunnel). Jangan menaruh Server Key di React/frontend.

### Sinkronisasi status pembayaran (tanpa webhook)

Status pesanan **tidak lagi bergantung pada webhook**. Server menanyakan status langsung ke Midtrans (`server/src/services/paymentSync.js`) lewat tiga jalur:

- halaman customer, setelah Snap selesai/ditutup dan setiap 3 detik selama belum dibayar;
- reconciler di server, tiap 10 detik untuk order yang masih menunggu bayar (3 jam terakhir);
- webhook `/api/payments/notification` (tetap didukung bila URL publik tersedia).

Hasilnya: `UNPAID` → `PAID` (order jadi `NEW`, masuk kasir) atau `UNPAID` → `FAILED` (order jadi `CANCELLED`) dan langsung tampil di admin & kasir. Customer juga bisa menekan **Batalkan Pesanan** untuk pesanan yang belum dibayar.

### Kelola menu

Di **Admin → Menu** ada tombol **Aktifkan/Nonaktifkan** (menu disembunyikan dari customer, data tetap ada) dan **Hapus** (hapus permanen dari database). Riwayat pesanan lama tetap utuh karena `order_items` menyimpan nama & harga sendiri. Saat server start, migrasi otomatis mengubah FK `order_items.menu_item_id` menjadi `ON DELETE SET NULL` (juga tersedia manual di `database/migrations/001_menu_hard_delete.sql`).

Backend memverifikasi `signature_key` dari notification memakai SHA512 sebelum menandai order sebagai `PAID`. Callback browser dari Snap hanya dipakai untuk refresh UI.

## 7. Status order
```text
PENDING_PAYMENT
      ↓ Midtrans settlement/capture accept
NEW  →  PREPARING  →  READY  →  COMPLETED
```

- `NEW`: pesanan baru masuk ke kasir.
- `PREPARING`: kasir sedang mengerjakan; card diberi warna hijau.
- `READY`: pesanan selesai dibuat dan menunggu ditutup.
- `COMPLETED`: selesai dan masuk riwayat.

## 8. File yang sengaja dipisah agar mudah diperbaiki
### Frontend
- `client/src/pages/customer/CustomerPage.jsx` — home/menu/keranjang.
- `client/src/pages/customer/CustomerOrder.jsx` — checkout/payment/status.
- `client/src/pages/admin/*` — semua modul admin.
- `client/src/pages/cashier/CashierPage.jsx` — antrean & riwayat kasir.
- `client/src/components/*` — komponen UI yang bisa diperbaiki terpisah.
- `client/src/styles.css` — seluruh styling.

### Backend
- `server/src/routes/public.js` — QR, menu, order customer.
- `server/src/routes/payment.js` — Midtrans + webhook.
- `server/src/routes/cashier.js` — status pesanan.
- `server/src/routes/admin.js` — menu, kasir, laporan.
- `server/src/routes/auth.js` — login.
- `server/src/config/*` — database/env.

## 9. Fitur yang sudah ada
- Responsive desktop + mobile dari satu React app.
- Customer tanpa login.
- QR per meja.
- Search + category filter.
- Add to cart + quantity controls.
- Cart drawer desktop/mobile.
- Animasi item dan drawer.
- Checkout order.
- Midtrans Snap.
- Webhook verification.
- Socket.IO notification kasir.
- Polling fallback 7 detik untuk kasir.
- Admin dashboard omzet/aktif/menu.
- Admin CRUD menu.
- Admin create/deactivate cashier account.
- Admin order history.
- Admin revenue report harian/7 hari/bulan.
- Cashier order processing + history.

## 10. Catatan produksi
Untuk production, lanjutkan dengan HTTPS, rate-limit, secure HTTP-only cookie untuk auth, upload image ke object storage, proper QR token random per meja, audit log, validation schema, dan monitoring webhook.
