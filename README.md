# AN-NUR MENGABDI — Frontend PWA

Monitoring & dokumentasi pengabdian santri Pondok Pesantren An-Nur.
Frontend statis (HTML/CSS/JS murni, tanpa framework) untuk GitHub Pages. Backend: Google Apps Script REST API.

## Struktur
```
index.html          kerangka halaman
manifest.json, sw.js  PWA (ikon, pasang ke layar utama, cache aset)
css/style.css       sistem desain (teal pesantren + aksen emas, Plus Jakarta Sans)
js/config.js        ← satu-satunya pengaturan: GAS_URL (URL /exec)
js/inti.js          klien API, lapisan data SWR + batch, sesi, router, grafik
js/hal-umum.js      pilih akses, login santri & staf, ganti PIN
js/hal-santri.js    beranda, kirim dokumentasi, kehadiran, profil
js/hal-staf.js      beranda pembimbing, santri, absensi, dokumentasi, laporan
js/hal-admin.js     dashboard, data master, lokasi, program, log
js/app.js           kerangka per peran, boot, PWA
img/                logo & ikon
```

## Pasang
1. Isi `js/config.js` dengan URL Aplikasi Web Apps Script (berakhiran `/exec`).
2. Push folder ini (yang berisi `index.html`) ke repository GitHub publik.
3. Settings → Pages → Deploy from a branch → `main` / `(root)` → Enforce HTTPS.

Panduan lengkap ada di `PANDUAN-INSTALASI.md`.

Setiap rilis: naikkan `VERSI` di `sw.js` dan `?v=` di `index.html`.
