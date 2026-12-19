# Panduan Instalasi AN-NUR MENGABDI v1.0.0

Sistem Informasi Monitoring & Dokumentasi Pengabdian Santri, Pondok Pesantren An-Nur.

| Bagian | Tempat | Isi |
|---|---|---|
| **Backend** | Google Apps Script (akun Google pesantren) | 10 berkas: `appsscript.json` dan 9 berkas `.gs` |
| **Database** | Google Sheets (dibuat otomatis) | 10 tab: Program, Kelompok, Santri, Pengguna, Penugasan, Lokasi, Dokumentasi, Absensi, Log, Pengaturan |
| **Foto & laporan** | Google Drive (dibuat otomatis) | Foto Dokumentasi, Laporan PDF, Cadangan Database |
| **Frontend (PWA)** | GitHub Pages | isi ZIP `an-nur-mengabdi-frontend-v1.0.0.zip` |

Perkiraan waktu: 45–60 menit. Kerjakan di laptop.

> **Pakai satu akun Google khusus pesantren** (misalnya `annur.mengabdi@gmail.com`). Semua foto disimpan di Drive akun ini. Akun gratis punya 15 GB, cukup untuk ±4 program berdurasi 30 hari. Pantau ruang penyimpanan Drive secara berkala.

---

## A. Backend (Google Apps Script)

### A1. Buat proyek
1. Masuk ke akun Google pesantren, lalu buka https://script.google.com/home/projects/create
2. Ganti judul **Proyek tanpa judul** menjadi `AN-NUR MENGABDI Backend`.

### A2. Tampilkan `appsscript.json`
⚙ **Setelan proyek** → centang **Tampilkan file manifes "appsscript.json" di editor** → kembali ke **Editor**.

### A3. Tempel 10 berkas
Untuk setiap berkas, klik **+** di samping **Berkas** → **Skrip**, ketik namanya (tanpa `.gs`), lalu tempel isinya dan simpan (Ctrl+S). Ada dua pengecualian:
- `appsscript.json` sudah ada. Cukup ganti isinya.
- `Kode.gs` bawaan **diganti namanya** menjadi `Config` (⋮ → Ganti nama), lalu isinya ditimpa dengan isi `Config.gs`.

| No | Berkas | Isi |
|---|---|---|
| 1 | `appsscript.json` | Zona waktu Asia/Jakarta, izin akses, setelan Web App |
| 2 | `Config.gs` | Struktur tabel, peran, pengaturan bawaan, 9 kelompok awal |
| 3 | `Core.gs` | Inti server: REST API, batch, cache 2 lapis, mesin DB, lock, token sesi |
| 4 | `Auth.gs` | Halaman awal, login santri & staf, ganti PIN wajib, boot |
| 5 | `Santri.gs` | Beranda santri, profil & lokasi, unggah foto → absensi otomatis |
| 6 | `Monitor.gs` | Pemantauan kelompok, absensi, koreksi, galeri, foto, ZIP |
| 7 | `Laporan.gs` | Laporan absensi PDF landscape |
| 8 | `Admin.gs` | Dashboard admin, kelola data, akun, lokasi, program, log, ekspor |
| 9 | `Migrasi.gs` | Impor CSV / spreadsheet lama / program sebelumnya (aman diulang) |
| 10 | `Sistem.gs` | `setupAppEnvironment`, pemicu berkala, cadangan, fungsi darurat |

### A4. Jalankan `setupAppEnvironment` sekali
1. Buka `Sistem.gs`, pilih fungsi **setupAppEnvironment**, lalu klik **▷ Jalankan**.
2. Klik **Tinjau izin** → pilih akun → **Lanjutan** → **Buka AN-NUR MENGABDI Backend (tidak aman)** → **Izinkan**. Peringatan ini wajar karena aplikasi dibuat sendiri.
3. Tunggu sampai **Log eksekusi** menulis `✅ Setup selesai`.

Fungsi ini membuat folder Drive, spreadsheet database, program awal (30 hari mulai hari ini), 9 kelompok, akun **Admin Utama**, dan pemicu berkala.

