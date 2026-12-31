# myphoto

Photobooth online: foto 5–10x, pilih 3, jadikan strip, simpan ke galeri.

| Bagian | Teknologi |
|---|---|
| Tampilan & animasi | React, Motion, canvas-confetti (Vite) |
| Daftar edisi | Node.js — `api/editions.js` |
| PDF siap cetak | Python + Pillow — `api/print.py` |
| Filter foto | Rust → WebAssembly — `rust/filter.rs` |

## Deploy ke Vercel
**Lewat GitHub:** upload folder ini ke repo baru, lalu di vercel.com pilih *Add New → Project*, import repo, klik *Deploy*.

**Lewat terminal:** `npm i -g vercel`, lalu jalankan `vercel --prod` di folder ini.

## Jalankan di komputer
`npm install` lalu `npm run dev`. API Node/Python hanya hidup lewat `vercel dev`.

## Ubah-ubah
- Desain frame: `src/lib/templates.js`
- Nama/urutan edisi: `api/editions.js`
- Filter: edit `rust/filter.rs`, lalu `npm run build:rust` (butuh Rust + target wasm32). `public/filter.wasm` sudah jadi, jadi Vercel tidak perlu Rust.
- Frame buatan sendiri: PNG transparan 1200×3600. Lubang foto: x=60, y=420 / 1274 / 2128, ukuran 1080×810.
