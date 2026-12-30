/* AN-NUR MENGABDI — sertifikat.js
 * Sertifikat partisipasi santri & pembimbing: digambar di perangkat (canvas, A4 mendatar)
 * lalu dibungkus jadi PDF tanpa pustaka luar. Keaslian dicek lewat kode verifikasi (server). */
(function (W) {
  'use strict';
  var A = W.AN;
  var LW = 1123, LH = 794;                                  // satuan rancangan (A4 mendatar @96dpi)
  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var SERIF = "Georgia, 'Times New Roman', 'Noto Serif', serif", SANS = "'Plus Jakarta Sans', system-ui, sans-serif";
  function tglPanjang(t) { if (!t) return ''; var p = String(t).split('-'); return (+p[2]) + ' ' + BULAN[+p[1] - 1] + ' ' + p[0]; }
  function tautanCek(kode) { return location.origin + location.pathname.replace(/index\.html$/, '') + '#/cek-sertifikat?kode=' + kode; }

  var _logo = null;
  function logo() {
    if (_logo) return _logo;
    _logo = new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = './img/logo.png'; });
    return _logo;
  }
  function siapFont() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all(['800 40px "Plus Jakarta Sans"', '700 20px "Plus Jakarta Sans"', '500 16px "Plus Jakarta Sans"', 'italic 400 14px "Plus Jakarta Sans"'].map(function (f) { return document.fonts.load(f).catch(function () { }); }));
  }

  function bungkus(g, teks, lebar) {
    var kata = String(teks).split(/\s+/), baris = [], kini = '';
    kata.forEach(function (k) { var coba = kini ? kini + ' ' + k : k; if (g.measureText(coba).width > lebar && kini) { baris.push(kini); kini = k; } else kini = coba; });
    if (kini) baris.push(kini);
    return baris;
  }
  function spasi(g, teks, x, y, jarak) {               // teks dengan jarak huruf, rata tengah di x
    var lebar = 0, ch = Array.from(teks); ch.forEach(function (c) { lebar += g.measureText(c).width + jarak; }); lebar -= jarak;
    var cx = x - lebar / 2, ta = g.textAlign; g.textAlign = 'left';
    ch.forEach(function (c) { g.fillText(c, cx, y); cx += g.measureText(c).width + jarak; });
    g.textAlign = ta; return lebar;
  }
  function bintang(g, x, y, r, warna) {                // bintang segi delapan (dua persegi diputar)
    g.save(); g.translate(x, y); g.fillStyle = warna;
    [0, Math.PI / 4].forEach(function (a) { g.save(); g.rotate(a); g.fillRect(-r * 0.71, -r * 0.71, r * 1.42, r * 1.42); g.restore(); });
    g.fillStyle = '#FFFDF7'; g.beginPath(); g.arc(0, 0, r * 0.42, 0, Math.PI * 2); g.fill();
    g.fillStyle = warna; g.beginPath(); g.arc(0, 0, r * 0.2, 0, Math.PI * 2); g.fill(); g.restore();
  }
  function pil(g, teks, x, y, isi, garis, warnaTeks) {
    g.font = '700 14px ' + SANS; var w = g.measureText(teks).width + 36, h = 32;
    g.fillStyle = isi; g.strokeStyle = garis; g.lineWidth = 1.4; g.beginPath();
    if (g.roundRect) g.roundRect(x - w / 2, y - h / 2, w, h, h / 2); else g.rect(x - w / 2, y - h / 2, w, h);
    g.fill(); g.stroke(); g.fillStyle = warnaTeks; g.textBaseline = 'middle'; g.fillText(teks, x, y + 1); g.textBaseline = 'alphabetic';
  }

  /** QR (pustaka qrcode-generator, MIT) digambar langsung ke canvas — tajam di PDF */
  function qr(g, teks, x, y, ukuran) {
    g.fillStyle = '#FFFFFF'; g.fillRect(x - 8, y - 8, ukuran + 16, ukuran + 16);
    if (!W.qrcode) { g.strokeStyle = '#CBD5E1'; g.strokeRect(x, y, ukuran, ukuran); return; }
    var q = W.qrcode(0, 'M'); q.addData(teks); q.make();
    var n = q.getModuleCount(), c = ukuran / n;
    g.fillStyle = '#0B3B37';
    for (var r = 0; r < n; r++) for (var k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect(x + k * c, y + r * c, c + 0.35, c + 0.35);
  }

  /** Gambar satu sertifikat ke canvas (lebar px). */
  function gambar(canvas, item, dasar, img) {
    var s = canvas.width / LW, g = canvas.getContext('2d');
    g.setTransform(s, 0, 0, s, 0, 0); g.textAlign = 'center';
    g.fillStyle = '#FFFDF7'; g.fillRect(0, 0, LW, LH);
    if (img) { g.globalAlpha = 0.045; g.drawImage(img, LW / 2 - 230, LH / 2 - 210, 460, 460); g.globalAlpha = 1; }
    // bingkai
    g.strokeStyle = '#0F766E'; g.lineWidth = 12; g.strokeRect(22, 22, LW - 44, LH - 44);
    g.strokeStyle = '#D4A017'; g.lineWidth = 2.2; g.strokeRect(38, 38, LW - 76, LH - 76);
    g.lineWidth = 0.8; g.strokeRect(45, 45, LW - 90, LH - 90);
    [[62, 62], [LW - 62, 62], [62, LH - 62], [LW - 62, LH - 62]].forEach(function (p) { bintang(g, p[0], p[1], 15, '#D4A017'); });
    // kepala
    if (img) g.drawImage(img, LW / 2 - 36, 58, 72, 72);
    g.fillStyle = '#134E4A'; g.font = '700 15px ' + SANS; spasi(g, String(dasar.lembaga || '').toUpperCase(), LW / 2, 150, 2.2);
    if (dasar.alamat) { g.fillStyle = '#64748B'; g.font = '500 12px ' + SANS; g.fillText(dasar.alamat, LW / 2, 168); }
    g.fillStyle = '#0F766E'; g.font = '700 54px ' + SERIF; spasi(g, 'SERTIFIKAT', LW / 2, 226, 10);
    var sub = item.peran === 'santri' ? 'PENGHARGAAN PENGABDIAN SANTRI' : item.peran === 'tpa' ? 'PENGHARGAAN MITRA PENGABDIAN' : 'PENGHARGAAN PEMBIMBING PENGABDIAN';
    g.fillStyle = '#B8860B'; g.font = '700 13.5px ' + SANS; var ws = spasi(g, sub, LW / 2, 256, 4.2);
    g.strokeStyle = '#D4A017'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(LW / 2 - ws / 2 - 70, 251); g.lineTo(LW / 2 - ws / 2 - 16, 251); g.moveTo(LW / 2 + ws / 2 + 16, 251); g.lineTo(LW / 2 + ws / 2 + 70, 251); g.stroke();
    // penerima
    g.fillStyle = '#475569'; g.font = '500 16px ' + SANS; g.fillText('Diberikan kepada', LW / 2, 298);
    var uk = 46; g.font = '800 ' + uk + 'px ' + SANS; while (g.measureText(item.nama).width > 800 && uk > 26) { uk -= 2; g.font = '800 ' + uk + 'px ' + SANS; }
    g.fillStyle = '#134E4A'; g.fillText(item.nama, LW / 2, 348);
    var wn = Math.min(760, Math.max(360, g.measureText(item.nama).width + 60));
    g.strokeStyle = '#D4A017'; g.lineWidth = 2; g.beginPath(); g.moveTo(LW / 2 - wn / 2, 364); g.lineTo(LW / 2 + wn / 2, 364); g.stroke();
    g.fillStyle = '#0F766E'; g.font = '700 16px ' + SANS;
    g.fillText(item.peran === 'santri' ? 'Santri Mengabdi · Kelompok ' + item.kelompok : item.peran === 'tpa' ? [item.desa ? 'Desa ' + item.desa : '', item.kecamatan ? 'Kec. ' + item.kecamatan : '', item.pengelola ? 'Pengelola: ' + item.pengelola : ''].filter(Boolean).join(' · ') : 'Pembimbing' + (item.kelompok ? ' · Kelompok ' + item.kelompok : ''), LW / 2, 392);
    // isi
    var p = dasar.program, periode = tglPanjang(item.mulai || p.mulai) + ' – ' + tglPanjang(item.sampai || p.selesai), isi;
    if (item.peran === 'santri') isi = 'Atas partisipasi dan pengabdiannya dalam program ' + p.nama + (item.lokasi ? ' di ' + item.lokasi : '') + ', pada ' + periode + ', dengan kehadiran ' + item.hadir + ' dari ' + item.hari + ' hari' + (item.izin ? ' (' + item.izin + ' hari izin/libur)' : '') + '.';
    else if (item.peran === 'tpa') isi = 'Atas kesediaan, kerja sama, dan dukungannya sebagai tempat pengabdian santri ' + (dasar.lembaga || 'Pondok Pesantren An-Nur') + ' dalam program ' + p.nama + ', pada ' + periode + ', dengan menerima ' + item.santri + ' santri mengabdi' + (item.kelompok ? ' dari kelompok ' + item.kelompok : '') + '.';
    else isi = 'Atas dedikasi dan keikhlasannya membimbing ' + item.santri + ' santri dalam program ' + p.nama + ', pada ' + periode + '.';
    g.fillStyle = '#1F2937'; g.font = '400 16px ' + SANS;
    var bar = bungkus(g, isi, 820), y = 426; bar.forEach(function (b) { g.fillText(b, LW / 2, y); y += 24; });
    // predikat / penghargaan
    var lencana = item.peran === 'santri' ? 'Predikat: ' + item.predikat + ' · Kehadiran ' + item.persen + '%'
      : item.peran === 'tpa' ? 'Mitra Pengabdian · ' + item.santri + ' santri mengabdi'
      : item.peringkatKegiatan && item.peringkatKegiatan <= 3 ? (item.peringkatKegiatan === 1 ? 'Pembimbing Teraktif Selama Kegiatan' : 'Peringkat ' + item.peringkatKegiatan + ' Pembimbing Teraktif Selama Kegiatan')
      : item.juara ? 'Pembimbing Teraktif · ' + item.juara + '× juara harian' : item.top3 ? 'Pembimbing Teraktif · ' + item.top3 + '× masuk 3 besar' : '';
    y += 8; if (lencana) { pil(g, lencana, LW / 2, y + 4, '#FEF3C7', '#D4A017', '#92400E'); y += 40; }
    g.fillStyle = '#475569'; g.font = 'italic 400 13.5px ' + SANS; g.fillText('Semoga menjadi amal jariyah dan keberkahan ilmu. Barakallahu fiikum.', LW / 2, y + 8);
    // tanda tangan digital: QR berisi tautan cek keaslian + penanda tangan
    var ttd = (dasar.ttd || []).slice(0, 2), yT = 584, tempat = (dasar.alamat ? dasar.alamat.split(',')[0] + ', ' : '') + tglPanjang(dasar.terbit);
    if (!ttd.length) ttd = [{ nama: '', jabatan: 'Pengasuh Pondok Pesantren' }];
    var posX = ttd.length === 2 ? [LW / 2 + 250, LW / 2 - 250] : [LW / 2 + 250];   // penanda tangan 1 di kanan
    g.fillStyle = '#1F2937'; g.font = '500 13.5px ' + SANS; g.fillText(tempat, posX[0], yT);
    ttd.forEach(function (t, i) {
      var x = posX[i];
      g.fillStyle = '#475569'; g.font = '500 13.5px ' + SANS; g.fillText(t.jabatan || '', x, yT + 20);
      qr(g, tautanCek(item.kode) + '&ttd=' + (i + 1), x - 37, yT + 29, 74);
      g.fillStyle = '#134E4A'; g.font = '700 15px ' + SANS; g.fillText(t.nama || '(..............................)', x, yT + 122);
      g.fillStyle = '#94A3B8'; g.font = 'italic 400 10px ' + SANS; g.fillText('Tanda tangan elektronik · pindai untuk verifikasi', x, yT + 136);
    });
    g.setTransform(1, 0, 0, 1, 0, 0);
    return canvas;
  }

  /* ---------- PDF sederhana: satu gambar JPEG per halaman A4 mendatar ---------- */
  function keBytes(dataUrl) { var b = atob(dataUrl.split(',')[1]), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function pdf(halaman) {                                   // halaman: [{ jpeg: Uint8Array, w, h }]
    var enc = new TextEncoder(), bagian = [], posisi = 0, offset = [];
    var tulis = function (x) { var u = typeof x === 'string' ? enc.encode(x) : x; bagian.push(u); posisi += u.length; };
    var obj = function (n, isi) { offset[n] = posisi; tulis(n + ' 0 obj\n'); isi(); tulis('\nendobj\n'); };
    var PW = 842, PH = 595, n = halaman.length, kids = [];
    for (var i = 0; i < n; i++) kids.push((3 + i * 3) + ' 0 R');
    tulis('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    obj(1, function () { tulis('<< /Type /Catalog /Pages 2 0 R >>'); });
    obj(2, function () { tulis('<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + n + ' >>'); });
    halaman.forEach(function (h, i) {
      var p = 3 + i * 3, c = p + 1, im = p + 2, isi = 'q ' + PW + ' 0 0 ' + PH + ' 0 0 cm /Im' + i + ' Do Q';
      obj(p, function () { tulis('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + PW + ' ' + PH + '] /Resources << /XObject << /Im' + i + ' ' + im + ' 0 R >> >> /Contents ' + c + ' 0 R >>'); });
      obj(c, function () { tulis('<< /Length ' + isi.length + ' >>\nstream\n' + isi + '\nendstream'); });
      obj(im, function () { tulis('<< /Type /XObject /Subtype /Image /Width ' + h.w + ' /Height ' + h.h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + h.jpeg.length + ' >>\nstream\n'); tulis(h.jpeg); tulis('\nendstream'); });
    });
    var total = 3 + n * 3, xref = posisi, baris = '0000000000 65535 f \n';
    for (var k = 1; k < total; k++) baris += ('0000000000' + offset[k]).slice(-10) + ' 00000 n \n';
    tulis('xref\n0 ' + total + '\n' + baris + 'trailer\n<< /Size ' + total + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF');
    return new Blob(bagian, { type: 'application/pdf' });
  }
  function unduhBlob(blob, nama) {
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = nama; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 8000);
  }
  function namaBerkas(t) { return String(t).replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '_'); }

  var Sertifikat = {
    /** Pratinjau kecil ke elemen <canvas> */
    pratinjau: function (canvas, item, dasar) {
      return Promise.all([logo(), siapFont()]).then(function (r) { canvas.width = canvas.width || 1123; canvas.height = Math.round(canvas.width * LH / LW); gambar(canvas, item, dasar, r[0]); });
    },
    /** Buat & unduh PDF untuk daftar item (satu atau banyak halaman) */
    buatPdf: function (dasar, items, namaFile, kemajuan) {
      return Promise.all([logo(), siapFont()]).then(function (r) {
        var cv = document.createElement('canvas'); cv.width = 2339; cv.height = 1654;
        var hal = [], i = 0;
        return new Promise(function (selesai, gagal) {
          (function satu() {
            try {
              if (i >= items.length) { var blob = pdf(hal); unduhBlob(blob, namaFile); selesai({ jumlah: hal.length, kb: Math.round(blob.size / 1024) }); return; }
              gambar(cv, items[i], dasar, r[0]);
              hal.push({ jpeg: keBytes(cv.toDataURL('image/jpeg', 0.84)), w: cv.width, h: cv.height });
              i++; if (kemajuan) kemajuan(i, items.length);
              setTimeout(satu, 0);                       // beri napas agar layar tetap responsif
            } catch (e) { gagal(e); }
          })();
        });
      });
    },
    /** Ambil data dari server lalu unduh */
    unduh: function (param, opsi) {
      opsi = opsi || {};
      return A.API.panggil('sertifikat.data', param, { batasMs: 120000 }).then(function (d) {
        if (d.tertutup) throw new A.ApiError('TERTUTUP', 'Sertifikat belum dibuka oleh admin.');
        var items = d.items.filter(function (x) { return x.layak; });
        if (!items.length) throw new A.ApiError('KOSONG', d.items.length ? d.items[0].alasan || 'Belum memenuhi syarat sertifikat.' : 'Tidak ada sertifikat untuk diunduh.');
        var nama = 'Sertifikat_' + namaBerkas(opsi.nama || (items.length === 1 ? items[0].nama : 'Santri')) + '.pdf';
        return Sertifikat.buatPdf(d, items, nama, opsi.kemajuan).then(function (h) {
          A.API.panggil('sertifikat.catat', { kode: items[0].kode, ket: h.jumlah + ' sertifikat · ' + nama }, { diam: true }).catch(function () { });
          return Object.assign(h, { nama: nama, dilewati: d.items.length - items.length });
        });
      });
    },
    tglPanjang: tglPanjang
  };

  /* =================== Antarmuka =================== */
  var esc = A.esc, ik = A.ik, UI = A.UI, Q = A.Q, $ = A.$;
  function App() { return W.App; }
  function unduhDari(d, items, nama, btn) {
    var layak = items.filter(function (x) { return x.layak; });
    if (!layak.length) { UI.toast('Belum ada yang memenuhi syarat sertifikat.'); return Promise.resolve(); }
    var label = btn ? btn.innerHTML : '';
    if (btn) { btn.disabled = true; btn.innerHTML = 'Menyiapkan…'; }
    return Sertifikat.buatPdf(d, layak, 'Sertifikat_' + namaBerkas(nama || layak[0].nama) + '.pdf', function (i, n) { if (btn && n > 1) btn.innerHTML = 'Menggambar ' + i + '/' + n + '…'; })
      .then(function (h) {
        A.API.panggil('sertifikat.catat', { kode: layak[0].kode, ket: h.jumlah + ' sertifikat · ' + (nama || layak[0].nama) }, { diam: true }).catch(function () { });
        UI.toast(h.jumlah > 1 ? h.jumlah + ' sertifikat diunduh dalam 1 PDF.' : 'Sertifikat diunduh.');
      }).catch(function (e) { UI.galat(e); })
      .then(function () { if (btn) { btn.disabled = false; btn.innerHTML = label; } });
  }
  function pratinjauHtml(id) { return '<div class="sert-pratinjau"><canvas id="' + id + '" width="900" aria-label="Pratinjau sertifikat"></canvas></div>'; }
  function lencanaPredikat(x) {
    if (!x.layak) return '<span class="lencana l-belum">Belum memenuhi</span>';
    return '<span class="lencana l-garis-emas">' + esc(x.predikat) + '</span>';
  }

  /** Kartu di Profil santri */
  Sertifikat.kartuSantri = function (wadah, ctx) {
    if (!wadah) return;
    Q('sertifikat.data', {}).then(function (d) {
      if (ctx && ctx.basi()) return;
      var x = d.items && d.items[0];
      if (d.tertutup) { wadah.innerHTML = '<div class="kartu tumpuk"><h3>' + ik('piala') + ' Sertifikat Pengabdian</h3><p class="redup" style="margin:0">Sertifikat akan bisa diunduh di sini setelah dibuka oleh panitia, biasanya di akhir program.</p></div>'; return; }
      if (!x) { wadah.innerHTML = ''; return; }
      wadah.innerHTML = '<div class="kartu tumpuk sert-kartu"><div class="baris antara"><h3>' + ik('piala') + ' Sertifikat Pengabdian</h3>' + lencanaPredikat(x) + '</div>' +
        (x.layak ? pratinjauHtml('sertCv') + '<div class="kecil redup">Kehadiran ' + x.hadir + ' dari ' + x.hari + ' hari (' + x.persen + '%) · No. ' + esc(x.kode) + '</div><button class="btn besar penuh" id="unduhSert">' + ik('unduh') + 'Unduh Sertifikat (PDF)</button>'
          : '<div class="catatan emas">' + ik('awas') + '<div>' + esc(x.alasan) + '</div></div>') + '</div>';
      var cv = $('#sertCv', wadah); if (cv) Sertifikat.pratinjau(cv, x, d);
      var b = $('#unduhSert', wadah); if (b) b.onclick = function () { unduhDari(d, [x], x.nama, b); };
    }).catch(function () { wadah.innerHTML = ''; });
  };

  /** Halaman Sertifikat untuk pembimbing & admin */
  function halaman(peran, id) {
    var admin = peran === 'admin';
    A.Router.daftar(id, { peran: [peran], judul: 'Sertifikat', kerangka: 'kartu',
      muat: function () { return []; },
      render: function (ctx) {
        var hs = A.HST[id] = A.HST[id] || { tab: admin ? 'santri' : 'saya' };
        var daftarKel = App().daftarKelompok(), kel = hs.kel || App().kelompok() || (daftarKel[0] && daftarKel[0].id) || '';
        if (!daftarKel.some(function (k) { return k.id === kel; })) kel = daftarKel[0] ? daftarKel[0].id : '';
        var param = hs.tab === 'saya' ? {} : hs.tab === 'pembimbing' ? { pembimbing: 'semua' } : hs.tab === 'tpa' ? { tpa: 1 } : { kelompok_id: kel };
        if (admin) param = App().pp(param);
        var ambil = hs.tab === 'santri' && !kel ? Promise.resolve({ items: [], kosongKel: true }) : Q('sertifikat.data', param);
        return ambil.then(function (d) {
          if (ctx.basi()) return;
          var tabs = (admin ? [] : [['saya', 'Sertifikat saya']]).concat([['santri', 'Santri'], admin ? ['pembimbing', 'Pembimbing'] : null, ['tpa', 'TPA/TPQ']]).filter(Boolean);
          var items = d.items || [], layak = items.filter(function (x) { return x.layak; }).length, isi;
          var status = admin ? '<div class="catatan ' + (d.buka ? 'hijau' : 'emas') + '">' + ik(d.buka ? 'cek' : 'gembok') + '<div>' + (d.buka ? 'Santri & pembimbing <b>sudah bisa</b> mengunduh sertifikatnya sendiri.' : 'Sertifikat <b>belum dibuka</b> untuk santri & pembimbing. Hanya admin yang bisa mengunduh.') +
            ' <a href="#/a/program" id="keAtur">Atur di Pengaturan</a></div></div>' : '';
          if (d.tertutup) isi = '<div class="kosong">' + ik('gembok') + '<b>Sertifikat belum dibuka</b><p>Panitia akan membuka unduhan sertifikat, biasanya di akhir program.</p></div>';
          else if (hs.tab === 'saya') {
            var x = items[0];
            isi = x ? '<div class="kartu tumpuk sert-kartu"><div class="baris antara"><h3>' + esc(x.nama) + '</h3>' + (x.juara ? '<span class="lencana l-garis-emas">' + ik('piala') + ' ' + x.juara + '× juara harian</span>' : '') + '</div>' +
              (x.layak ? pratinjauHtml('sertCv') + '<div class="kecil redup">' + x.santri + ' santri dibimbing · ' + x.foto + ' foto diverifikasi · No. ' + esc(x.kode) + '</div><button class="btn besar penuh" data-unduh-saya>' + ik('unduh') + 'Unduh Sertifikat Saya (PDF)</button>'
                : '<div class="catatan emas">' + ik('awas') + '<div>' + esc(x.alasan) + '</div></div>') + '</div>' : '';
          } else {
            var pilih = hs.tab === 'santri' && daftarKel.length ? '<label class="pil-prog">' + ik('lapis') + '<select id="sKel" aria-label="Pilih kelompok">' + daftarKel.map(function (k) { return '<option value="' + k.id + '"' + (k.id === kel ? ' selected' : '') + '>' + esc(k.nama) + '</option>'; }).join('') + '</select>' + ik('bawah') + '</label>' : '';
            isi = '<div class="kartu"><div class="kartu-h"><h3>' + (hs.tab === 'santri' ? 'Santri' : hs.tab === 'tpa' ? 'TPA/TPQ mitra' : 'Pembimbing') + ' <span class="redup">· ' + layak + ' dari ' + items.length + ' layak</span></h3><div class="baris" style="gap:8px">' + pilih +
              (layak ? '<button class="btn kecil" data-unduh-semua>' + ik('unduh') + 'Unduh semua (1 PDF)</button>' : '') + '</div></div>' +
              (items.length ? '<div class="daftar">' + items.map(function (x, i) {
                var info = x.peran === 'tpa' ? esc([x.jenis, x.desa ? 'Desa ' + x.desa : ''].filter(Boolean).join(' · ')) + ' · ' + x.santri + ' santri mengabdi' + (x.kelompok ? ' · ' + esc(x.kelompok) : '') : x.peran === 'santri' ? 'Hadir ' + x.hadir + '/' + x.hari + ' hari · ' + x.persen + '%' + (x.lokasi ? ' · ' + esc(x.lokasi) : '') : esc(x.kelompok || '-') + ' · ' + x.santri + ' santri · ' + x.foto + ' foto diverifikasi' + (x.juara ? ' · ' + x.juara + '× juara' : '');
                return '<div class="item"><div class="avatar kecil">' + esc(A.inisial(x.nama)) + '</div><div class="isi"><b>' + esc(x.nama) + '</b><small>' + info + '</small></div>' + (x.peran === 'santri' ? lencanaPredikat(x) : '') +
                  '<button class="btn ikon" data-lihat="' + i + '" aria-label="Pratinjau ' + esc(x.nama) + '"' + (x.layak ? '' : ' disabled') + '>' + ik('mata') + '</button><button class="btn ikon" data-unduh="' + i + '" aria-label="Unduh sertifikat ' + esc(x.nama) + '"' + (x.layak ? '' : ' disabled title="' + esc(x.alasan) + '"') + '>' + ik('unduh') + '</button></div>';
              }).join('') + '</div>' : '<div class="kosong">' + ik('orang2') + '<b>Belum ada data</b><p>' + (d.kosongKel ? 'Belum ada kelompok pada program ini.' : 'Tidak ada ' + (hs.tab === 'santri' ? 'santri aktif di kelompok ini.' : hs.tab === 'tpa' ? 'TPA/TPQ yang ditempati santri.' : 'pembimbing yang ditugaskan.')) + '</p></div>') + '</div>';
          }
          if (hs.tab === 'tpa' && !d.tertutup) {
            var ti = d.tpaInfo, diag;
            if (!d.fiturTpa) diag = '<div class="catatan merah">' + ik('awas') + '<div><b>Server Apps Script belum diperbarui.</b> Sertifikat TPA/TPQ butuh <b>Sertifikat.gs versi 1.11 ke atas</b>. Ganti isi Sertifikat.gs di Apps Script, lalu <b>Deploy → Kelola deployment → Versi baru</b>.</div></div>';
            else if (!ti.lokasi) diag = '<div class="catatan emas">' + ik('info') + '<div><b>Belum ada data TPA/TPQ.</b> Tambahkan lokasi di menu <b>Lokasi</b>, atau minta santri memilih/mengajukan TPA dari Profil.</div></div>';
            else if (!layak && ti.santri) diag = '<div class="catatan emas">' + ik('info') + '<div><b>' + ti.tanpaLokasi + ' dari ' + ti.santri + ' santri belum memilih lokasi TPA/TPQ.</b> Sertifikat TPA bisa dicetak setelah ada santri yang memilih TPA tersebut di <b>Profil</b> (atau diisi admin lewat <b>Data Santri → Ubah</b>).</div></div>';
            else if (ti.tanpaLokasi) diag = '<div class="catatan">' + ik('info') + '<div>' + ti.tanpaLokasi + ' santri belum memilih lokasi TPA/TPQ, jadi belum terhitung.</div></div>';
            if (diag) isi = diag + isi;
          }
          ctx.el.innerHTML = A.judulHal('Sertifikat Partisipasi', 'Sertifikat PDF siap cetak dengan nomor verifikasi keaslian.') + status +
            (tabs.length > 1 ? '<div class="tab-garis">' + tabs.map(function (t) { return '<button data-tab="' + t[0] + '" class="' + (hs.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>' : '') + isi;
          ctx.on('click', '[data-tab]', function (e, t) { hs.tab = t.dataset.tab; ctx.segar(); });
          var sk = $('#sKel', ctx.el); if (sk) sk.onchange = function () { hs.kel = sk.value; ctx.segar(); };
          ctx.on('click', '#keAtur', function () { A.HST['a/program'] = Object.assign(A.HST['a/program'] || {}, { tab: 'atur' }); });
          ctx.on('click', '[data-unduh-saya]', function (e, b) { unduhDari(d, items, items[0].nama, b); });
          ctx.on('click', '[data-unduh]', function (e, b) { var x = items[+b.dataset.unduh]; unduhDari(d, [x], x.nama, b); });
          ctx.on('click', '[data-unduh-semua]', function (e, b) {
            var nama = hs.tab === 'pembimbing' ? 'Pembimbing' : hs.tab === 'tpa' ? 'TPA_TPQ' : 'Kelompok ' + ((daftarKel.filter(function (k) { return k.id === kel; })[0] || {}).nama || '');
            unduhDari(d, items, nama, b);
          });
          ctx.on('click', '[data-lihat]', function (e, b) {
            var x = items[+b.dataset.lihat];
            UI.modal({ judul: 'Pratinjau sertifikat', html: pratinjauHtml('cvModal'), kaki: '<button class="btn garis" data-tutup>Tutup</button><button class="btn" data-ok>' + ik('unduh') + 'Unduh PDF</button>',
              siap: function (m) { Sertifikat.pratinjau($('#cvModal', m.el), x, d); $('[data-ok]', m.el).onclick = function (ev) { unduhDari(d, [x], x.nama, ev.currentTarget); }; } });
          });
          ctx.nanti(function () { var cv = $('#sertCv', ctx.el); if (cv && items[0]) Sertifikat.pratinjau(cv, items[0], d); });
        });
      } });
  }
  halaman('pembimbing', 'p/sertifikat');
  halaman('admin', 'a/sertifikat');

  /** Halaman publik: cek keaslian sertifikat */
  A.Router.daftar('cek-sertifikat', { tanpaShell: true, judul: 'Cek Sertifikat', render: function (ctx) {
    var kode = String(ctx.q.kode || '').toUpperCase(), ttdKe = +ctx.q.ttd || 0;
    function tulis(h) {
      ctx.el.innerHTML = '<div class="layar"><div class="kartu tumpuk sert-cek"><div class="tengah"><img src="./img/logo.png" alt="" width="64" height="64"><h2 style="margin:8px 0 2px">Cek Keaslian Sertifikat</h2><p class="redup" style="margin:0">AN-NUR MENGABDI</p></div>' +
        '<form id="fCek" class="baris" style="gap:8px"><input class="masukan" id="kode" placeholder="XXXX-XXXX-XXXX" value="' + esc(kode) + '" autocomplete="off" spellcheck="false" style="text-transform:uppercase;flex:1"><button class="btn" type="submit">Cek</button></form>' +
        (h === null ? '' : h.valid ? '<div class="catatan hijau">' + ik('cek') + '<div><b>Sertifikat asli.</b><br>' + esc(h.nama) + ' — ' + esc(h.peran) + (h.kelompok ? ' · Kelompok ' + esc(h.kelompok) : '') + (h.desa ? ' · Desa ' + esc(h.desa) : '') + '<br><small>' + esc(h.program) + '</small>' + (ttdKe && h.ttd && h.ttd[ttdKe - 1] ? '<div style="margin-top:8px;padding-top:8px;border-top:1px solid currentColor"><small>Ditandatangani secara elektronik oleh</small><br><b>' + esc(h.ttd[ttdKe - 1].nama) + '</b><br><small>' + esc(h.ttd[ttdKe - 1].jabatan) + (h.lembaga ? ' · ' + esc(h.lembaga) : '') + (h.terbit ? ' · ' + esc(tglPanjang(h.terbit)) : '') + '</small></div>' : '') + '</div></div>'
          : '<div class="catatan merah">' + ik('awas') + '<div><b>Nomor tidak dikenali.</b> Periksa kembali penulisan nomor pada sertifikat.</div></div>') +
        '<a class="btn hantu kecil" href="#/" style="justify-self:center">Ke halaman masuk</a></div></div>';
      $('#fCek', ctx.el).onsubmit = function (e) { e.preventDefault(); A.Router.ke('#/cek-sertifikat?kode=' + encodeURIComponent($('#kode', ctx.el).value.trim().toUpperCase()), true); };
    }
    if (!kode) { tulis(null); return; }
    return A.API.panggil('pub.sertifikat.cek', { kode: kode }).then(tulis).catch(function () { tulis({ valid: false }); });
  } });

  A.Sertifikat = Sertifikat;
})(window);