### A5. Catat PIN Admin Utama
Di log akan muncul:
```
🔐 AKUN ADMIN UTAMA (catat sekarang — hanya tampil sekali)
   Nama akun : Admin Utama
   PIN awal  : 6xxxxx
```
**Catat PIN ini sekarang.** PIN wajib diganti saat login pertama. Bila terlanjur hilang, jalankan fungsi `resetPinAdmin` untuk membuat PIN baru.

### A6. Terbitkan sebagai Aplikasi Web
**Deploy** → **Deployment baru** → ⚙ **Aplikasi web**:
- Deskripsi: `v1.0.0`
- Jalankan sebagai: **Saya**
- Yang memiliki akses: **Siapa saja** (bukan "Siapa saja yang memiliki Akun Google")

Klik **Deploy**, lalu salin **URL Aplikasi web** yang berakhiran `/exec`.

> Akses "Siapa saja" diperlukan karena santri tidak memakai akun Google. Data tetap aman: setiap permintaan diperiksa token login dan perannya di server.

### A7. Uji koneksi
Buka URL `/exec` di browser. Harus tampil teks yang diawali `{"ok":true,"success":true`.

---

## B. Frontend (GitHub Pages)

### B1. Ekstrak ZIP
Klik kanan `an-nur-mengabdi-frontend-v1.0.0.zip` → **Extract All**. Buka folder **`an-nur-mengabdi`**. Di dalamnya harus langsung terlihat `index.html` serta folder `css`, `js`, dan `img`. **Folder inilah yang nanti di-`git init`.**

### B2. Isi alamat server
Buka `js/config.js` dengan Notepad, lalu ganti isinya:
```js
window.APP_CONFIG = {
  GAS_URL: 'https://script.google.com/macros/s/ID_DEPLOYMENT_ANDA/exec'
};
```
Simpan.

### B3. Siapkan Git (sekali saja)
Pasang Git dari https://git-scm.com/download/win, lalu buka PowerShell:
```
git config --global user.name "Nama Anda"
git config --global user.email "email-github@anda.com"
```

### B4. Buat repository
Buka https://github.com/new. Beri nama `an-nur-mengabdi`, pilih **Public**, **jangan** centang README, lalu **Create repository**.

