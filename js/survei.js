/* AN-NUR MENGABDI — survei.js
 * Survei akhir program: santri & pembimbing (menu setelah masuk), pengelola
 * TPA/TPQ (tautan publik), rekap hasil + Excel. Santri yang setuju belanja
 * cashless SITARA mendapat tombol agar orang tua mendaftarkan nomor HP. */
(function (W) {
  'use strict';
  var A = W.AN, esc = A.esc, ik = A.ik, UI = A.UI, Q = A.Q, T = A.T, $ = A.$;
  function App() { return W.App; }
  function simpanDraf(k, v) { try { localStorage.setItem('survei_' + k, JSON.stringify(v)); } catch (e) { } }
  function ambilDraf(k) { try { return JSON.parse(localStorage.getItem('survei_' + k) || 'null'); } catch (e) { return null; } }
  function hapusDraf(k) { try { localStorage.removeItem('survei_' + k); } catch (e) { } }

  /** Kartu tombol pendaftaran HP wali (SITARA) */
  A.kartuAksiWali = function (a) {
    if (!a) return '';
    return '<div class="kartu aksi-wali"><div class="baris" style="gap:12px;align-items:flex-start"><span class="ik-bulat emas">' + ik('hp') + '</span><div><b>' + esc(a.judul || 'Terima kasih!') + '</b><div class="kecil" style="margin-top:2px">' + esc(a.pesan || '') + '</div></div></div>' +
      '<a class="btn besar penuh" href="' + esc(a.url) + '" target="_blank" rel="noopener" data-aksi-wali>' + ik('tautan') + esc(a.label) + '</a>' +
      '<button class="btn hantu kecil penuh" data-salin-wali="' + esc(a.url) + '">Salin tautan untuk dikirim ke orang tua</button></div>';
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-salin-wali]'); if (!b) return;
    var url = b.dataset.salinWali, teks = 'Assalamu\'alaikum. Mohon Bapak/Ibu mendaftarkan nomor HP di SITARA Pondok Pesantren An-Nur untuk persiapan belanja cashless santri: ' + url;
    if (navigator.share) navigator.share({ text: teks }).catch(function () { });
    else if (navigator.clipboard) navigator.clipboard.writeText(teks).then(function () { UI.toast('Tautan disalin. Tempel di WhatsApp orang tua.'); });
  });

  /* ---------- Penyaji formulir ---------- */
  function htmlSoal(q, v, skala, no) {
    var h = '<div class="sv-soal" data-q="' + q.id + '"><div class="sv-teks"><span class="sv-no">' + no + '</span>' + esc(q.teks) + (q.wajib ? ' <span class="wajib">*</span>' : '') + '</div>';
    if (q.tipe === 'skala') {
      h += '<div class="sv-skala" role="radiogroup" aria-label="' + esc(q.teks) + '">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" role="radio" aria-checked="' + (v === n) + '" class="' + (v === n ? 'on' : '') + '" data-v="' + n + '" title="' + esc(skala[n - 1]) + '">' + n + '</button>'; }).join('') + '</div>' +
        '<div class="sv-ujung"><span>' + esc(skala[0]) + '</span><span>' + esc(skala[4]) + '</span></div>';
    } else if (q.tipe === 'pilih' || q.tipe === 'banyak') {
      var arr = q.tipe === 'banyak' ? [].concat(v || []) : [v];
      h += '<div class="sv-opsi">' + q.opsi.map(function (o) { var on = arr.indexOf(o) >= 0; return '<button type="button" class="' + (on ? 'on' : '') + '" data-o="' + esc(o) + '" aria-pressed="' + on + '">' + (q.tipe === 'banyak' ? '<i>' + (on ? '✓' : '') + '</i>' : '') + esc(o) + '</button>'; }).join('') + '</div>';
    } else if (q.tipe === 'isian') {
      h += '<input class="masukan" data-t maxlength="100" placeholder="' + esc(q.ph || '') + '" value="' + esc(v || '') + '">';
    } else h += '<textarea class="masukan" data-t rows="2" maxlength="600" placeholder="' + esc(q.ph || 'Tulis jawaban (opsional)') + '">' + esc(v || '') + '</textarea>';
    return h + '<div class="sv-aksi"></div></div>';
  }
  /** Pasang formulir ke wadah. opsi: { def, jawaban, kunciDraf, kirim(jawaban) → Promise, tombol } */
  A.FormSurvei = function (wadah, o) {
    var jw = Object.assign({}, o.jawaban || ambilDraf(o.kunciDraf) || {}), def = o.def, no = 0, wajib = [];
    def.bagian.forEach(function (b) { b.soal.forEach(function (q) { if (q.wajib) wajib.push(q.id); }); });
    wadah.innerHTML = '<div class="sv-progres"><div class="sv-bar"><i></i></div><small></small></div>' +
      def.bagian.map(function (b, bi) {
        return '<section class="kartu tumpuk sv-bagian"><div><span class="sv-eyebrow">Bagian ' + (bi + 1) + ' dari ' + def.bagian.length + '</span><h3 style="margin:2px 0 0">' + esc(b.judul) + '</h3></div>' + (b.pengantar ? '<div class="catatan">' + ik('info') + '<div>' + esc(b.pengantar) + '</div></div>' : '') +
          b.soal.map(function (q) { no++; return htmlSoal(q, jw[q.id], b.skala || [], no); }).join('') + '</section>';
      }).join('') + '<button class="btn besar penuh" id="svKirim">' + ik('kirim') + esc(o.tombol || 'Kirim jawaban') + '</button>';
    var cari = {}; def.bagian.forEach(function (b) { b.soal.forEach(function (q) { cari[q.id] = q; }); });
    function progres() {
      var isi = wajib.filter(function (id) { var v = jw[id]; return v !== undefined && v !== '' && !(Array.isArray(v) && !v.length); }).length;
      $('.sv-bar i', wadah).style.width = Math.round(isi / Math.max(1, wajib.length) * 100) + '%';
      $('.sv-progres small', wadah).textContent = isi + ' dari ' + wajib.length + ' pertanyaan wajib terjawab';
    }
    function aksi(q) {
      var el = $('[data-q="' + q.id + '"] .sv-aksi', wadah); if (!el || !q.aksi) return;
      el.innerHTML = Number(jw[q.id]) >= q.aksi.min ? A.kartuAksiWali(q.aksi) : '';
    }
    Object.keys(cari).forEach(function (id) { aksi(cari[id]); });
    wadah.addEventListener('click', function (e) {
      var sq = e.target.closest('.sv-soal'); if (!sq) return; var q = cari[sq.dataset.q], b;
      if ((b = e.target.closest('[data-v]'))) { jw[q.id] = +b.dataset.v; A.$$('[data-v]', sq).forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); }); aksi(q); }
      else if ((b = e.target.closest('[data-o]'))) {
        var v = b.dataset.o;
        if (q.tipe === 'banyak') { var arr = [].concat(jw[q.id] || []), i = arr.indexOf(v); if (i >= 0) arr.splice(i, 1); else arr.push(v); jw[q.id] = arr; b.classList.toggle('on', i < 0); b.setAttribute('aria-pressed', i < 0); $('i', b).textContent = i < 0 ? '✓' : ''; }
        else { jw[q.id] = v; A.$$('[data-o]', sq).forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); }
      } else return;
      sq.classList.remove('kurang'); progres(); simpanDraf(o.kunciDraf, jw);
    });
    wadah.addEventListener('input', function (e) { var t = e.target; if (!t.matches('[data-t]')) return; var sq = t.closest('.sv-soal'); jw[sq.dataset.q] = t.value; sq.classList.remove('kurang'); progres(); simpanDraf(o.kunciDraf, jw); });
    $('#svKirim', wadah).onclick = function () {
      var kurang = wajib.filter(function (id) { var v = jw[id]; return v === undefined || v === '' || (Array.isArray(v) && !v.length); });
      if (kurang.length) { kurang.forEach(function (id) { var el = $('[data-q="' + id + '"]', wadah); if (el) el.classList.add('kurang'); }); var p = $('[data-q="' + kurang[0] + '"]', wadah); if (p) p.scrollIntoView({ behavior: 'smooth', block: 'center' }); return UI.toast(kurang.length + ' pertanyaan wajib belum dijawab.', 'peringatan'); }
      var btn = this; UI.sibuk(btn, true, 'Mengirim…');
      o.kirim(jw).then(function (r) { hapusDraf(o.kunciDraf); return r; }).catch(function (e) { UI.sibuk(btn, false); UI.galat(e); });
    };
    progres();
  };

  function layarTerimaKasih(el, aksi, ulang) {
    el.innerHTML = '<div class="kartu tumpuk sv-selesai"><div class="tengah"><span class="sv-cek">' + ik('cek') + '</span><h2 style="margin:10px 0 4px">Jazakumullah khairan!</h2><p class="redup" style="margin:0">Jawaban Anda sudah tersimpan.</p></div>' +
      (aksi ? A.kartuAksiWali(aksi) : '') + (ulang ? '<button class="btn garis penuh" data-ubah-survei>' + ik('pena') + 'Ubah jawaban</button>' : '') + '</div>';
  }

  /* ---------- Halaman isi survei (santri & pembimbing) ---------- */
  function halIsi(peran, id, kembali) {
    A.Router.daftar(id, { peran: [peran], judul: 'Survei', kerangka: 'kartu', render: function (ctx) {
      var hs = A.HST[id] = A.HST[id] || {};
      return Q('survei.form', {}, { ttl: 0 }).then(function (d) {
        if (ctx.basi()) return;
        var atas = '<div class="judul-hal"><div class="baris"><a class="btn ikon" href="#/' + kembali + '" aria-label="Kembali">' + ik('kiri') + '</a><div><h2>' + esc(d.def.judul) + '</h2><p>' + esc(d.program) + '</p></div></div></div>';
        if (!d.buka) { ctx.el.innerHTML = atas + '<div class="kartu">' + UI.kosong('info', 'Survei belum dibuka', 'Survei akan dibuka panitia di akhir program.') + '</div>'; return; }
        ctx.el.innerHTML = atas + '<div id="svWadah"></div>';
        var w = $('#svWadah', ctx.el);
        var isi = function () {
          w.innerHTML = '<p class="redup" style="margin:0 0 10px">' + esc(d.def.pengantar) + '</p><div id="svForm" class="tumpuk"></div>';
          A.FormSurvei($('#svForm', w), { def: d.def, jawaban: d.saya && d.saya.jawaban, kunciDraf: d.jenis, tombol: d.saya ? 'Simpan perubahan' : 'Kirim jawaban',
            kirim: function (jw) { return T('survei.kirim', { jawaban: jw }).then(function (r) { d.saya = { jawaban: jw }; d.aksi = r.aksi; hs.edit = false; layarTerimaKasih(w, r.aksi, true); W.scrollTo(0, 0); UI.toast('Survei terkirim. Terima kasih!'); return r; }); } });
        };
        if (d.saya && !hs.edit) layarTerimaKasih(w, d.aksi, true); else isi();
        ctx.on('click', '[data-ubah-survei]', function () { hs.edit = true; isi(); });
      });
    } });
  }
  halIsi('santri', 's/survei', 's/beranda');
  halIsi('pembimbing', 'p/survei', 'p/beranda');

  /** Kartu beranda santri/pembimbing */
  A.kartuSurvei = function (sv, rute) {
    if (!sv) return '';
    if (!sv.sudah) return '<a class="kartu klik baris sv-ajak" href="#/' + rute + '" style="gap:12px;text-decoration:none;color:inherit"><span class="ik-bulat">' + ik('daftar') + '</span><div style="flex:1"><b>Isi survei akhir pengabdian</b><div class="kecil redup">± 5 menit · bantu program tahun depan lebih baik</div></div>' + ik('kanan') + '</a>';
    return sv.aksi ? A.kartuAksiWali(sv.aksi) : '';
  };

  /* ---------- Survei publik TPA/TPQ ---------- */
  A.Router.daftar('survei-tpa', { tanpaShell: true, judul: 'Survei TPA/TPQ', render: function (ctx) {
    var kode = String(ctx.q.k || '');
    return A.API.panggil('pub.survei.tpa', { kode: kode }).then(function (d) {
      var atas = '<div class="tengah" style="margin-bottom:14px"><img src="./img/ikon-app.svg" alt="" width="56" height="56"><h2 style="margin:8px 0 2px">' + esc(d.valid ? d.def.judul : 'Survei TPA/TPQ') + '</h2>' + (d.valid ? '<p class="redup" style="margin:0">' + esc(d.tpa) + (d.desa ? ' · Desa ' + esc(d.desa) : '') + ' · ' + esc(d.program) + '</p>' : '') + '</div>';
      var bungkus = function (isi) { ctx.el.innerHTML = '<div class="layar"><div class="sv-publik">' + atas + isi + '</div></div>'; };
      if (!d.valid) return bungkus('<div class="catatan merah">' + ik('awas') + '<div>Tautan survei tidak valid. Mohon minta tautan baru kepada pembimbing santri.</div></div>');
      if (!d.buka) return bungkus('<div class="catatan emas">' + ik('info') + '<div>Survei sudah ditutup. Terima kasih.</div></div>');
      bungkus((d.sudah ? '<div class="catatan hijau">' + ik('cek') + '<div>Survei untuk TPA ini sudah pernah diisi. Mengisi lagi akan memperbarui jawaban sebelumnya.</div></div>' : '') + '<p class="redup" style="margin:0 0 10px">' + esc(d.def.pengantar) + '</p><div id="svForm" class="tumpuk"></div>');
      A.FormSurvei($('#svForm', ctx.el), { def: d.def, kunciDraf: 'tpa_' + kode, tombol: 'Kirim penilaian',
        kirim: function (jw) { return A.API.panggil('pub.survei.tpa.kirim', { kode: kode, jawaban: jw }).then(function () { bungkus('<div class="kartu tumpuk sv-selesai"><div class="tengah"><span class="sv-cek">' + ik('cek') + '</span><h2 style="margin:10px 0 4px">Jazakumullah khairan!</h2><p class="redup" style="margin:0">Penilaian Bapak/Ibu sudah kami terima.<br>' + esc(d.lembaga) + '</p></div></div>'); W.scrollTo(0, 0); }); } });
    }).catch(function () { ctx.el.innerHTML = '<div class="layar"><div class="sv-publik"><div class="catatan merah">' + ik('awas') + '<div>Tidak dapat memuat survei. Periksa koneksi internet lalu muat ulang.</div></div></div></div>'; });
  } });

  /* ---------- Hasil survei (pembimbing & admin) ---------- */
  function halHasil(peran, id) {
    var admin = peran === 'admin';
    A.Router.daftar(id, { peran: [peran], judul: 'Hasil Survei', kerangka: 'kartu', render: function (ctx) {
      var hs = A.HST[id] = A.HST[id] || { jenis: 'santri' };
      var tabs = [['santri', 'Santri'], admin ? ['pembimbing', 'Pembimbing'] : null, ['tpa', 'TPA/TPQ'], ['tautan', 'Tautan TPA']].filter(Boolean);
      var kepala = A.judulHal('Hasil Survei Akhir Program', 'Rekap jawaban santri, pembimbing & mitra TPA/TPQ', '<a class="btn garis" href="#/' + (admin ? 'a/laporan' : 'p/survei') + '">' + ik(admin ? 'laporan' : 'daftar') + (admin ? 'Laporan' : 'Isi survei saya') + '</a>') +
        '<div class="tab-garis">' + tabs.map(function (t) { return '<button data-tab="' + t[0] + '" class="' + (hs.jenis === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>';
      var pasang = function () { ctx.on('click', '[data-tab]', function (e, t) { hs.jenis = t.dataset.tab; ctx.segar(); }); };
      if (hs.jenis === 'tautan') return Q('survei.tautan', App().pp({})).then(function (d) {
        if (ctx.basi()) return;
        var dasar = location.origin + location.pathname.replace(/index\.html$/, '') + '#/survei-tpa?k=';
        ctx.el.innerHTML = kepala + '<div class="catatan">' + ik('info') + '<div>Kirim tautan ini ke <b>pengelola TPA/TPQ</b> lewat WhatsApp. Tiap TPA punya tautan sendiri dan bisa diisi tanpa login.</div></div>' +
          (d.tpa.length ? '<div class="kartu" style="padding:6px 12px"><div class="daftar">' + d.tpa.map(function (t) {
            var url = dasar + t.kode, pesan = 'Assalamu\'alaikum ' + (t.pengelola || 'Bapak/Ibu') + '. Terima kasih telah menerima santri Pondok Pesantren An-Nur di ' + t.nama + '. Mohon kesediaannya mengisi survei singkat (±3 menit): ' + url;
            var wa = t.hp ? 'https://wa.me/' + String(t.hp).replace(/^0/, '62').replace(/\D/g, '') + '?text=' + encodeURIComponent(pesan) : 'https://wa.me/?text=' + encodeURIComponent(pesan);
            return '<div class="item"><div class="isi"><b>' + esc(t.nama) + '</b><small>' + esc([t.desa ? 'Desa ' + t.desa : '', t.pengelola].filter(Boolean).join(' · ') || '-') + '</small></div>' + (t.sudah ? '<span class="lencana l-hadir">Sudah diisi</span>' : '<span class="lencana">Belum</span>') +
              '<a class="btn ikon" href="' + esc(wa) + '" target="_blank" rel="noopener" aria-label="Kirim lewat WhatsApp ke ' + esc(t.nama) + '">' + ik('wa') + '</a><button class="btn ikon" data-salin="' + esc(url) + '" aria-label="Salin tautan ' + esc(t.nama) + '">' + ik('salin') + '</button></div>';
          }).join('') + '</div></div>' : '<div class="kartu">' + UI.kosong('lokasi', 'Belum ada TPA', 'TPA muncul setelah santri memilih lokasi pengabdian.') + '</div>');
        pasang();
        ctx.on('click', '[data-salin]', function (e, b) { if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.salin).then(function () { UI.toast('Tautan disalin.'); }); });
      });
      return Q('survei.hasil', App().pp({ jenis: hs.jenis })).then(function (d) {
        if (ctx.basi()) return;
        var pct = d.target ? Math.round(d.responden / d.target * 100) : 0, no = 0;
        var blok = d.bagian.map(function (b) {
          return '<div class="kartu tumpuk"><h3 style="margin:0">' + esc(b.judul) + '</h3>' + b.soal.map(function (q) {
            no++; var h = '<div class="sv-hasil"><div class="sv-teks"><span class="sv-no">' + no + '</span>' + esc(q.teks) + '</div>';
            if (q.tipe === 'skala') {
              h += '<div class="baris antara kecil"><span>Rata-rata <b>' + q.rata.toFixed(2) + '</b> / 5</span><span><b>' + q.setuju + '%</b> setuju</span></div><div class="sv-dist">' + q.dist.map(function (n, i) { return '<i class="d' + (i + 1) + '" style="flex:' + (n || 0.0001) + '" title="' + esc(d.skala[i]) + ': ' + n + '">' + (n ? n : '') + '</i>'; }).join('') + '</div>';
            } else if (q.tipe === 'pilih' || q.tipe === 'banyak') {
              var mx = Math.max.apply(null, q.opsi.map(function (o) { return o.n; }).concat([1]));
              h += '<div class="sv-batang">' + q.opsi.map(function (o) { return '<div><span>' + esc(o.label) + '</span><div class="sv-b"><i style="width:' + Math.round(o.n / mx * 100) + '%"></i></div><b>' + o.n + '</b></div>'; }).join('') + '</div>';
            } else {
              h += q.teks_jawab.length ? '<div class="sv-kutip">' + q.teks_jawab.slice(0, hs['semua_' + q.id] ? 300 : 4).map(function (t) { return '<blockquote>' + esc(t.isi) + (t.dari ? '<small>' + esc(t.dari) + '</small>' : '') + '</blockquote>'; }).join('') +
                (q.teks_jawab.length > 4 && !hs['semua_' + q.id] ? '<button class="btn hantu kecil" data-semua="' + q.id + '">Lihat semua ' + q.teks_jawab.length + ' jawaban</button>' : '') + '</div>' : '<div class="kecil redup">Belum ada jawaban.</div>';
            }
            return h + '</div>';
          }).join('') + '</div>';
        }).join('');
        ctx.el.innerHTML = kepala + '<div class="kartu baris antara bungkus"><div><b style="font-size:22px">' + d.responden + '</b><span class="redup"> dari ' + d.target + ' ' + (hs.jenis === 'tpa' ? 'TPA/TPQ' : hs.jenis) + ' sudah mengisi (' + pct + '%)</span></div>' +
          '<button class="btn garis kecil" id="svXlsx"' + (d.responden ? '' : ' disabled') + '>' + ik('unduh') + 'Unduh Excel</button></div>' + (d.responden ? blok : '<div class="kartu">' + UI.kosong('daftar', 'Belum ada jawaban', 'Jawaban akan terekap otomatis di sini.') + '</div>');
        pasang();
        ctx.on('click', '[data-semua]', function (e, b) { hs['semua_' + b.dataset.semua] = 1; ctx.segar(); });
        ctx.on('click', '#svXlsx', function () { A.unduhXlsx(d.excel, d.excel.nama + '_' + String(d.excel.info.dicetak).slice(0, 10)); });
      });
    } });
  }

  /* ---------- Pop-up wajib: tampil sampai survei selesai diisi ---------- */
  var layarWajib = null;
  function tutupWajib() { if (!layarWajib) return; layarWajib.remove(); layarWajib = null; document.documentElement.classList.remove('sv-kunci'); }
  A.cekSurveiWajib = function () {
    var Sesi = A.Sesi, b = Sesi && Sesi.boot;
    if (!b || !b.me || b.me.wajibGanti || !b.survei || b.survei.sudah) return;
    if (!/^(santri|pembimbing)$/.test(b.me.peran)) return;
    if (/^#\/?(santri-masuk|staf-masuk|cek-sertifikat|survei-tpa)?($|\?)/.test(location.hash || '#/')) return;
    if (layarWajib && document.body.contains(layarWajib)) return;
    layarWajib = document.createElement('div');
    layarWajib.className = 'sv-wajib'; layarWajib.setAttribute('role', 'dialog'); layarWajib.setAttribute('aria-modal', 'true'); layarWajib.setAttribute('aria-labelledby', 'svWajibJudul');
    layarWajib.innerHTML = '<div class="sv-wajib-kotak"><div class="sv-wajib-kepala"><span class="ik-bulat emas">' + ik('daftar') + '</span><div><b id="svWajibJudul">Survei Akhir Pengabdian</b><small>Wajib diisi sebelum melanjutkan · ± 5 menit</small></div></div><div class="sv-wajib-isi" id="svWajibIsi"><div class="kartu">' + UI.kosong('jam', 'Memuat survei…', '') + '</div></div></div>';
    document.body.appendChild(layarWajib); document.documentElement.classList.add('sv-kunci');
    layarWajib.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); } }, true);
    var isi = $('#svWajibIsi', layarWajib), muat = function () {
      Q('survei.form', {}, { ttl: 0 }).then(function (d) {
        if (!layarWajib) return;
        if (!d.buka || d.saya) { b.survei = { sudah: !!d.saya, aksi: d.aksi }; Sesi.terapkanBoot(b); if (d.saya && d.aksi) return tampilSelesai(d.aksi); return tutupWajib(); }
        $('#svWajibJudul', layarWajib).textContent = d.def.judul;
        isi.innerHTML = '<p class="redup" style="margin:0 0 10px">' + esc(d.def.pengantar) + ' Pop-up ini akan tertutup setelah survei selesai dikirim.</p><div id="svFormW" class="tumpuk"></div>';
        A.FormSurvei($('#svFormW', isi), { def: d.def, kunciDraf: d.jenis, tombol: 'Kirim jawaban & lanjutkan',
          kirim: function (jw) { return T('survei.kirim', { jawaban: jw }).then(function (r) { b.survei = { sudah: true, aksi: r.aksi }; Sesi.terapkanBoot(b); tampilSelesai(r.aksi); return r; }); } });
      }).catch(function (e) {
        if (!layarWajib) return;
        isi.innerHTML = '<div class="catatan merah">' + ik('awas') + '<div>Survei belum bisa dimuat (' + esc(e.message || 'koneksi') + ').</div></div><button class="btn penuh" data-muat-ulang-sv>' + ik('segar') + 'Coba lagi</button>';
      });
    };
    function tampilSelesai(aksi) {
      isi.scrollTop = 0; layarWajib.scrollTop = 0;
      isi.innerHTML = '<div class="kartu tumpuk sv-selesai"><div class="tengah"><span class="sv-cek">' + ik('cek') + '</span><h2 style="margin:10px 0 4px">Jazakumullah khairan!</h2><p class="redup" style="margin:0">Jawaban Anda sudah tersimpan.</p></div>' +
        (aksi ? A.kartuAksiWali(aksi) : '') + '<button class="btn besar penuh" data-sv-selesai>' + ik('cek') + 'Selesai, lanjutkan</button></div>';
      UI.toast('Survei terkirim. Terima kasih!');
    }
    layarWajib.addEventListener('click', function (e) {
      if (e.target.closest('[data-sv-selesai]')) { tutupWajib(); if (A.Router && A.Router.muatUlang) A.Router.muatUlang(); }
      else if (e.target.closest('[data-muat-ulang-sv]')) { isi.innerHTML = '<div class="kartu">' + UI.kosong('jam', 'Memuat survei…', '') + '</div>'; muat(); }
    });
    muat();
  };
  W.addEventListener('hashchange', function () { setTimeout(A.cekSurveiWajib, 50); });
  if (A.Sesi && A.Sesi.boot) setTimeout(A.cekSurveiWajib, 0);

  halHasil('pembimbing', 'p/survei-hasil');
  halHasil('admin', 'a/survei-hasil');
})(window);
