/* AN-NUR MENGABDI — inti.js
 * Utilitas, ikon, klien API, lapisan data SWR (pola gas-scale-turbo2), sesi, router, UI dasar. */
(function (W) {
  'use strict';
  var CFG = W.APP_CONFIG || {};

  /* ---------------- Utilitas ---------------- */
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function debounce(fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; }
  function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  var BLN_P = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  function tgl(t, panjang) { if (!t) return '-'; var p = String(t).slice(0, 10).split('-'); return Number(p[2]) + ' ' + (panjang ? BLN_P : BLN)[Number(p[1]) - 1] + (panjang !== 'tanpaTahun' ? ' ' + p[0] : ''); }
  function hariTgl(t) { var d = new Date(t + 'T00:00:00'); return HARI[d.getDay()] + ', ' + tgl(t, true); }
  function inisial(n) { return String(n || '?').replace(/^(ust\.?|ustadz|ustadzah|h\.)\s*/i, '').split(/\s+/).slice(0, 2).map(function (x) { return x[0] || ''; }).join('').toUpperCase(); }
  function geserTgl(t, n) { var d = new Date(t + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function hashData(d) { var s = JSON.stringify(d), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; }
  function waLink(hp) { var n = String(hp || '').replace(/\D/g, ''); if (n.indexOf('0') === 0) n = '62' + n.slice(1); return 'https://wa.me/' + n; }
  var STATUS_CLS = { 'Hadir': 'l-hadir', 'Belum Mengirim': 'l-belum', 'Izin': 'l-izin', 'Tidak Hadir': 'l-alpa', 'Menunggu': 'l-emas', 'Ditolak': 'l-tolak', 'Libur': 'l-libur', 'Selesai': 'l-selesai' };
  var STATUS_LABEL = { 'Menunggu': 'Menunggu Verifikasi', 'Ditolak': 'Foto Ditolak', 'Libur': 'TPA Libur', 'Selesai': 'Sudah Selesai' };
  function lencanaStatus(s) { return s ? '<span class="lencana ' + (STATUS_CLS[s] || '') + '">' + esc(STATUS_LABEL[s] || s) + '</span>' : ''; }

  /* ---------------- Ikon (garis, gaya Lucide) ---------------- */
  var P = {
    rumah: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2h-4v-7h-6v7H5a2 2 0 0 1-2-2z"/>',
    kamera: '<path d="M14.5 4h-5L7.5 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3.5z"/><circle cx="12" cy="13" r="3.5"/>',
    galeri: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-4.5-4.5L6 21"/>',
    kalender: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    orang: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    orang2: '<circle cx="9" cy="8" r="3.5"/><path d="M2 21a7 7 0 0 1 14 0M16 4a3.5 3.5 0 0 1 0 7M22 21a7 7 0 0 0-4-6.3"/>',
    grafik: '<path d="M3 3v18h18"/><path d="M7 16v-4M12 16V8M17 16v-7"/>',
    laporan: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    lokasi: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    atur: '<path d="M12.2 2h-.4a2 2 0 0 0-2 2v.2a2 2 0 0 1-1 1.7l-.4.3a2 2 0 0 1-2 0l-.2-.1a2 2 0 0 0-2.7.7l-.2.4a2 2 0 0 0 .7 2.7l.2.1a2 2 0 0 1 1 1.7v.5a2 2 0 0 1-1 1.7l-.2.1a2 2 0 0 0-.7 2.7l.2.4a2 2 0 0 0 2.7.7l.2-.1a2 2 0 0 1 2 0l.4.2a2 2 0 0 1 1 1.8v.2a2 2 0 0 0 2 2h.4a2 2 0 0 0 2-2v-.2a2 2 0 0 1 1-1.7l.4-.3a2 2 0 0 1 2 0l.2.1a2 2 0 0 0 2.7-.7l.2-.4a2 2 0 0 0-.7-2.7l-.2-.1a2 2 0 0 1-1-1.7v-.5a2 2 0 0 1 1-1.7l.2-.1a2 2 0 0 0 .7-2.7l-.2-.4a2 2 0 0 0-2.7-.7l-.2.1a2 2 0 0 1-2 0l-.4-.2a2 2 0 0 1-1-1.8V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    daftar: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    keluar: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    tautan: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>', salin: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>', kirim: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    kanan: '<path d="m9 18 6-6-6-6"/>', kiri: '<path d="m15 18-6-6 6-6"/>', bawah: '<path d="m6 9 6 6 6-6"/>',
    cari: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>', tambah: '<path d="M12 5v14M5 12h14"/>',
    cek: '<path d="M20 6 9 17l-5-5"/>', silang: '<path d="M18 6 6 18M6 6l12 12"/>',
    unduh: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    unggah: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
    gembok: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    kunci: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
    awas: '<path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3z"/><path d="M12 9v4M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    segar: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    jam: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    wa: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/>',
    pena: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    sampah: '<path d="M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
    mata: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    mataTutup: '<path d="M9.9 4.2A10 10 0 0 1 12 4c6.5 0 10 8 10 8a17 17 0 0 1-3.2 4.2M6.6 6.6A17 17 0 0 0 2 12s3.5 8 10 8a9.7 9.7 0 0 0 5.4-1.6M2 2l20 20M14.1 14.1a3 3 0 1 1-4.2-4.2"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', titik3: '<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>',
    perisai: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    santri: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
    lapis: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
    hati: '<path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/>',
    naik: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    piala: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    cekBul: '<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>', silangBul: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/>',
    hp: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>', arsip: '<rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M10 12h4"/>',
    paket: '<path d="m7.5 4.3 9 5.2M21 8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/>',
    filter: '<path d="M22 3H2l8 9.5V19l4 2v-8.5z"/>', gabung: '<path d="m8 6 4-4 4 4M12 2v10.3a4 4 0 0 1-1.2 2.8L4 22M20 22l-5-5"/>',
    pasang: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 7v7M9 11l3 3 3-3"/>', kirim: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
    buku: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
    bulan: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>'
  };
  function ik(n, cls) { return '<svg class="svg-i ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (P[n] || P.info) + '</svg>'; }

  /* ---------------- Bilah progres ---------------- */
  var Muat = { n: 0, el: null, t: null,
    mulai: function () { this.el = this.el || $('#muat'); if (!this.el) return; this.n++; clearTimeout(this.t); this.el.classList.add('on'); this.el.style.width = '35%'; var e = this.el; setTimeout(function () { if (Muat.n) e.style.width = '75%'; }, 400); },
    selesai: function () { if (!this.el) return; this.n = Math.max(0, this.n - 1); if (this.n) return; var e = this.el; e.style.width = '100%'; this.t = setTimeout(function () { e.classList.remove('on'); e.style.width = '0'; }, 250); } };

  /* ---------------- Klien API ---------------- */
  var BACA = {};
  function aksiBaca(d) { d.split(/\s+/).forEach(function (a) { if (a) BACA[a] = 1; }); }
  aksiBaca('pub.awal pub.santri pub.staf auth.boot santri.home santri.riwayat lokasi.daftar staf.home staf.santri staf.pantau peringkat.harian peringkat.rekap santri.detail absen.harian absen.matriks dok.list dok.thumbs dok.foto dok.zip.rencana dok.zip.bagian laporan.riwayat laporan.unduh adm.dash adm.santri adm.kelompok adm.pengguna adm.lokasi adm.program adm.pengaturan adm.log adm.ekspor libur.list sertifikat.data pub.sertifikat.cek');
  function ApiError(code, message, fields) { this.code = code || 'SERVER'; this.message = message || 'Terjadi kesalahan.'; this.fields = fields || null; }
  ApiError.prototype = Object.create(Error.prototype);

  var API = {
    token: '', lastMs: 0, versiServer: '',
    siap: function () { return CFG.GAS_URL && !/GANTI|XXXX/.test(CFG.GAS_URL); },
    panggil: function (action, payload, o) {
      o = o || {};
      if (!this.siap()) return Promise.reject(new ApiError('CONFIG', 'Konfigurasi belum lengkap: isi alamat server di js/config.js.'));
      var self = this, req = { action: action, token: this.token, payload: payload || {} };
      if (o.sesudah) req.payload._sesudah = o.sesudah;
      if (!o.diam) Muat.mulai();
      return this._kirim(req, o, 0).then(function (res) {
        if (!o.diam) Muat.selesai();
        if (res.tokenBaru) { self.token = res.tokenBaru; Sesi.simpanToken(res.tokenBaru); }
        if (res.ms != null) self.lastMs = res.ms;
        if (res.v) self.versiServer = res.v;
        if (!res.ok) {
          var er = res.error || {};
          if (er.code === 'AUTH_REQUIRED' && action.indexOf('auth.') !== 0) Sesi.berakhir(er.message);
          if (er.code === 'GANTI_PIN' && Router.saatIni !== 'ganti-pin') Router.ke('#/ganti-pin');
          throw new ApiError(er.code, er.message, er.fields);
        }
        if (!BACA[action] && action !== 'batch') Data.setelahTulis(o.sesudah, res.sesudah);
        return o.lengkap ? res : res.data;
      }, function (err) {
        if (!o.diam) Muat.selesai();
        throw err instanceof ApiError ? err : new ApiError('JARINGAN', (err && err.message) || 'Koneksi gagal.');
      });
    },
    _kirim: function (req, o, coba) {
      var self = this, ctrl = W.AbortController ? new AbortController() : null;
      var batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, o.batasMs || 45000);
      var bolehUlang = BACA[req.action] || req.action === 'batch' || o.ulangAman;
      return fetch(CFG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined })
        .then(function (r) { clearTimeout(batas); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
        .then(function (t) { try { return JSON.parse(t); } catch (e) { throw new Error('Server membalas tidak valid. Periksa URL /exec dan akses "Siapa saja".'); } })
        .then(function (res) {
          if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 3) { if (o.onUlang) o.onUlang(coba + 1); return jeda(800 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); }); }
          return res;
        }, function (err) {
          clearTimeout(batas);
          if (bolehUlang && coba < (o.ulangAman ? 3 : 2)) { if (o.onUlang) o.onUlang(coba + 1); return jeda(900 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); }); }
          throw new ApiError('JARINGAN', err && err.name === 'AbortError' ? 'Server tidak merespons (batas waktu). Coba lagi.' : (navigator.onLine === false ? 'Tidak ada koneksi internet.' : 'Tidak dapat terhubung ke server.'));
        });
    },
    hangatkan: function (l) {
      if (!this.siap()) return;
      try { var k = 'warm_' + l, t = +sessionStorage.getItem(k) || 0; if (Date.now() - t < 240000) return; sessionStorage.setItem(k, Date.now()); fetch(CFG.GAS_URL + '?w=' + l, { mode: 'no-cors' }).catch(function () { }); } catch (e) { }
    }
  };

  /* ---------------- Lapisan data: SWR + dedupe + epoch + batch + prefetch ---------------- */
  var Data = {
    c: {}, inflight: {}, epoch: 0, dipakai: {}, antre: null, SEGAR: 30000,
    kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
    ambil: function (a, p, o) {
      o = o || {}; var k = this.kunci(a, p), e = this.c[k], segar = o.ttl == null ? this.SEGAR : o.ttl;
      this.dipakai[k] = 1;
      if (e && !o.paksa && !e.tulis) { if (e.basi || Date.now() - e.t > segar) this._jaringan(a, p, k, true); return Promise.resolve(e.d); }
      return this._jaringan(a, p, k, false, o.paksa);
    },
    _jaringan: function (a, p, k, latar, segarkan) {
      var self = this, ep = this.epoch;
      if (this.inflight[k]) return this.inflight[k];
      var pl = segarkan ? Object.assign({ _fresh: true }, p) : p;
      var pr = this._antre(a, pl, latar).then(function (d) {
        delete self.inflight[k];
        if (ep !== self.epoch && latar) return d;
        var lama = self.c[k], h = hashData(d);
        self.c[k] = { d: d, t: Date.now(), h: h };
        self.simpanSesi();
        if (latar && lama && lama.h !== h && self.dipakai[k]) Router.segarkanDiam();
        return d;
      }, function (er) { delete self.inflight[k]; if (latar) return null; throw er; });
      this.inflight[k] = pr; return pr;
    },
    _antre: function (a, p, diam) {
      var self = this;
      return new Promise(function (ok, gagal) {
        if (!self.antre) { self.antre = []; setTimeout(function () { self._kirimAntre(); }, 0); }
        self.antre.push({ a: a, p: p, ok: ok, gagal: gagal, diam: diam });
      });
    },
    _kirimAntre: function () {
      var q = this.antre; this.antre = null;
      while (q && q.length) {
        var paket = q.splice(0, 10);
        if (paket.length === 1) { var j = paket[0]; API.panggil(j.a, j.p, { diam: j.diam }).then(j.ok, j.gagal); continue; }
        (function (paket) {
          API.panggil('batch', { calls: paket.map(function (j) { return { action: j.a, payload: j.p }; }) }, { diam: paket.every(function (j) { return j.diam; }) })
            .then(function (hasil) {
              paket.forEach(function (j, i) {
                var r = hasil[i] || {};
                if (r.tokenBaru) { API.token = r.tokenBaru; Sesi.simpanToken(r.tokenBaru); }
                if (r.ok) j.ok(r.data);
                else { var e = r.error || {}; if (e.code === 'AUTH_REQUIRED') Sesi.berakhir(e.message); if (e.code === 'GANTI_PIN' && Router.saatIni !== 'ganti-pin') Router.ke('#/ganti-pin'); j.gagal(new ApiError(e.code, e.message)); }
              });
            }, function (er) { paket.forEach(function (j) { j.gagal(er); }); });
        })(paket);
      }
    },
    setelahTulis: function (minta, hasil) {
      this.epoch++; var c = this.c, self = this;
      Object.keys(c).forEach(function (k) { c[k].basi = true; c[k].tulis = true; });
      (hasil || []).forEach(function (r, i) { var q = minta && minta[i]; if (r && r.ok && q) self.c[self.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hashData(r.data) }; });
    },
    hapusSemua: function () { this.c = {}; this.inflight = {}; this.dipakai = {}; this.epoch++; try { sessionStorage.removeItem('swr_' + Sesi.uid()); } catch (e) { } },
    prefetch: function (daftar, segera) {
      var self = this, f = function () { daftar.forEach(function (x) { var k = self.kunci(x[0], x[1]); if (!self.c[k] && !self.inflight[k]) self._jaringan(x[0], x[1] || {}, k, true); }); };
      if (segera) f(); else if (W.requestIdleCallback) requestIdleCallback(f, { timeout: 2500 }); else setTimeout(f, 900);
    },
    simpanSesi: debounce(function () { Data.simpanSekarang(); }, 1200),
    simpanSekarang: function () { try { var o = {}; Object.keys(Data.c).filter(function (k) { return k.indexOf('dok.thumbs') < 0; }).sort(function (a, b) { return Data.c[b].t - Data.c[a].t; }).slice(0, 30).forEach(function (k) { o[k] = Data.c[k]; }); sessionStorage.setItem('swr_' + Sesi.uid(), JSON.stringify(o)); } catch (e) { } },
    pulihkanSesi: function () { try { var o = JSON.parse(sessionStorage.getItem('swr_' + Sesi.uid()) || '{}'); Object.keys(o).forEach(function (k) { o[k].basi = true; Data.c[k] = o[k]; }); } catch (e) { } }
  };
  function Q(a, p, o) { return Data.ambil(a, p, o); }
  function T(a, p, o) { return API.panggil(a, p, o); }

  /* ---------------- Sesi ---------------- */
  var Sesi = {
    me: null, boot: null,
    uid: function () { return (this.me && this.me.id) || 'anon'; },
    peran: function () { return this.me && this.me.peran; },
    muatAwal: function () {
      try { var t = localStorage.getItem('an_token'), m = JSON.parse(localStorage.getItem('an_me') || 'null'); if (t && m) { API.token = t; this.me = m; return true; } } catch (e) { }
      return false;
    },
    simpan: function (token, me) { API.token = token; this.me = me; try { localStorage.setItem('an_token', token); localStorage.setItem('an_me', JSON.stringify(me)); } catch (e) { } },
    simpanToken: function (t) { try { localStorage.setItem('an_token', t); } catch (e) { } },
    terapkanBoot: function (b) {
      this.boot = b; this.me = Object.assign({}, this.me || {}, b.me);
      try { localStorage.setItem('an_me', JSON.stringify(this.me)); sessionStorage.setItem('boot_' + this.uid(), JSON.stringify(b)); } catch (e) { }
      setTimeout(function () { if (W.AN && W.AN.cekSurveiWajib) W.AN.cekSurveiWajib(); }, 0);
    },
    bootTersimpan: function () { try { return JSON.parse(sessionStorage.getItem('boot_' + this.uid()) || 'null'); } catch (e) { return null; } },
    muatBoot: function () { var self = this; return Q('auth.boot', {}, { paksa: true }).then(function (b) { self.terapkanBoot(b); return b; }); },
    hapus: function () {
      Data.hapusSemua();
      try { sessionStorage.removeItem('boot_' + this.uid()); localStorage.removeItem('an_token'); localStorage.removeItem('an_me'); } catch (e) { }
      API.token = ''; this.me = null; this.boot = null; Object.keys(HST).forEach(function (k) { delete HST[k]; });
    },
    keluar: function () { T('auth.keluar', {}, { diam: true }).catch(function () { }); this.hapus(); Router.ke('#/', true); },
    berakhir: function (pesan) { if (!this.me) return; this.hapus(); UI.toast(pesan || 'Sesi berakhir. Silakan masuk lagi.', 'peringatan'); Router.ke('#/', true); }
  };

  /* ---------------- Toast, modal, konfirmasi ---------------- */
  /* ---------- Tombol Kembali (HP) menutup jendela/foto yang terbuka, bukan keluar halaman ---------- */
  var Riwayat = {
    n: 0, tumpuk: [], kembali: false, antre: [],
    atas: function () { return this.tumpuk[this.tumpuk.length - 1]; },
    dorong: function (item) { try { history.pushState({ anModal: item.id }, ''); item.punyaEntri = true; } catch (e) { } },
    pasang: function (item) { this.tumpuk.push(item); if (this.kembali) this.antre.push(function () { if (item.el.isConnected) Riwayat.dorong(item); }); else this.dorong(item); },
    lepas: function (item, dariKembali) {
      var i = this.tumpuk.indexOf(item); if (i >= 0) this.tumpuk.splice(i, 1);
      if (!dariKembali && item.punyaEntri && history.state && history.state.anModal === item.id) { this.kembali = true; history.back(); }
    },
    tunda: function (fn) { if (this.kembali) { this.antre.push(fn); return true; } return false; }
  };
  /* Klik "Ingatkan via WhatsApp" dicatat untuk penilaian Pembimbing Teraktif (diam, tidak menghalangi) */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-wa-santri]'); if (!a || !Sesi.peran() || Sesi.peran() === 'santri') return;
    try { API.panggil('wa.ingatkan', { santri_id: a.getAttribute('data-wa-santri') }, { diam: true }).catch(function () { }); } catch (er) { }
  }, true);
  W.addEventListener('popstate', function (e) {
    if (Riwayat.kembali) { Riwayat.kembali = false; var q = Riwayat.antre; Riwayat.antre = []; q.forEach(function (fn) { fn(); }); return; }
    var st = e.state && e.state.anModal;
    for (var i = Riwayat.tumpuk.length - 1; i >= 0; i--) { var it = Riwayat.tumpuk[i]; if (!it.el.isConnected) { Riwayat.tumpuk.splice(i, 1); continue; } if (st && it.id <= st) break; it.tutup(undefined, true); }
  });
  setInterval(function () { Riwayat.tumpuk = Riwayat.tumpuk.filter(function (it) { return it.el.isConnected; }); }, 5000);

  var UI = {
    toast: function (pesan, jenis) {
      var box = $('#toasts'); if (!box) return;
      var ikon = { sukses: 'cekBul', galat: 'silangBul', peringatan: 'awas', info: 'info' }[jenis || 'sukses'];
      var el = document.createElement('div'); el.className = 'toast ' + (jenis || 'sukses'); el.setAttribute('role', 'status');
      el.innerHTML = ik(ikon) + '<div>' + esc(pesan) + '</div>';
      box.appendChild(el); setTimeout(function () { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; setTimeout(function () { el.remove(); }, 300); }, jenis === 'galat' ? 5000 : 3000);
    },
    galat: function (e) { UI.toast((e && e.message) || 'Terjadi kesalahan.', 'galat'); },
    modal: function (o) {
      var lt = document.createElement('div'); lt.className = 'latar' + (o.kanan ? ' kanan' : '') + (o.gelap ? ' gelap' : '');
      lt.innerHTML = o.gelap ? o.html : '<div class="modal" role="dialog" aria-modal="true"><div class="pegangan"></div><div class="modal-h"><h3>' + esc(o.judul || '') + '</h3><button class="btn ikon" data-tutup aria-label="Tutup">' + ik('silang') + '</button></div><div class="modal-b">' + (o.html || '') + '</div>' + (o.kaki ? '<div class="modal-k">' + o.kaki + '</div>' : '') + '</div>';
      document.body.appendChild(lt); document.body.style.overflow = 'hidden';
      var item = { id: ++Riwayat.n, el: lt };
      var tutup = function (v, dariKembali) {
        if (!lt.isConnected) return;
        lt.remove(); if (!$('.latar')) document.body.style.overflow = '';
        document.removeEventListener('keydown', esc_);
        Riwayat.lepas(item, dariKembali);
        if (o.saatTutup) o.saatTutup(v);
      };
      item.tutup = tutup;
      var esc_ = function (e) { if (e.key === 'Escape' && Riwayat.atas() === item) tutup(); };
      document.addEventListener('keydown', esc_);
      lt.addEventListener('click', function (e) {
        var a = e.target.closest('a[href^="#/"]');
        if (a && !a.target) { e.preventDefault(); tutup(); Router.ke(a.getAttribute('href')); return; }   /* tautan di dalam modal: tutup dulu, baru pindah */
        if (e.target === lt || e.target.closest('[data-tutup]')) tutup();
      });
      Riwayat.pasang(item);
      var m = { el: lt, tutup: tutup };
      if (o.siap) o.siap(m);
      var f = $('input:not([type=hidden]):not([readonly]),select,textarea', lt); if (f && !o.tanpaFokus && W.innerWidth > 720) setTimeout(function () { f.focus(); }, 60);
      return m;
    },
    konfirmasi: function (o) {
      return new Promise(function (ok) {
        UI.modal({ judul: o.judul, html: '<div class="baris" style="align-items:flex-start">' + (o.bahaya ? '<div class="bul emas" style="width:44px;height:44px;border-radius:50%;display:grid;place-items:center;flex:none">' + ik('awas') + '</div>' : '') + '<p style="margin:0">' + o.pesan + '</p></div>',
          kaki: '<button class="btn garis" data-tutup>Batal</button><button class="btn ' + (o.bahaya ? 'bahaya' : '') + '" data-ya>' + esc(o.ya || 'Ya, lanjutkan') + '</button>',
          siap: function (m) { $('[data-ya]', m.el).onclick = function () { m.tutup(true); }; }, saatTutup: function (v) { ok(!!v); } });
      });
    },
    sibuk: function (btn, on, teks) {
      if (!btn) return;
      if (on) { btn.dataset.asli = btn.innerHTML; btn.classList.add('sibuk'); btn.innerHTML = '<span class="putar"></span>' + esc(teks || 'Memproses…'); }
      else { btn.classList.remove('sibuk'); if (btn.dataset.asli) btn.innerHTML = btn.dataset.asli; }
    },
    kosong: function (ikon, judul, pesan, aksi) { return '<div class="kosong"><div class="ilus">' + ik(ikon) + '</div><b>' + esc(judul) + '</b>' + (pesan ? '<span>' + esc(pesan) + '</span>' : '') + (aksi || '') + '</div>'; },
    rangka: function (jenis) {
      var r = function (h, w) { return '<div class="rangka" style="height:' + h + 'px;width:' + (w || '100%') + '"></div>'; };
      if (jenis === 'tabel') return '<div class="isi-hal" style="padding-top:16px">' + r(30, '40%') + r(44) + '<div class="kartu tumpuk">' + [1, 2, 3, 4, 5, 6].map(function () { return r(28); }).join('') + '</div></div>';
      if (jenis === 'galeri') return '<div class="isi-hal" style="padding-top:16px">' + r(30, '40%') + '<div class="galeri">' + [1, 2, 3, 4, 5, 6, 7, 8].map(function () { return '<div class="foto"></div>'; }).join('') + '</div></div>';
      return '<div class="isi-hal" style="padding-top:16px"><div class="grid4">' + [1, 2, 3, 4].map(function () { return r(96); }).join('') + '</div>' + r(220) + r(160) + '</div>';
    }
  };

  /* ---------------- Gambar dokumentasi (dimuat malas, batch 24) ---------------- */
  var Gambar = {
    c: {}, tunggu: {}, antre: [], t: null, io: null,
    pasang: function (root) {
      var self = this;
      if (!this.io && W.IntersectionObserver) this.io = new IntersectionObserver(function (ents) { ents.forEach(function (e) { if (e.isIntersecting) { self.io.unobserve(e.target); self.minta(e.target); } }); }, { rootMargin: '300px' });
      $$('img[data-dok]', root).forEach(function (img) { if (self.c[img.dataset.dok]) return self.isi(img, self.c[img.dataset.dok]); if (self.io) self.io.observe(img); else self.minta(img); });
    },
    isi: function (img, src) { if (!src) { img.closest('.foto') && img.closest('.foto').classList.add('siap'); return; } img.onload = function () { img.classList.add('siap'); var f = img.closest('.foto'); if (f) f.classList.add('siap'); }; img.src = src; },
    minta: function (img) {
      var id = img.dataset.dok, self = this;
      if (this.c[id]) return this.isi(img, this.c[id]);
      (this.tunggu[id] = this.tunggu[id] || []).push(img);
      if (this.antre.indexOf(id) < 0) this.antre.push(id);
      clearTimeout(this.t); this.t = setTimeout(function () { self.kirim(); }, 40);
    },
    kirim: function () {
      var self = this;
      while (this.antre.length) {
        var ids = this.antre.splice(0, 24);
        API.panggil('dok.thumbs', { ids: ids }, { diam: true }).then(function (m) {
          Object.keys(m).forEach(function (id) { self.c[id] = m[id]; (self.tunggu[id] || []).forEach(function (img) { self.isi(img, m[id]); }); delete self.tunggu[id]; });
        }).catch(function () { });
      }
    },
    lupakan: function (id) { delete this.c[id]; }
  };

  /* ---------------- Unduh berkas dari data URL ---------------- */
  function unduhData(dataUrl, nama) {
    var p = dataUrl.split(','), mime = (p[0].match(/:(.*?);/) || [])[1] || 'application/octet-stream', b = atob(p[1]), u = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    var url = URL.createObjectURL(new Blob([u], { type: mime })), a = document.createElement('a');
    a.href = url; a.download = nama; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }
  function unduhCsv(nama, head, rows) {
    var q = function (v) { v = String(v === undefined || v === null ? '' : v); return /[",;\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var csv = '\ufeff' + [head].concat(rows).map(function (r) { return r.map(q).join(','); }).join('\r\n');
    unduhData('data:text/csv;base64,' + btoa(unescape(encodeURIComponent(csv))), nama + '.csv');
  }
  function bacaCsv(teks) {
    teks = String(teks || '').replace(/^\ufeff/, '');
    var baris1 = teks.split(/\r?\n/)[0] || '', pis = (baris1.match(/;/g) || []).length > (baris1.match(/,/g) || []).length ? ';' : (baris1.indexOf('\t') >= 0 ? '\t' : ',');
    var rows = [], row = [], sel = '', kutip = false;
    for (var i = 0; i < teks.length; i++) {
      var c = teks[i];
      if (kutip) { if (c === '"' && teks[i + 1] === '"') { sel += '"'; i++; } else if (c === '"') kutip = false; else sel += c; }
      else if (c === '"') kutip = true; else if (c === pis) { row.push(sel); sel = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && teks[i + 1] === '\n') i++; row.push(sel); rows.push(row); row = []; sel = ''; }
      else sel += c;
    }
    if (sel || row.length) { row.push(sel); rows.push(row); }
    return rows.filter(function (r) { return r.join('').trim(); });
  }

  /* ---------------- Grafik SVG ringan ---------------- */
  var Grafik = {
    batang: function (data, o) {
      o = o || {}; var W_ = 640, H = o.tinggi || 220, kiri = 34, bawah = 26, atas = 10, n = Math.max(1, data.length), lebar = (W_ - kiri - 6) / n;
      var maks = o.maks || 100, y = function (v) { return atas + (H - atas - bawah) * (1 - v / maks); };
      var gr = [0, 25, 50, 75, 100].map(function (v) { var yy = y(v * maks / 100); return '<line class="gr" x1="' + kiri + '" x2="' + W_ + '" y1="' + yy + '" y2="' + yy + '"/><text x="' + (kiri - 6) + '" y="' + (yy + 4) + '" text-anchor="end">' + Math.round(v * maks / 100) + (o.persen !== false ? '%' : '') + '</text>'; }).join('');
      var bt = data.map(function (d, i) { var bw = Math.max(4, lebar * .58), x = kiri + i * lebar + (lebar - bw) / 2, yy = y(d.v); var tampil = n <= 16 || i % Math.ceil(n / 12) === 0;
        return '<rect class="bt" x="' + x + '" y="' + yy + '" width="' + bw + '" height="' + Math.max(0, H - bawah - yy) + '" rx="4"><title>' + esc(d.l) + ': ' + d.v + (o.persen !== false ? '%' : '') + '</title></rect>' + (tampil ? '<text x="' + (x + bw / 2) + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(d.s || d.l) + '</text>' : ''); }).join('');
      var tg = o.target ? '<line class="tg" x1="' + kiri + '" x2="' + W_ + '" y1="' + y(o.target) + '" y2="' + y(o.target) + '"/>' : '';
      return '<svg class="grafik" viewBox="0 0 ' + W_ + ' ' + H + '" role="img" aria-label="' + esc(o.label || 'Grafik') + '">' + gr + tg + bt + '</svg>';
    },
    garis: function (data, o) {
      o = o || {}; var W_ = 640, H = o.tinggi || 220, kiri = 34, bawah = 26, atas = 12, n = data.length;
      if (!n) return '';
      var maks = o.maks || 100, x = function (i) { return kiri + (n === 1 ? (W_ - kiri) / 2 : i * (W_ - kiri - 10) / (n - 1)); }, y = function (v) { return atas + (H - atas - bawah) * (1 - v / maks); };
      var gr = [0, 50, 100].map(function (v) { var yy = y(v * maks / 100); return '<line class="gr" x1="' + kiri + '" x2="' + W_ + '" y1="' + yy + '" y2="' + yy + '"/><text x="' + (kiri - 6) + '" y="' + (yy + 4) + '" text-anchor="end">' + Math.round(v * maks / 100) + '%</text>'; }).join('');
      var pts = data.map(function (d, i) { return x(i) + ',' + y(d.v); }).join(' ');
      var area = 'M' + x(0) + ',' + (H - bawah) + ' L' + pts.replace(/ /g, ' L') + ' L' + x(n - 1) + ',' + (H - bawah) + ' Z';
      var lb = data.map(function (d, i) { return n <= 14 || i % Math.ceil(n / 10) === 0 ? '<text x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(d.s || d.l) + '</text>' : ''; }).join('');
      var tt = data.map(function (d, i) { return '<circle cx="' + x(i) + '" cy="' + y(d.v) + '" r="' + (n > 20 ? 2.5 : 3.5) + '"><title>' + esc(d.l) + ': ' + d.v + '%</title></circle>'; }).join('');
      return '<svg class="grafik" viewBox="0 0 ' + W_ + ' ' + H + '" role="img" aria-label="' + esc(o.label || 'Grafik') + '"><defs><linearGradient id="gradTeal" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0F766E" stop-opacity=".22"/><stop offset="1" stop-color="#0F766E" stop-opacity="0"/></linearGradient></defs>' + gr + '<path class="ar" d="' + area + '"/><polyline class="gs" points="' + pts + '"/>' + tt + lb + '</svg>';
    },
    batangH: function (data, o) {
      o = o || {}; var maks = Math.max(1, o.maks || Math.max.apply(null, data.map(function (d) { return d.v; })));
      return '<div class="batang-h">' + data.map(function (d) { var p = Math.round(d.v / maks * 100), cls = o.warna ? o.warna(d.v) : ''; return '<div class="r"><span title="' + esc(d.l) + '">' + esc(d.l) + '</span><div class="progres"><i class="' + cls + '" style="width:' + p + '%"></i></div><b class="angka" style="text-align:right">' + d.v + (o.sufiks || '') + '</b></div>'; }).join('') + '</div>';
    }
  };

  /* ---------------- Router instan ---------------- */
  var Halaman = {}, HST = W.HST = {};
  var Router = {
    seq: 0, saatIni: null, q: {}, el: null, ditangguhkan: false,
    daftar: function (id, def) { Halaman[id] = def; },
    ke: function (hash, ganti) { var self = this; if (Riwayat.tunda(function () { self.ke(hash, ganti); })) return; if (location.hash === hash) { this.jalan(); return; } if (ganti) location.replace(hash); else location.hash = hash; },
    urai: function () {
      var h = (location.hash || '#/').slice(1), qi = h.indexOf('?'), path = qi >= 0 ? h.slice(0, qi) : h, q = {};
      if (qi >= 0) h.slice(qi + 1).split('&').forEach(function (kv) { var p = kv.split('='); if (p[0]) q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ''); });
      var seg = path.replace(/^\/+|\/+$/g, '').split('/');
      return { id: seg.join('/') || '', q: q };
    },
    jalan: function () {
      var r = this.urai(), id = r.id, def = Halaman[id];
      if (W.App && W.App.jaga) { var alih = W.App.jaga(id, def); if (alih) { this.ke(alih, true); return; } }
      def = Halaman[id];
      if (!def) { this.ke(W.App ? W.App.beranda() : '#/', true); return; }
      this.saatIni = id; this.q = r.q;
      W.App.pasangShell(id, def);
      this.render(def, false);
    },
    render: function (def, diam, senyap) {
      this.kotor = false; var self = this, sq = ++this.seq, wadah = $('#isi'); if (!wadah) return;
      var el = document.createElement('div'), skel = null, idHal = this.saatIni;
      var ctx = { el: el, q: this.q, id: idHal, basi: function () { return sq !== self.seq; }, _nanti: [], nanti: function (fn) { this._nanti.push(fn); },
        on: function (ev, sel, fn) { el.addEventListener(ev, function (e) { var t = e.target.closest(sel); if (t && el.contains(t)) fn(e, t); }); },
        segar: function () { self.render(def, true); } };
      if (!diam) skel = setTimeout(function () { if (sq === self.seq) wadah.innerHTML = UI.rangka(def.kerangka); }, 90);
      else if (!senyap) wadah.classList.add('memuat-ulang');
      var gulir = W.scrollY;
      Promise.resolve().then(function () { return def.render(ctx); }).then(function () {
        clearTimeout(skel); if (ctx.basi()) return;
        wadah.classList.remove('memuat-ulang');
        el.className = 'isi-hal' + (def.naik ? ' naik' : '');
        wadah.innerHTML = ''; wadah.appendChild(el);
        if (diam) W.scrollTo(0, gulir); else W.scrollTo(0, 0);
        Gambar.pasang(el);
        ctx._nanti.forEach(function (fn) { try { fn(); } catch (e) { console.error(e); } });
      }).catch(function (e) {
        clearTimeout(skel); if (ctx.basi()) return; wadah.classList.remove('memuat-ulang');
        if (e && (e.code === 'AUTH_REQUIRED' || e.code === 'GANTI_PIN')) return;
        wadah.innerHTML = '<div class="isi-hal" style="padding-top:24px"><div class="kartu">' + UI.kosong('awas', 'Gagal memuat', (e && e.message) || 'Terjadi kesalahan.', '<button class="btn" id="cobaLagi">' + ik('segar') + 'Coba lagi</button>') + '</div></div>';
        $('#cobaLagi').onclick = function () { self.render(def, false); };
      });
    },
    segarkanDiam: debounce(function () {
      var def = Halaman[Router.saatIni];
      // jangan gambar ulang bila halaman tanpa data, ada jendela terbuka, atau pengguna sedang/sudah mengetik (isian tidak boleh hilang)
      if (!def || !def.muat || $('.latar') || Router.kotor || (document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) return;
      Router.render(def, true, true);
    }, 120),
    muatUlang: function () { var def = Halaman[this.saatIni]; if (def) this.render(def, true); }
  };

  document.addEventListener('input', function (e) { if (e.target.closest && e.target.closest('#isi')) Router.kotor = true; }, true);
  W.addEventListener('pagehide', function () { if (Sesi.me) Data.simpanSekarang(); });

  /* ---------------- Ekspor ke global ---------------- */
  W.AN = { CFG: CFG, esc: esc, $: $, $$: $$, debounce: debounce, jeda: jeda, tgl: tgl, hariTgl: hariTgl, inisial: inisial, geserTgl: geserTgl, waLink: waLink,
    lencanaStatus: lencanaStatus, STATUS_CLS: STATUS_CLS, STATUS_LABEL: STATUS_LABEL, ik: ik, API: API, Data: Data, Q: Q, T: T, Sesi: Sesi, UI: UI, Gambar: Gambar,
    unduhData: unduhData, unduhCsv: unduhCsv, bacaCsv: bacaCsv, Grafik: Grafik, Router: Router, Halaman: Halaman, HST: HST, Muat: Muat, hashData: hashData, ApiError: ApiError };
})(window);