### B5. Kirim ke GitHub
Di File Explorer buka folder `an-nur-mengabdi` (yang berisi `index.html`), klik kolom alamat, ketik `powershell`, lalu tekan Enter. Jalankan perintah ini satu per satu:
```
dir
git init
git add .
git commit -m "AN-NUR MENGABDI v1.0.0"
git branch -M main
git remote add origin https://github.com/USERNAME/an-nur-mengabdi.git
git push -u origin main
```
Perintah `dir` harus menampilkan `index.html` sebelum Anda lanjut ke `git init`. Bila diminta password, gunakan **Personal Access Token** (https://github.com/settings/tokens → Generate new token (classic) → centang **repo**). Saat token ditempel, layar memang tidak menampilkan apa pun.

### B6. Aktifkan GitHub Pages
Di repository: **Settings** → **Pages** → Source **Deploy from a branch** → Branch **main** / **(root)** → **Save**. Centang **Enforce HTTPS**. Tunggu 1–2 menit sampai muncul `https://USERNAME.github.io/an-nur-mengabdi/`.

### B7. Memperbarui frontend
```
git add .
git commit -m "Perubahan"
git push
```
Bila tampilan masih versi lama, tekan Ctrl+Shift+R. Saat merilis versi baru, naikkan juga nilai `VERSI` di `sw.js`.

---

## C. Masuk pertama & setelan awal (Admin)

1. Buka alamat GitHub Pages → **Pembimbing / Admin** → pilih **Admin Utama** → masukkan PIN dari langkah A5.
2. **Ganti PIN** menjadi 6 angka baru. Tidak boleh angka sama semua atau deret berurutan.
3. **Program & Pengaturan → Program**: sesuaikan nama, tanggal mulai/selesai, dan **batas kirim harian** (bawaan 21.00 WIB).
4. **Program & Pengaturan → Pengaturan Aplikasi**: isi nama & alamat lembaga untuk kop laporan, lalu atur izin koreksi oleh pembimbing dan izin ganti foto.
5. **Pembimbing & Admin → Tambah Akun**: masukkan nama, nomor HP, dan kelompok bimbingan setiap pembimbing. PIN awal mereka adalah 4 angka terakhir nomor HP, dan wajib diganti saat login pertama.
6. **Data Santri → Impor**: unggah CSV berisi nama, kelompok, dan nomor HP santri (unduh templatnya di jendela impor). Klik **Pindai** dulu, lalu **Jalankan Impor**.
   > **Sangat disarankan mengimpor nomor HP sebelum program dimulai.** Santri yang belum punya nomor HP belum punya PIN, sehingga namanya bisa dipilih orang lain.
7. **Kelompok & Penugasan**: periksa setiap kelompok sudah punya pembimbing.
8. Bagikan alamat aplikasi hanya di lingkungan pesantren.

### Cara santri masuk
**Santri** → pilih kelompok → pilih nama → PIN (4 angka terakhir nomor HP). Santri yang belum punya nomor HP diarahkan melengkapi profil. Setelah nomor disimpan, nomor terkunci dan PIN langsung terbentuk.

### Memasang di HP
- **Android (Chrome):** menu ⋮ → **Instal aplikasi**, atau tombol **Pasang** di halaman awal.
- **iPhone (Safari):** tombol Bagikan → **Tambahkan ke Layar Utama**.

---

## D. Impor data lama & pindah program (migrasi aman)

Menu **Data Santri → Impor** punya tiga sumber:

| Sumber | Kegunaan |
|---|---|
| **Berkas CSV** | Data santri, pembimbing, atau lokasi dari Excel (Simpan Sebagai → CSV). Kolom dibaca berdasarkan nama header, misalnya `nama`, `kelompok`, `no_hp`, `desa`, `nama_tpa`. |
| **Spreadsheet lama** | Tempel URL Google Sheets lama. Spreadsheet ini **hanya dibaca, tidak pernah diubah**. Tab yang dikenali: `Santri` (atau tab pertama), `Pembimbing`, `Lokasi`. |
| **Program sebelumnya** | Menyalin santri aktif dari angkatan lalu ke program baru. |

Aturan keamanan impor:
- **Pindai** hanya menghitung (ditambah, diperbarui, dilewati) dan tidak menulis apa pun.
- Impor **aman diulang**. Data dicocokkan berdasarkan nama + kelompok (santri), nomor HP (pembimbing), dan desa + nama TPA (lokasi), sehingga tidak ada data dobel.
- Data yang sudah ada tidak ditimpa kecuali opsi **Timpa** dinyalakan.
- Nomor HP `62…` atau `8…` dinormalkan menjadi `08…`.

Untuk angkatan baru: **Program Baru** (kelompok ikut tersalin) → aktifkan → **Impor → Program sebelumnya** atau impor CSV santri baru. Program lama tetap bisa dibuka lewat pilihan program di bilah atas.

---

## E. Keamanan & rahasia

| Disimpan otomatis di Script Properties | Keterangan |
|---|---|
| `SESSION_SECRET` | Kunci tanda tangan token sesi (dibuat setup, tidak pernah ditimpa) |
| `PIN_SALT` | Garam hash PIN. **Jangan dihapus**: semua PIN menjadi tidak valid |
| `SPREADSHEET_ID`, `ROOT_FOLDER_ID`, `FOLDER_FOTO`, `FOLDER_LAPORAN`, `FOLDER_CADANGAN` | ID database & folder |

- PIN disimpan sebagai hash (HMAC-SHA256 berulang + garam), tidak pernah sebagai teks biasa.
- Salah PIN 5 kali → akun terkunci 15 menit dan tercatat di Log. Admin bisa membuka kunci lebih awal.
- Satu-satunya nilai di frontend adalah URL `/exec`, yang memang bukan rahasia.
- **Jangan membagikan** spreadsheet database atau proyek Apps Script ke orang lain. Siapa pun yang punya akses edit proyek bisa melihat Script Properties.
- Folder foto tidak dibagikan publik. Foto hanya bisa dilihat lewat aplikasi setelah hak aksesnya diperiksa.

Fungsi darurat (jalankan dari editor Apps Script):

| Fungsi | Kapan dipakai |
|---|---|
| `resetPinAdmin` | Lupa PIN Admin Utama |
| `rotasiSecretSesi` | Curiga ada sesi bocor. Semua pengguna harus login ulang |
| `bersihkanCache` | Setelah mengedit data langsung di Google Sheets |
| `cadanganMingguan` | Membuat cadangan database sekarang juga |

---

## F. Performa

Aplikasi memakai pola **gas-scale-turbo2**:
- Tabel dibaca sekali lalu disimpan di cache berversi. Setiap penulisan langsung memperbarui cache, sehingga data baru langsung terlihat.
- Beberapa permintaan baca digabung menjadi satu panggilan (batch).
- Menu yang pernah dibuka tampil seketika dari cache peramban, lalu disegarkan diam-diam di latar.
- Login langsung ke beranda dalam satu panggilan. Memuat ulang halaman (F5) tidak menunggu server.
- Pemicu tiap 10 menit menjaga cache tetap terisi.
- Foto dikompres di HP (±300–600 KB) sebelum dikirim. Bila server sibuk saat jam ramai, unggahan dicoba ulang otomatis tanpa risiko tercatat dua kali.

Hasil uji (simulator, latensi 300 ms per panggilan): kembali ke menu yang pernah dibuka ±70 ms tanpa panggilan, F5 ±150 ms, simpan 1 baris = 0 baca + 2 tulis Sheets.

> Data yang diedit langsung di Google Sheets baru terlihat di aplikasi setelah maksimal 1 jam, atau segera setelah `bersihkanCache` dijalankan.

---

## G. Mengubah kode backend
**Deploy** → **Kelola deployment** → ✏ → **Versi: Versi baru** → **Deploy**. URL `/exec` tetap sama.

---

## H. Masalah umum

| Gejala | Solusi |
|---|---|
| "Konfigurasi belum lengkap" | `js/config.js` masih berisi contoh. Isi URL `/exec`, lalu `git add . && git commit -m "config" && git push` |
| "Server membalas tidak valid" | URL harus berakhiran `/exec` dan akses deployment **Siapa saja** |
| Situs GitHub Pages 404 | Repository harus berisi `index.html` di root (bukan di dalam folder lain). Lihat langkah B5 |
| "…is not defined" saat menjalankan setup | Ada berkas yang belum ditempel atau disimpan (A3) |
| Santri "Akun dikunci sementara" | Tunggu 15 menit, atau Admin membuka kunci di detail santri |
| Pembimbing lupa PIN | Admin → Pembimbing & Admin → **Reset PIN** |
| Unggahan "Server sibuk" saat jam ramai | Normal. Aplikasi mencoba ulang otomatis hingga 3 kali |
| Unggahan ditolak setelah jam batas | Sesuai aturan. Ubah batas di Program bila perlu |
| Tampilan versi lama | Ctrl+Shift+R, atau tutup aplikasi di HP lalu buka lagi |
| Ruang Drive hampir penuh | Pindahkan folder foto program lama ke penyimpanan lain setelah diarsipkan |

---

## I. Batasan versi 1
- Tidak ada notifikasi email/WhatsApp otomatis (tombol WhatsApp di daftar "belum kirim" membuka chat manual).
- Tidak ada unggahan offline. Unggah foto membutuhkan internet.
- Satu foto per santri per hari. Mengirim ulang mengganti foto sebelumnya bila diizinkan.
- Sesi lama tidak ikut saat pindah perangkat. Cukup login ulang.
