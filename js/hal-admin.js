/* AN-NUR MENGABDI — hal-admin.js: dashboard, santri + impor, kelompok & penugasan, akun, lokasi, program & pengaturan, log. */
(function (W) {
  'use strict';
  var A = W.AN, esc = A.esc, ik = A.ik, $ = A.$, Q = A.Q, T = A.T, UI = A.UI, Sesi = A.Sesi, Router = A.Router;
  var AD = ['admin'];
  function App() { return W.App; }
  function pp(o) { return App().pp(o); }
  function formData(f) { var o = {}; A.$$('input,select,textarea', f).forEach(function (el) { if (!el.name) return; o[el.name] = el.type === 'checkbox' ? el.checked : el.value; }); return o; }
  function simpanForm(m, aksi, data, pesan, setelah) {
    var b = $('[data-simpan]', m.el); UI.sibuk(b, true, 'Menyimpan…');
    return T(aksi, data).then(function (r) { m.tutup(); UI.toast(pesan || 'Tersimpan.'); if (setelah) setelah(r); Router.muatUlang(); return r; })
      .catch(function (e) { UI.sibuk(b, false); UI.galat(e); if (e.fields) Object.keys(e.fields).forEach(function (k) { var el = $('[name="' + k + '"]', m.el); if (el) el.closest('.isian').classList.add('salah'); }); });
  }
  var sakelar = function (name, on, label) { return '<label class="baris antara" style="cursor:pointer"><span>' + label + '</span><span class="sakelar"><input type="checkbox" name="' + name + '"' + (on ? ' checked' : '') + '><span></span></span></label>'; };
  function kelOpsi(pilih, kosong) { return (kosong ? '<option value="">' + kosong + '</option>' : '') + App().daftarKelompok().map(function (k) { return '<option value="' + k.id + '"' + (k.id === pilih ? ' selected' : '') + '>' + esc(k.nama) + '</option>'; }).join(''); }
  function tampilPin(judul, pin, nama) {
    UI.modal({ judul: judul, html: '<div class="tumpuk tengah"><div class="bul emas" style="width:60px;height:60px;border-radius:50%;display:grid;place-items:center;margin:0 auto">' + ik('kunci') + '</div><p style="margin:0">PIN awal untuk <b>' + esc(nama) + '</b>:</p>' +
      '<div style="font-size:28px;font-weight:800;letter-spacing:.2em" class="angka">' + esc(pin) + '</div><div class="catatan emas" style="text-align:left">' + ik('awas') + '<div>Sampaikan langsung ke pemilik akun. PIN ini <b>hanya ditampilkan sekali</b> dan wajib diganti saat login pertama.</div></div></div>',
      kaki: '<button class="btn" data-tutup>Sudah saya catat</button>' });
  }

  /* ================= Dashboard ================= */
  Router.daftar('a/dashboard', { peran: AD, judul: 'Dashboard', kerangka: 'kartu',
    muat: function () { return [['adm.dash', pp({})]]; },
    render: function (ctx) {
      var hs = A.HST['a/dashboard'] = A.HST['a/dashboard'] || { kel: '' };
      return Q('adm.dash', pp(hs.kel ? { kelompok_id: hs.kel } : {})).then(function (d) {
        if (ctx.basi()) return;
        if (d.kosong) { ctx.el.innerHTML = '<div class="kartu">' + UI.kosong('kalender', 'Belum ada program', 'Buat program di menu Program & Pengaturan.', '<a class="btn" href="#/a/program">Buat program</a>') + '</div>'; return; }
        var ikonAksi = { UNGGAH: 'kamera', KOREKSI_ABSEN: 'pena', LOGIN_GAGAL: 'awas', AKUN_TERKUNCI: 'gembok', RESET_PIN: 'kunci', UBAH_PIN: 'kunci', LAPORAN: 'laporan', IMPOR_DATA: 'unggah', LOKASI_BARU: 'lokasi' };
        var teksAksi = { UNGGAH: 'mengunggah dokumentasi', KOREKSI_ABSEN: 'mengoreksi absensi', LOGIN_GAGAL: 'gagal login', AKUN_TERKUNCI: 'akun terkunci', RESET_PIN: 'mereset PIN', UBAH_PIN: 'mengganti PIN', LAPORAN: 'membuat laporan', IMPOR_DATA: 'mengimpor data', LOKASI_BARU: 'menambah lokasi', HP_DILENGKAPI: 'melengkapi nomor HP', UBAH_HP: 'mengubah nomor HP' };
        var k = d.total, h = d.hariIni;
        ctx.el.innerHTML = A.judulHal('Ringkasan Program', esc(d.program.nama) + ' · ' + esc(A.hariTgl(d.tanggal)), '<div class="baris"><select class="chip ' + (hs.kel ? 'on' : '') + '" id="fKel" aria-label="Filter kelompok">' + kelOpsi(hs.kel, 'Semua kelompok') + '</select></div>') +
          (d.juaraKemarin ? '<a class="kartu juara-kartu" href="#/a/peringkat">' + ik('piala') + '<div style="flex:1;min-width:0"><small>Pembimbing Teraktif kemarin</small><b>' + esc(d.juaraKemarin.nama) + '</b></div><span class="juara-skor">' + d.juaraKemarin.skor + '</span>' + ik('kanan') + '</a>' : '') +
          (d.verifMenunggu ? '<a class="catatan emas" href="#/a/verifikasi">' + ik('cekBul') + '<div style="flex:1"><b>' + d.verifMenunggu + ' foto menunggu verifikasi</b>. Kehadiran baru tercatat setelah foto diterima.</div>' + ik('kanan') + '</a>' : '') +
          (d.lokasiDiajukan ? '<a class="catatan emas" href="#/a/lokasi">' + ik('lokasi') + '<div style="flex:1"><b>' + d.lokasiDiajukan + ' lokasi baru</b> menunggu pemeriksaan.</div>' + ik('kanan') + '</a>' : '') +
          '<div class="grid4"><div class="stat"><div class="ik">' + ik('santri') + '</div><b class="angka">' + k.santri + '</b><span>Total santri</span></div><div class="stat"><div class="ik">' + ik('perisai') + '</div><b class="angka">' + k.pembimbing + '</b><span>Pembimbing</span></div>' +
          '<div class="stat"><div class="ik">' + ik('lapis') + '</div><b class="angka">' + k.kelompok + '</b><span>Kelompok</span></div><div class="stat"><div class="ik">' + ik('lokasi') + '</div><b class="angka">' + k.lokasi + '</b><span>Lokasi TPA/TPQ</span></div></div>' +
          '<div class="grid3 stat3"><div class="stat"><div class="ik">' + ik('cekBul') + '</div><b class="angka">' + h.sudah + '</b><span>Hadir hari ini' + (h.menunggu ? ' · ' + h.menunggu + ' menunggu verifikasi' : '') + '</span></div><a class="stat merah" href="#/a/absensi" style="color:inherit"><div class="ik">' + ik('jam') + '</div><b class="angka">' + h.belum + '</b><span>Belum kirim hari ini →</span></a>' +
          '<div class="stat emas"><div class="ik">' + ik('grafik') + '</div><b class="angka">' + h.persen + '%</b><span>Persentase pengiriman</span><div class="progres"><i style="width:' + h.persen + '%;background:var(--emas)"></i></div></div></div>' +
          '<div class="grid2 hp-satu" style="align-items:start"><div class="kartu"><div class="kartu-h"><h3>Kehadiran per Kelompok</h3><span class="kecil redup">rata-rata periode · target 80%</span></div>' +
          A.Grafik.batang(d.perKelompok.map(function (x) { return { l: x.nama, s: x.nama.replace(/Ibtida'?/i, 'Ibt').replace(/Tsanawi/i, 'Tsn').replace(/ Putera/i, ' Pa').replace(/ Puteri/i, ' Pi'), v: x.persen }; }), { target: 80, label: 'Kehadiran per kelompok' }) + '</div>' +
          '<div class="kartu"><div class="kartu-h"><h3>Tren Pengiriman Harian</h3><span class="kecil redup">% santri mengirim</span></div>' + (d.tren.length ? A.Grafik.garis(d.tren.map(function (x) { return { l: A.tgl(x.tanggal), s: x.tanggal.slice(8), v: x.persen }; }), { label: 'Tren harian' }) : UI.kosong('grafik', 'Program belum berjalan')) + '</div></div>' +
          '<div class="grid2 hp-satu" style="align-items:start"><div class="kartu"><div class="kartu-h"><h3>Sebaran Santri per Desa</h3></div>' + (d.perDesa.length ? A.Grafik.batangH(d.perDesa.map(function (x) { return { l: x.desa, v: x.jumlah }; }), { sufiks: '' }) : UI.kosong('lokasi', 'Belum ada data lokasi')) + '</div>' +
          '<div class="kartu"><div class="kartu-h"><h3>Aktivitas Terbaru</h3><a class="kecil tebal" href="#/a/log">Lihat semua</a></div>' + (d.aktivitas.length ? '<div class="aktivitas">' + d.aktivitas.map(function (a) {
            return '<div class="a"><span class="ik">' + ik(ikonAksi[a.aksi] || 'info') + '</span><div style="flex:1;min-width:0"><b>' + esc(a.nama || 'Sistem') + '</b> ' + esc(teksAksi[a.aksi] || a.aksi.toLowerCase().replace(/_/g, ' ')) + '<div class="kecil redup" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(a.detail) + '</div></div><small class="redup nw">' + esc(String(a.waktu).slice(11, 16)) + '</small></div>'; }).join('') + '</div>' : UI.kosong('daftar', 'Belum ada aktivitas')) + '</div></div>' +
          '<div class="kartu"><div class="kartu-h"><h3>Kehadiran hari ini per kelompok</h3></div>' + A.Grafik.batangH(d.perKelompok.map(function (x) { return { l: x.nama, v: x.hariIni }; }), { maks: 100, sufiks: '%', warna: function (v) { return v >= 80 ? '' : v >= 50 ? 'emas' : 'merah'; } }) + '</div>';
        $('#fKel', ctx.el).onchange = function () { hs.kel = this.value; ctx.segar(); };
      });
    } });

  /* ================= Santri ================= */
  Router.daftar('a/santri', { peran: AD, judul: 'Data Santri', kerangka: 'tabel',
    muat: function () { return [['adm.santri', pp({})], ['lokasi.daftar', {}]]; },
    render: function (ctx) {
      var hs = A.HST['a/santri'] = A.HST['a/santri'] || { q: '', kel: '', profil: '', aktif: '1', hal: 1 };
      return Promise.all([Q('adm.santri', pp({})), Q('lokasi.daftar', {})]).then(function (h) {
        if (ctx.basi()) return;
        var semua = h[0], lok = h[1], PER = 25;
        function saring() { var q = hs.q.toLowerCase(); return semua.filter(function (s) { return (!q || (s.nama + s.no_hp + s.lokasi).toLowerCase().indexOf(q) >= 0) && (!hs.kel || s.kelompok_id === hs.kel) && (!hs.profil || (hs.profil === 'lengkap') === s.profilLengkap) && (!hs.aktif || (hs.aktif === '1') === s.aktif); }); }
        function tabel() {
          var l = saring(), n = Math.max(1, Math.ceil(l.length / PER)); if (hs.hal > n) hs.hal = n;
          var pot = l.slice((hs.hal - 1) * PER, hs.hal * PER);
          return '<div class="tabel-w"><table class="tabel"><thead><tr><th>Nama</th><th>Kelompok</th><th class="sembunyi-hp">No. HP</th><th class="sembunyi-hp">Lokasi</th><th>Profil</th><th class="sembunyi-hp">PIN</th><th class="sembunyi-hp">Hadir</th><th></th></tr></thead><tbody>' +
            (pot.length ? pot.map(function (s) {
              return '<tr' + (s.aktif ? '' : ' style="opacity:.55"') + '><td><a href="#/a/santri-detail?id=' + s.id + '"><b>' + esc(s.nama) + '</b></a><div class="kecil redup">' + esc(s.id) + (s.terkunci ? ' · <span style="color:#DC2626">terkunci</span>' : '') + '</div></td><td class="nw">' + esc(s.kelompok) + '</td>' +
                '<td class="sembunyi-hp angka nw">' + esc(s.no_hp || '-') + '</td><td class="sembunyi-hp">' + esc(s.lokasi || '-') + '</td><td><span class="lencana ' + (s.profilLengkap ? 'l-hadir' : 'l-emas') + '">' + (s.profilLengkap ? 'Lengkap' : 'Belum') + '</span></td>' +
                '<td class="sembunyi-hp"><span class="lencana ' + (s.pin === 'Belum Ada' ? 'l-belum' : 'l-teal') + '">' + s.pin + '</span></td><td class="sembunyi-hp angka">' + s.hadir + '</td><td class="aksi"><button class="btn ikon" data-edit="' + s.id + '" aria-label="Ubah">' + ik('pena') + '</button></td></tr>'; }).join('')
              : '<tr><td colspan="8">' + UI.kosong('santri', semua.length ? 'Tidak ada yang cocok' : 'Belum ada santri', semua.length ? 'Ubah filter pencarian.' : 'Tambah satu per satu atau impor dari Excel/CSV.') + '</td></tr>') + '</tbody></table></div>' +
            '<div class="halaman"><span class="redup kecil">Menampilkan ' + (l.length ? (hs.hal - 1) * PER + 1 : 0) + '–' + Math.min(l.length, hs.hal * PER) + ' dari ' + l.length + '</span>' + (n > 1 ? '<div class="pil">' + Array.apply(null, { length: n }).map(function (x, i) { return n > 7 && Math.abs(i + 1 - hs.hal) > 2 && i !== 0 && i !== n - 1 ? (Math.abs(i + 1 - hs.hal) === 3 ? '<span>…</span>' : '') : '<button class="' + (i + 1 === hs.hal ? 'on' : '') + '" data-hal="' + (i + 1) + '">' + (i + 1) + '</button>'; }).join('') + '</div>' : '') + '</div>';
        }
        var tanpaHp = semua.filter(function (s) { return s.aktif && !s.no_hp; }).length;
        ctx.el.innerHTML = A.judulHal('Data Santri', semua.length + ' santri terdaftar', '<div class="baris"><button class="btn garis" id="eksS">' + ik('unduh') + 'Ekspor Excel</button><button class="btn garis" id="impor">' + ik('unggah') + 'Impor</button><button class="btn" id="tambah">' + ik('tambah') + 'Tambah Santri</button></div>') +
          (tanpaHp ? '<div class="catatan emas">' + ik('awas') + '<div><b>' + tanpaHp + ' santri belum punya nomor HP</b> sehingga belum punya PIN. Disarankan mengimpor nomor HP sebelum program dimulai agar akun tidak bisa diklaim orang lain.</div></div>' : '') +
          '<div class="baris bungkus"><div class="cari" style="flex:1;min-width:220px">' + ik('cari') + '<input class="masukan" id="q" placeholder="Cari nama, HP, lokasi…" value="' + esc(hs.q) + '"></div>' +
          '<select class="chip ' + (hs.kel ? 'on' : '') + '" data-f="kel">' + kelOpsi(hs.kel, 'Semua kelompok') + '</select>' +
          '<select class="chip ' + (hs.profil ? 'on' : '') + '" data-f="profil"><option value="">Semua profil</option><option value="lengkap"' + (hs.profil === 'lengkap' ? ' selected' : '') + '>Profil lengkap</option><option value="belum"' + (hs.profil === 'belum' ? ' selected' : '') + '>Belum lengkap</option></select>' +
          '<select class="chip ' + (hs.aktif ? 'on' : '') + '" data-f="aktif"><option value="">Aktif & nonaktif</option><option value="1"' + (hs.aktif === '1' ? ' selected' : '') + '>Aktif</option><option value="0"' + (hs.aktif === '0' ? ' selected' : '') + '>Nonaktif</option></select></div><div id="tb">' + tabel() + '</div>';
        var q = $('#q', ctx.el); q.oninput = A.debounce(function () { hs.q = q.value; hs.hal = 1; $('#tb', ctx.el).innerHTML = tabel(); }, 120);
        ctx.on('click', '#eksS', function (e, b) { A.eksporExcel('santri', App().pp({}), b); });
        ctx.on('change', '[data-f]', function (e, t) { hs[t.dataset.f] = t.value; hs.hal = 1; t.classList.toggle('on', !!t.value); $('#tb', ctx.el).innerHTML = tabel(); });
        ctx.on('click', '[data-hal]', function (e, t) { hs.hal = +t.dataset.hal; $('#tb', ctx.el).innerHTML = tabel(); });
        ctx.on('click', '#tambah', function () { formSantri(null, lok); });
        ctx.on('click', '[data-edit]', function (e, t) { formSantri(semua.filter(function (s) { return s.id === t.dataset.edit; })[0], lok); });
        ctx.on('click', '#impor', function () { formImpor(); });
      });
    } });

  function formSantri(s, lok) {
    s = s || { aktif: true };
    UI.modal({ kanan: true, judul: s.id ? 'Ubah Data Santri' : 'Tambah Santri', html: '<form class="tumpuk lega" id="fS" autocomplete="off">' +
      '<div class="isian"><label>Nama santri <span class="wajib">*</span></label><input class="masukan" name="nama" required value="' + esc(s.nama || '') + '"></div>' +
      '<div class="isian"><label>Kelompok <span class="wajib">*</span></label><select class="masukan" name="kelompok_id" required>' + kelOpsi(s.kelompok_id || App().kelompok(), '— Pilih kelompok —') + '</select></div>' +
      '<div class="isian"><label>Nomor HP/WhatsApp</label><input class="masukan" name="no_hp" inputmode="tel" placeholder="08…" value="' + esc(s.no_hp || '') + '"><small class="redup">PIN santri = 4 angka terakhir nomor ini.</small></div>' +
      (s.id && s.no_hp ? '<div class="catatan emas">' + ik('awas') + '<div>Mengubah nomor HP akan <b>mengganti PIN</b> santri. Santri akan diberi tahu saat login berikutnya.</div></div>' : '') +
      '<div class="isian"><label>Lokasi TPA/TPQ</label><select class="masukan" name="lokasi_id"><option value="">— Belum ditentukan —</option>' + lok.map(function (l) { return '<option value="' + l.id + '"' + (l.id === s.lokasi_id ? ' selected' : '') + '>' + esc(l.nama_tpa + ' · ' + l.desa) + '</option>'; }).join('') + '</select></div>' +
      sakelar('aktif', s.aktif !== false, 'Santri aktif') + '</form>',
      kaki: '<button class="btn garis" data-tutup>Batal</button><button class="btn" data-simpan>Simpan</button>',
      siap: function (m) { $('[data-simpan]', m.el).onclick = function () { var f = $('#fS', m.el); if (!f.reportValidity()) return; var d = formData(f); if (s.id) d.id = s.id; simpanForm(m, 'adm.santri.simpan', d, s.id ? 'Data santri diperbarui.' : 'Santri ditambahkan.'); }; } });
  }

  /* ---------- Impor (CSV / spreadsheet lama / program sebelumnya) ---------- */
  var ALIAS = { nama: ['nama', 'nama santri', 'nama_santri', 'nama lengkap', 'name'], kelompok: ['kelompok', 'kelompok pengabdian', 'grup', 'group', 'kelas'], no_hp: ['no_hp', 'no hp', 'hp', 'nomor hp', 'nomor_hp', 'whatsapp', 'wa', 'no wa', 'nomor whatsapp', 'telepon'], desa: ['desa', 'nama desa'], nama_tpa: ['nama_tpa', 'tpa', 'tpq', 'tpa/tpq', 'nama tpa', 'nama tpq'], pengelola: ['pengelola', 'nama pengelola'], hp_pengelola: ['hp_pengelola', 'hp pengelola', 'no hp pengelola'] };
  function csvKeObj(rows) {
    if (rows.length < 2) return [];
    var h = rows[0].map(function (x) { return String(x).toLowerCase().trim(); }), m = {};
    Object.keys(ALIAS).forEach(function (k) { for (var i = 0; i < ALIAS[k].length; i++) { var j = h.indexOf(ALIAS[k][i]); if (j >= 0) { m[k] = j; break; } } });
    return rows.slice(1).map(function (r) { var o = {}; Object.keys(m).forEach(function (k) { o[k] = String(r[m[k]] || '').trim(); }); return o; });
  }
  function formImpor() {
    var st = { sumber: 'csv', jenis: 'santri', rows: null, nama: '' }, progs = ((Sesi.boot || {}).programList || []).filter(function (p) { return p.id !== ((Sesi.boot || {}).program || {}).id; });
    var m = UI.modal({ judul: 'Impor Data', html: '<div class="tumpuk lega"><div class="segmen" style="justify-self:start"><button data-src="csv" class="on">Berkas CSV</button><button data-src="sheet">Spreadsheet lama</button>' + (progs.length ? '<button data-src="program">Program sebelumnya</button>' : '') + '</div><div id="iIsi"></div><div id="iHasil"></div></div>',
      kaki: '<button class="btn garis" data-tutup>Tutup</button><button class="btn garis" id="pindai">' + ik('cari') + 'Pindai (uji)</button><button class="btn" id="jalan" disabled>' + ik('unggah') + 'Jalankan Impor</button>' });
    function isi() {
      var h = '';
      if (st.sumber === 'csv') h = '<div class="isian"><label>Jenis data</label><select class="masukan" id="iJenis"><option value="santri">Santri</option><option value="pembimbing">Pembimbing</option><option value="lokasi">Lokasi TPA/TPQ</option></select></div>' +
        '<label class="kotak-tarik">' + ik('unggah') + '<b id="iNama">' + (st.nama ? esc(st.nama) + ' · ' + st.rows.length + ' baris' : 'Pilih berkas CSV') + '</b><span class="kecil">Dari Excel: Simpan Sebagai → CSV. Kolom dibaca berdasarkan nama header.</span><input type="file" accept=".csv,text/csv,text/plain" hidden id="iFile"></label>' +
        '<button class="btn hantu kecil" id="templat" style="justify-self:start">' + ik('unduh') + 'Unduh templat CSV</button>';
      else if (st.sumber === 'sheet') h = '<div class="catatan">' + ik('info') + '<div>Spreadsheet lama <b>hanya dibaca</b>, tidak diubah. Tab yang dikenali: <b>Santri</b> (atau tab pertama), <b>Pembimbing</b>, <b>Lokasi</b>. Harus bisa dibuka akun pemilik aplikasi.</div></div><div class="isian"><label>URL atau ID spreadsheet</label><input class="masukan" id="iUrl" placeholder="https://docs.google.com/spreadsheets/d/…"></div>';
      else h = '<div class="catatan">' + ik('info') + '<div>Salin santri aktif (nama, kelompok, HP, lokasi) dari program sebelumnya ke program aktif. Kelompok dicocokkan berdasarkan nama.</div></div><div class="isian"><label>Program asal</label><select class="masukan" id="iProg">' + progs.map(function (p) { return '<option value="' + p.id + '">' + esc(p.nama) + '</option>'; }).join('') + '</select></div>';
      h += '<div class="grid2">' + sakelar('timpa', false, 'Timpa data yang sudah ada') + (st.sumber !== 'program' ? sakelar('buatKel', true, 'Buat kelompok yang belum ada') : '') + '</div>';
      $('#iIsi', m.el).innerHTML = h;
      var j = $('#iJenis', m.el); if (j) { j.value = st.jenis; j.onchange = function () { st.jenis = j.value; }; }
      var fi = $('#iFile', m.el); if (fi) fi.onchange = function () { var f = fi.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { st.rows = csvKeObj(A.bacaCsv(r.result)); st.nama = f.name; $('#iNama', m.el).textContent = f.name + ' · ' + st.rows.length + ' baris'; }; r.readAsText(f); };
      var tp = $('#templat', m.el); if (tp) tp.onclick = function () {
        var T_ = { santri: [['nama', 'kelompok', 'no_hp', 'desa', 'nama_tpa'], ['Ahmad Fauzi', App().daftarKelompok()[0] ? App().daftarKelompok()[0].nama : 'Ibtida\' 1', '081234567890', 'Suluh', 'TPQ Al-Hidayah']],
          pembimbing: [['nama', 'no_hp', 'kelompok'], ['Ust. Ridwan', '081299998888', (App().daftarKelompok()[0] || {}).nama || '']], lokasi: [['desa', 'nama_tpa', 'pengelola', 'hp_pengelola'], ['Suluh', 'TPQ Al-Hidayah', 'Pak Ali', '081211112222']] }[st.jenis];
        A.unduhCsv('templat-' + st.jenis, T_[0], T_.slice(1));
      };
      $('#jalan', m.el).disabled = true; $('#iHasil', m.el).innerHTML = '';
    }
    function payload(dry) {
      var p = pp({ sumber: st.sumber, dryRun: dry, timpa: !!($('[name=timpa]', m.el) || {}).checked, buatKelompok: !$('[name=buatKel]', m.el) || $('[name=buatKel]', m.el).checked });
      if (st.sumber === 'csv') { if (!st.rows || !st.rows.length) throw new Error('Pilih berkas CSV yang berisi data.'); p.rows = st.rows; p.jenis = st.jenis; }
      if (st.sumber === 'sheet') { p.url = $('#iUrl', m.el).value; if (!p.url) throw new Error('Tempel URL spreadsheet.'); }
      if (st.sumber === 'program') p.dari_program = $('#iProg', m.el).value;
      return p;
    }
    function lapor(r) {
      var L = r.laporan;
      $('#iHasil', m.el).innerHTML = '<div class="kartu tipis tumpuk"><div class="baris antara"><b>' + (r.dryRun ? 'Hasil pindai (belum ada yang ditulis)' : 'Impor selesai') + '</b>' + (r.sumber && r.sumber.nama ? '<span class="lencana l-teal">' + esc(r.sumber.nama) + '</span>' : '') + '</div>' +
        '<div class="tabel-w"><table class="tabel lapor-tabel"><thead><tr><th>Data</th><th>Di sumber</th><th>Ditambah</th><th>Diperbarui</th><th>Dilewati</th></tr></thead><tbody>' + Object.keys(L).map(function (k) { var x = L[k]; return '<tr><td><b>' + k + '</b></td><td>' + x.sumber + '</td><td style="color:var(--hadir)"><b>' + x.ditambah + '</b></td><td>' + x.diperbarui + '</td><td class="redup">' + x.dilewati + '</td></tr>'; }).join('') + '</tbody></table></div>' +
        (r.peringatan.length ? '<details><summary class="kecil" style="cursor:pointer;color:var(--emas-d)">' + r.jumlahPeringatan + ' peringatan</summary><ul class="kecil" style="margin:6px 0 0;padding-left:18px">' + r.peringatan.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></details>' : '') + '</div>';
    }
    m.el.addEventListener('click', function (e) { var b = e.target.closest('[data-src]'); if (!b) return; st.sumber = b.dataset.src; A.$$('[data-src]', m.el).forEach(function (x) { x.classList.toggle('on', x === b); }); isi(); });
    $('#pindai', m.el).onclick = function () {
      var b = this, p; try { p = payload(true); } catch (e) { return UI.toast(e.message, 'peringatan'); }
      UI.sibuk(b, true, 'Memindai…');
      A.API.panggil('adm.impor', p, { batasMs: 300000 }).then(function (r) { UI.sibuk(b, false); lapor(r); $('#jalan', m.el).disabled = false; }).catch(function (e) { UI.sibuk(b, false); UI.galat(e); });
    };
    $('#jalan', m.el).onclick = function () {
      var b = this, p; try { p = payload(false); } catch (e) { return UI.toast(e.message, 'peringatan'); }
      UI.sibuk(b, true, 'Mengimpor…');
      T('adm.impor', p, { batasMs: 300000 }).then(function (r) { UI.sibuk(b, false); lapor(r); b.disabled = true; UI.toast('Impor selesai.'); Router.muatUlang(); Sesi.muatBoot().catch(function () { }); }).catch(function (e) { UI.sibuk(b, false); UI.galat(e); });
    };
    isi();
  }

  /* ================= Kelompok & penugasan ================= */
  Router.daftar('a/kelompok', { peran: AD, judul: 'Kelompok & Penugasan', kerangka: 'kartu',
    muat: function () { return [['adm.kelompok', pp({})], ['adm.pengguna', {}]]; },
    render: function (ctx) {
      return Promise.all([Q('adm.kelompok', pp({})), Q('adm.pengguna', {})]).then(function (h) {
        if (ctx.basi()) return;
        var kel = h[0], pb = h[1].filter(function (u) { return u.peran === 'pembimbing' && u.aktif; });
        ctx.el.innerHTML = A.judulHal('Kelompok & Penugasan', kel.length + ' kelompok · ' + pb.length + ' pembimbing aktif', '<button class="btn" id="tambahK">' + ik('tambah') + 'Tambah Kelompok</button>') +
          (kel.length ? '<div class="grid3" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">' + kel.map(function (k) {
            var p = k.santri ? Math.round(k.hadirHariIni / k.santri * 100) : 0;
            return '<div class="kartu kartu-kel"' + (k.aktif ? '' : ' style="opacity:.6"') + '><div class="baris antara"><h3>' + esc(k.nama) + '</h3><span class="lencana ' + (k.jenis === 'Puteri' ? 'l-garis-emas' : 'l-garis-teal') + '">' + esc(k.jenis) + '</span></div>' +
              '<div class="baris redup kecil">' + ik('santri') + k.santri + ' santri' + (k.aktif ? '' : ' · nonaktif') + '</div>' +
              '<div class="baris antara"><div class="tumpuk-av">' + (k.pembimbing.length ? k.pembimbing.slice(0, 4).map(function (u) { return '<div class="avatar kecil" title="' + esc(u.nama) + '">' + esc(A.inisial(u.nama)) + '</div>'; }).join('') : '<span class="kecil" style="color:var(--alpa)">Belum ada pembimbing</span>') + '</div><span class="kecil redup">' + esc(k.pembimbing.map(function (u) { return u.nama; }).join(', ')) + '</span></div>' +
              '<div><div class="baris antara kecil"><span class="redup">Kehadiran hari ini</span><b class="angka">' + k.hadirHariIni + '/' + k.santri + '</b></div><div class="progres"><i style="width:' + p + '%"></i></div></div>' +
              '<div class="baris"><button class="btn garis kecil" data-tugas="' + k.id + '">' + ik('orang2') + 'Atur pembimbing</button><button class="btn ikon" data-ubahk="' + k.id + '" aria-label="Ubah kelompok">' + ik('pena') + '</button></div></div>';
          }).join('') + '</div>' : '<div class="kartu">' + UI.kosong('lapis', 'Belum ada kelompok') + '</div>');
        ctx.on('click', '[data-tugas]', function (e, t) {
          var k = kel.filter(function (x) { return x.id === t.dataset.tugas; })[0], ada = k.pembimbing.map(function (u) { return u.id; });
          UI.modal({ judul: 'Pembimbing ' + k.nama, html: (pb.length ? '<div class="pilihan-kartu">' + pb.map(function (u) { return '<label><input type="checkbox" value="' + u.id + '"' + (ada.indexOf(u.id) >= 0 ? ' checked' : '') + '><div class="avatar kecil">' + esc(A.inisial(u.nama)) + '</div><div><b>' + esc(u.nama) + '</b><small>' + esc(u.kelompok.map(function (x) { return x.nama; }).join(', ') || 'Belum bertugas') + '</small></div></label>'; }).join('') + '</div>'
            : UI.kosong('perisai', 'Belum ada akun pembimbing', 'Tambahkan di menu Pembimbing & Admin.')) + '<p class="kecil redup">Satu kelompok boleh dibimbing beberapa pembimbing, dan satu pembimbing boleh menangani beberapa kelompok.</p>',
            kaki: '<button class="btn garis" data-tutup>Batal</button><button class="btn" data-simpan>Simpan</button>',
            siap: function (m) { $('[data-simpan]', m.el).onclick = function () { simpanForm(m, 'adm.penugasan.simpan', { kelompok_id: k.id, user_ids: A.$$('input:checked', m.el).map(function (x) { return x.value; }) }, 'Penugasan disimpan.'); }; } });
        });
        function formK(k) {
          k = k || { aktif: true, jenis: 'Putera' };
          UI.modal({ judul: k.id ? 'Ubah Kelompok' : 'Tambah Kelompok', html: '<form id="fK" class="tumpuk lega"><div class="isian"><label>Nama kelompok <span class="wajib">*</span></label><input class="masukan" name="nama" required value="' + esc(k.nama || '') + '"></div>' +
            '<div class="isian"><label>Jenis</label><select class="masukan" name="jenis"><option' + (k.jenis === 'Putera' ? ' selected' : '') + '>Putera</option><option' + (k.jenis === 'Puteri' ? ' selected' : '') + '>Puteri</option></select></div>' + sakelar('aktif', k.aktif, 'Kelompok aktif') + '</form>',
            kaki: '<button class="btn garis" data-tutup>Batal</button><button class="btn" data-simpan>Simpan</button>',
            siap: function (m) { $('[data-simpan]', m.el).onclick = function () { var f = $('#fK', m.el); if (!f.reportValidity()) return; var d = pp(formData(f)); if (k.id) d.id = k.id; simpanForm(m, 'adm.kelompok.simpan', d, 'Kelompok disimpan.', function () { Sesi.muatBoot().then(function () { App().gambarUlangShell(); }).catch(function () { }); }); }; } });
        }
        ctx.on('click', '#tambahK', function () { formK(); });
        ctx.on('click', '[data-ubahk]', function (e, t) { formK(kel.filter(function (x) { return x.id === t.dataset.ubahk; })[0]); });
      });
    } });

  /* ================= Akun pembimbing & admin ================= */
  Router.daftar('a/akun', { peran: AD, judul: 'Pembimbing & Admin', kerangka: 'tabel',
    muat: function () { return [['adm.pengguna', {}]]; },
    render: function (ctx) {
      var hs = A.HST['a/akun'] = A.HST['a/akun'] || { tab: 'pembimbing' };
      return Q('adm.pengguna', {}).then(function (semua) {
        if (ctx.basi()) return;
        var list = semua.filter(function (u) { return u.peran === hs.tab; });
        ctx.el.innerHTML = A.judulHal('Pembimbing & Admin', 'Akun yang bisa masuk ke menu Pembimbing/Admin.', '<button class="btn" id="tambahA">' + ik('tambah') + 'Tambah Akun</button>') +
          '<div class="tab-garis"><button data-tab="pembimbing" class="' + (hs.tab === 'pembimbing' ? 'on' : '') + '">Pembimbing (' + semua.filter(function (u) { return u.peran === 'pembimbing'; }).length + ')</button><button data-tab="admin" class="' + (hs.tab === 'admin' ? 'on' : '') + '">Admin Utama (' + semua.filter(function (u) { return u.peran === 'admin'; }).length + ')</button></div>' +
          '<div class="tabel-w"><table class="tabel"><thead><tr><th>Nama</th><th class="sembunyi-hp">No. HP</th>' + (hs.tab === 'pembimbing' ? '<th>Kelompok</th>' : '') + '<th>Status PIN</th><th class="sembunyi-hp">Aktif</th><th></th></tr></thead><tbody>' +
          (list.length ? list.map(function (u) {
            return '<tr' + (u.aktif ? '' : ' style="opacity:.55"') + '><td><div class="baris"><div class="avatar kecil">' + esc(A.inisial(u.nama)) + '</div><div><b>' + esc(u.nama) + '</b><div class="kecil redup">' + esc(u.id) + '</div></div></div></td><td class="sembunyi-hp angka nw">' + esc(u.no_hp || '-') + '</td>' +
              (hs.tab === 'pembimbing' ? '<td>' + (u.kelompok.length ? u.kelompok.map(function (k) { return '<span class="lencana l-teal" style="margin:2px">' + esc(k.nama) + '</span>'; }).join('') : '<span class="redup kecil">Belum bertugas</span>') + '</td>' : '') +
              '<td>' + (u.terkunci ? '<span class="lencana l-alpa">Terkunci</span>' : u.wajibGanti ? '<span class="lencana l-emas">Wajib ganti</span>' : '<span class="lencana l-hadir">Sudah ganti</span>') + '</td><td class="sembunyi-hp">' + (u.aktif ? 'Ya' : 'Tidak') + '</td>' +
              '<td class="aksi">' + (u.terkunci ? '<button class="btn kecil hantu" data-buka="' + u.id + '">Buka</button>' : '') + '<button class="btn kecil hantu" data-reset="' + u.id + '">' + ik('kunci') + '<span class="sembunyi-hp">Reset PIN</span></button><button class="btn ikon" data-edit="' + u.id + '" aria-label="Ubah">' + ik('pena') + '</button></td></tr>'; }).join('')
            : '<tr><td colspan="6">' + UI.kosong('perisai', 'Belum ada akun') + '</td></tr>') + '</tbody></table></div>';
        ctx.on('click', '[data-tab]', function (e, t) { hs.tab = t.dataset.tab; ctx.segar(); });
        ctx.on('click', '#tambahA', function () { formAkun({ peran: hs.tab, aktif: true, kelompok: [] }); });
        ctx.on('click', '[data-edit]', function (e, t) { formAkun(semua.filter(function (u) { return u.id === t.dataset.edit; })[0]); });
        ctx.on('click', '[data-buka]', function (e, b) { UI.sibuk(b, true, ''); T('adm.bukaKunci', { jenis: 'pengguna', id: b.dataset.buka }).then(function () { UI.toast('Akun dibuka.'); Router.muatUlang(); }).catch(function (er) { UI.sibuk(b, false); UI.galat(er); }); });
        ctx.on('click', '[data-reset]', function (e, b) {
          var u = semua.filter(function (x) { return x.id === b.dataset.reset; })[0];
          UI.konfirmasi({ judul: 'Reset PIN ' + u.nama + '?', pesan: 'PIN akan direset ' + (u.peran === 'pembimbing' && u.no_hp ? 'ke 4 angka terakhir nomor HP' : 'ke PIN acak baru') + ' dan pengguna <b>wajib mengganti</b> saat login berikutnya. Sesi yang sedang berjalan akan berakhir.', ya: 'Reset PIN', bahaya: true })
            .then(function (ya) { if (!ya) return; T('adm.pengguna.resetPin', { id: u.id }).then(function (r) { tampilPin('PIN berhasil direset', r.pinAwal, u.nama); Router.muatUlang(); }).catch(UI.galat); });
        });
      });
    } });
  function formAkun(u) {
    var kids = (u.kelompok || []).map(function (k) { return k.id; });
    UI.modal({ kanan: true, judul: u.id ? 'Ubah Akun' : 'Tambah Akun', html: '<form id="fA" class="tumpuk lega" autocomplete="off"><div class="isian"><label>Nama <span class="wajib">*</span></label><input class="masukan" name="nama" required value="' + esc(u.nama || '') + '" placeholder="Contoh: Ust. Ridwan"></div>' +
      '<div class="isian"><label>Peran</label><select class="masukan" name="peran"><option value="pembimbing"' + (u.peran === 'pembimbing' ? ' selected' : '') + '>Pembimbing</option><option value="admin"' + (u.peran === 'admin' ? ' selected' : '') + '>Admin Utama</option></select></div>' +
      '<div class="isian"><label>Nomor HP/WhatsApp <span class="wajib" id="wajibHp">*</span></label><input class="masukan" name="no_hp" inputmode="tel" placeholder="08…" value="' + esc(u.no_hp || '') + '"><small class="redup">PIN awal pembimbing = 4 angka terakhir nomor ini.</small></div>' +
      '<div class="isian" id="kelBox"><label>Kelompok bimbingan</label><div class="pilihan-kartu">' + App().daftarKelompok().map(function (k) { return '<label><input type="checkbox" name="k_' + k.id + '"' + (kids.indexOf(k.id) >= 0 ? ' checked' : '') + '><div><b>' + esc(k.nama) + '</b></div></label>'; }).join('') + '</div></div>' +
      sakelar('aktif', u.aktif !== false, 'Akun aktif') + (u.id ? '<div class="catatan">' + ik('info') + '<div>Mengubah nomor HP akan membuat ulang PIN awal dan mewajibkan penggantian PIN.</div></div>' : '<div class="catatan">' + ik('info') + '<div>Akun admin baru mendapat PIN acak 6 angka yang ditampilkan sekali setelah disimpan.</div></div>') + '</form>',
      kaki: '<button class="btn garis" data-tutup>Batal</button><button class="btn" data-simpan>Simpan</button>',
      siap: function (m) {
        var per = $('[name=peran]', m.el), sinkron = function () { $('#kelBox', m.el).hidden = per.value !== 'pembimbing'; $('#wajibHp', m.el).hidden = per.value !== 'pembimbing'; };
        per.onchange = sinkron; sinkron();
        $('[data-simpan]', m.el).onclick = function () {
          var f = $('#fA', m.el); if (!f.reportValidity()) return;
          var d = formData(f), kel = Object.keys(d).filter(function (k) { return k.indexOf('k_') === 0 && d[k]; }).map(function (k) { return k.slice(2); });
          var data = { id: u.id, nama: d.nama, peran: d.peran, no_hp: d.no_hp, aktif: d.aktif, kelompok_ids: kel };
          simpanForm(m, 'adm.pengguna.simpan', data, u.id ? 'Akun diperbarui.' : 'Akun ditambahkan.', function (r) { if (r.pinAwal && (!u.id || u.no_hp !== d.no_hp)) tampilPin(u.id ? 'PIN awal dibuat ulang' : 'Akun dibuat', r.pinAwal, d.nama); });
        };
      } });
  }

  /* ================= Lokasi ================= */
  Router.daftar('a/lokasi', { peran: AD, judul: 'Lokasi Pengabdian', kerangka: 'tabel',
    muat: function () { return [['adm.lokasi', {}]]; },
    render: function (ctx) {
      var hs = A.HST['a/lokasi'] = A.HST['a/lokasi'] || { tab: 'semua', q: '' };
      return Q('adm.lokasi', {}).then(function (semua) {
        if (ctx.basi()) return;
        var n = { diajukan: 0, nonaktif: 0 }; semua.forEach(function (l) { if (n[l.status] !== undefined) n[l.status]++; });
        function tabel() {
          var q = hs.q.toLowerCase(), list = semua.filter(function (l) { return (hs.tab === 'semua' ? l.status !== 'nonaktif' : l.status === hs.tab) && (!q || (l.desa + l.nama_tpa + l.pengelola).toLowerCase().indexOf(q) >= 0); });
          return '<div class="tabel-w"><table class="tabel"><thead><tr><th>Desa</th><th>TPA/TPQ</th><th class="sembunyi-hp">Pengelola</th><th>Santri</th><th>Status</th><th></th></tr></thead><tbody>' + (list.length ? list.map(function (l) {
            return '<tr' + (l.mirip.length ? ' style="box-shadow:inset 3px 0 0 var(--emas)"' : '') + '><td>' + esc(l.desa) + '</td><td><b>' + esc(l.nama_tpa) + '</b>' + (l.mirip.length ? '<div class="kecil" style="color:var(--emas-d)">Mirip dengan: ' + esc(l.mirip.map(function (x) { return x.nama_tpa + ' – ' + x.desa; }).join(', ')) + '</div>' : '') + '</td>' +
              '<td class="sembunyi-hp">' + esc(l.pengelola || '-') + (l.hp_pengelola ? '<div class="kecil redup">' + esc(l.hp_pengelola) + '</div>' : '') + '</td><td><button class="btn kecil hantu" data-santri="' + l.id + '">' + l.santri.length + ' santri</button></td>' +
              '<td><span class="lencana ' + { diajukan: 'l-emas', disetujui: 'l-hadir', nonaktif: 'l-belum' }[l.status] + '">' + esc(l.status) + '</span></td><td class="aksi">' + (l.status === 'diajukan' ? '<button class="btn kecil" data-setujui="' + l.id + '">Setujui</button>' : '') +
              (l.status !== 'nonaktif' ? '<button class="btn ikon" data-gabung="' + l.id + '" title="Gabungkan" aria-label="Gabungkan">' + ik('gabung') + '</button>' : '') + '<button class="btn ikon" data-edit="' + l.id + '" aria-label="Ubah">' + ik('pena') + '</button><button class="btn ikon" style="color:#DC2626" data-hapus-lok="' + l.id + '" title="Hapus" aria-label="Hapus lokasi">' + ik('sampah') + '</button></td></tr>'; }).join('')
            : '<tr><td colspan="6">' + UI.kosong('lokasi', 'Tidak ada lokasi') + '</td></tr>') + '</tbody></table></div>';
        }
        ctx.el.innerHTML = A.judulHal('Lokasi Pengabdian', semua.filter(function (l) { return l.status !== 'nonaktif'; }).length + ' lokasi aktif', '<div class="baris">' + (((Sesi.boot || {}).badge || {}).usulanLokasi ? '<a class="btn garis" href="#/a/usulan-lokasi">' + ik('lokasi') + 'Usulan perbaikan <span class="lencana l-emas" style="margin-left:4px">' + Sesi.boot.badge.usulanLokasi + '</span></a>' : '<a class="btn garis" href="#/a/usulan-lokasi">' + ik('lokasi') + 'Usulan perbaikan</a>') + '<button class="btn garis" id="eksL">' + ik('unduh') + 'Ekspor Excel</button><button class="btn" id="tambahL">' + ik('tambah') + 'Tambah Lokasi</button></div>') +
          '<div class="tab-garis">' + [['semua', 'Semua'], ['diajukan', 'Diajukan (' + n.diajukan + ')'], ['nonaktif', 'Nonaktif (' + n.nonaktif + ')']].map(function (t) { return '<button data-tab="' + t[0] + '" class="' + (hs.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>' +
          '<div class="cari">' + ik('cari') + '<input class="masukan" id="q" placeholder="Cari desa, TPA/TPQ, pengelola…" value="' + esc(hs.q) + '"></div><div id="tb">' + tabel() + '</div>';
        var q = $('#q', ctx.el); q.oninput = A.debounce(function () { hs.q = q.value; $('#tb', ctx.el).innerHTML = tabel(); }, 120);
        var cari = function (id) { return semua.filter(function (l) { return l.id === id; })[0]; };
        ctx.on('click', '#eksL', function (e, b) { A.eksporExcel('lokasi', App().pp({}), b); });
        ctx.on('click', '[data-tab]', function (e, t) { hs.tab = t.dataset.tab; ctx.segar(); });
        ctx.on('click', '#tambahL', function () { formLok({ status: 'disetujui' }); });
        ctx.on('click', '[data-edit]', function (e, t) { formLok(cari(t.dataset.edit)); });
        ctx.on('click', '[data-setujui]', function (e, b) { var l = cari(b.dataset.setujui); UI.sibuk(b, true, ''); T('adm.lokasi.simpan', Object.assign({}, l, { status: 'disetujui' })).then(function () { UI.toast('Lokasi disetujui.'); Router.muatUlang(); }).catch(function (er) { UI.sibuk(b, false); UI.galat(er); }); });
        ctx.on('click', '[data-santri]', function (e, t) { var l = cari(t.dataset.santri); UI.modal({ judul: l.nama_tpa + ' · ' + l.desa, html: l.santri.length ? '<div class="daftar">' + l.santri.map(function (s) { return '<a class="item klik" href="#/a/santri-detail?id=' + s.id + '" data-tutup style="color:inherit"><div class="avatar kecil">' + esc(A.inisial(s.nama)) + '</div><div class="isi"><b>' + esc(s.nama) + '</b><small>' + esc(s.kelompok) + '</small></div></a>'; }).join('') + '</div>' : UI.kosong('santri', 'Belum ada santri di lokasi ini') }); });
        ctx.on('click', '[data-hapus-lok]', function (e, t) {
          var l = cari(t.dataset.hapusLok);
          A.konfirmasiHapus({ judul: 'Hapus lokasi ini?', pesan: '<b>' + esc(l.nama_tpa + ' – ' + l.desa) + '</b> akan dihapus permanen.' + (l.santri.length ? ' Lokasi <b>' + l.santri.length + ' santri</b> akan dikosongkan dan mereka perlu memilih lokasi lagi.' : '') + ' Bila lokasi ini sebenarnya sama dengan lokasi lain, gunakan <b>Gabungkan</b> agar data santri dipindahkan, bukan dikosongkan.', ya: 'Hapus lokasi' })
            .then(function (r) { if (!r) return; T('adm.lokasi.hapus', { id: l.id }).then(function (h) { UI.toast('Lokasi dihapus' + (h.santri ? ' · ' + h.santri + ' santri dikosongkan lokasinya' : '') + '.'); Router.muatUlang(); }).catch(UI.galat); });
        });
        ctx.on('click', '[data-gabung]', function (e, t) {
          var l = cari(t.dataset.gabung), lain = semua.filter(function (x) { return x.id !== l.id && x.status !== 'nonaktif'; });
          UI.modal({ judul: 'Gabungkan lokasi ganda', html: '<div class="tumpuk"><div class="isian"><label>Lokasi yang dipertahankan</label><select class="masukan" id="gT">' + lain.map(function (x) { return '<option value="' + x.id + '"' + (l.mirip.some(function (m) { return m.id === x.id; }) ? ' selected' : '') + '>' + esc(x.nama_tpa + ' – ' + x.desa) + '</option>'; }).join('') + '</select></div>' +
            '<div class="isian"><label>Lokasi yang digabung (akan dinonaktifkan)</label><input class="masukan" readonly value="' + esc(l.nama_tpa + ' – ' + l.desa) + '"></div><div class="catatan emas">' + ik('info') + '<div><b>' + l.santri.length + ' santri</b> dan dokumentasinya akan dipindahkan ke lokasi yang dipertahankan.</div></div></div>',
            kaki: '<button class="btn garis" data-tutup>Batal</button><button class="btn" data-simpan>' + ik('gabung') + 'Gabungkan</button>',
            siap: function (m) { $('[data-simpan]', m.el).onclick = function () { simpanForm(m, 'adm.lokasi.gabung', { pertahankan: $('#gT', m.el).value, gabung: l.id }, 'Lokasi digabungkan.'); }; } });
        });
      });
    } });
  function formLok(l) {
    UI.modal({ judul: l.id ? 'Ubah Lokasi' : 'Tambah Lokasi', html: '<form id="fL" class="tumpuk lega"><div class="grid2 hp-1"><div class="isian"><label>Desa <span class="wajib">*</span></label><input class="masukan" name="desa" required value="' + esc(l.desa || '') + '"></div><div class="isian"><label>Nama TPA/TPQ <span class="wajib">*</span></label><input class="masukan" name="nama_tpa" required value="' + esc(l.nama_tpa || '') + '"></div></div>' +
      '<div class="grid2 hp-1"><div class="isian"><label>Pengelola</label><input class="masukan" name="pengelola" value="' + esc(l.pengelola || '') + '"></div><div class="isian"><label>HP pengelola</label><input class="masukan" name="hp_pengelola" inputmode="tel" value="' + esc(l.hp_pengelola || '') + '"></div></div>' +
      '<div class="grid2 hp-1"><div class="isian"><label>Jenis</label><select class="masukan" name="jenis">' + ['', 'TPA', 'TPQ', 'MDTA', 'Rumah Tahfidz', 'Majelis Taklim'].map(function (j) { return '<option value="' + j + '"' + ((l.jenis || '') === j ? ' selected' : '') + '>' + (j || '– pilih –') + '</option>'; }).join('') + '</select></div><div class="isian"><label>Kecamatan</label><input class="masukan" name="kecamatan" value="' + esc(l.kecamatan || '') + '"></div></div>' +
      '<div class="isian"><label>Alamat (jalan / dusun / RT-RW)</label><input class="masukan" name="alamat" value="' + esc(l.alamat || '') + '"></div>' +
      '<div class="grid2 hp-1"><div class="isian"><label>Kabupaten</label><input class="masukan" name="kabupaten" value="' + esc(l.kabupaten || '') + '"></div><div class="isian"><label>Lokasi peta</label><input class="masukan" name="peta" placeholder="Tautan Google Maps / 1.04, 102.88" value="' + esc(l.peta || '') + '"></div></div>' +
      '<div class="grid2 hp-1"><div class="isian"><label>Jumlah murid</label><input class="masukan" name="jml_murid" inputmode="numeric" value="' + esc(l.jml_murid || '') + '"></div><div class="isian"><label>Jumlah ustadz/ah</label><input class="masukan" name="jml_ustadz" inputmode="numeric" value="' + esc(l.jml_ustadz || '') + '"></div></div>' +
      '<div class="isian"><label>Keterangan</label><input class="masukan" name="keterangan" placeholder="Jadwal mengaji, catatan khusus…" value="' + esc(l.keterangan || '') + '"></div>' +
      '<div class="isian"><label>Status</label><select class="masukan" name="status">' + ['disetujui', 'diajukan', 'nonaktif'].map(function (s) { return '<option' + (l.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div></form>',
      kaki: '<button class="btn garis" data-tutup>Batal</button><button class="btn" data-simpan>Simpan</button>',
      siap: function (m) { $('[data-simpan]', m.el).onclick = function () { var f = $('#fL', m.el); if (!f.reportValidity()) return; var d = formData(f); if (l.id) d.id = l.id; simpanForm(m, 'adm.lokasi.simpan', d, 'Lokasi disimpan.', function () { Sesi.muatBoot().then(function () { App().pasangShell(Router.saatIni, A.Halaman[Router.saatIni]); }).catch(function () { }); }); }; } });
  }

  /* ================= Program & pengaturan ================= */
  Router.daftar('a/program', { peran: AD, judul: 'Program & Pengaturan', kerangka: 'kartu',
    muat: function () { return [['adm.program', {}], ['adm.pengaturan', {}]]; },
    render: function (ctx) {
      var hs = A.HST['a/program'] = A.HST['a/program'] || { tab: 'program' };
      return Promise.all([Q('adm.program', {}), Q('adm.pengaturan', {})]).then(function (h) {
        if (ctx.basi()) return;
        var prog = h[0], set = h[1].nilai, isi;
        if (hs.tab === 'program') {
          isi = '<div class="tabel-w"><table class="tabel"><thead><tr><th>Program</th><th>Tanggal</th><th class="sembunyi-hp">Durasi</th><th class="sembunyi-hp">Batas kirim</th><th class="sembunyi-hp">Santri</th><th>Status</th><th></th></tr></thead><tbody>' + prog.map(function (p) {
            return '<tr><td><b>' + esc(p.nama) + '</b><div class="kecil redup">' + esc(p.tahun) + ' · ' + p.kelompok + ' kelompok</div></td><td class="nw">' + esc(A.tgl(p.tgl_mulai)) + ' – ' + esc(A.tgl(p.tgl_selesai)) + '</td><td class="sembunyi-hp">' + p.durasi + ' hari</td><td class="sembunyi-hp">' + esc(p.jam_batas) + ' WIB</td><td class="sembunyi-hp">' + p.santri + '</td>' +
              '<td><span class="lencana ' + { persiapan: 'l-belum', aktif: 'l-hadir', selesai: 'l-izin', arsip: 'l-belum' }[p.status] + '">' + esc(p.status) + '</span></td><td class="aksi"><button class="btn ikon" data-edit="' + p.id + '" aria-label="Ubah">' + ik('pena') + '</button></td></tr>'; }).join('') + '</tbody></table></div>' +
            '<div class="catatan">' + ik('info') + '<div>Hanya satu program yang bisa <b>aktif</b>. Program yang selesai tetap bisa dibuka sebagai arsip lewat pilihan program di bilah atas.</div></div>';
        } else {
          isi = '<form id="fSet" class="tumpuk lega"><div class="kartu tumpuk"><h3>Identitas di laporan</h3><div class="grid2 hp-1"><div class="isian"><label>Nama lembaga</label><input class="masukan" name="nama_lembaga" value="' + esc(set.nama_lembaga || '') + '"></div><div class="isian"><label>Alamat / kota</label><input class="masukan" name="alamat_lembaga" value="' + esc(set.alamat_lembaga || '') + '"></div></div></div>' +
            '<div class="kartu tumpuk"><h3>Aturan absensi & unggahan</h3>' + sakelar('wajib_verifikasi', /^ya/i.test(set.wajib_verifikasi || 'ya'), 'Foto wajib diverifikasi pembimbing sebelum dihitung hadir') + sakelar('pembimbing_boleh_koreksi', /^ya/i.test(set.pembimbing_boleh_koreksi), 'Pembimbing boleh menandai Izin / Tidak Hadir') +
            sakelar('ganti_foto_hari_sama', /^ya/i.test(set.ganti_foto_hari_sama), 'Santri boleh mengganti foto di hari yang sama (sebelum jam batas)') +
            '<div class="grid3"><div class="isian"><label>Ukuran foto maks (KB)</label><input class="masukan" type="number" min="200" max="4000" name="maks_foto_kb" value="' + esc(set.maks_foto_kb || 1500) + '"></div><div class="isian"><label>Sesi santri (jam)</label><input class="masukan" type="number" min="1" max="72" name="sesi_santri_jam" value="' + esc(set.sesi_santri_jam || 12) + '"></div><div class="isian"><label>Sesi pembimbing/admin (jam)</label><input class="masukan" type="number" min="1" max="24" name="sesi_staf_jam" value="' + esc(set.sesi_staf_jam || 8) + '"></div></div></div>' +
            '<div class="kartu tumpuk"><h3>' + ik('piala') + ' Pembimbing Teraktif</h3>' + sakelar('peringkat_aktif', /^ya/i.test(set.peringkat_aktif || 'ya'), 'Nilai pembimbing otomatis setiap hari') +
            '<div class="grid2 hp-1"><div class="isian"><label>Jam aktif mulai dihitung</label><input class="masukan" type="time" name="peringkat_mulai" value="' + esc(set.peringkat_mulai || '05:00') + '"><small class="redup">Foto yang masuk sebelum jam ini dianggap masuk pada jam ini.</small></div><div class="isian"><label>Jam penutupan (hasil dikunci)</label><input class="masukan" type="time" name="peringkat_tutup" value="' + esc(set.peringkat_tutup || '22:00') + '"><small class="redup">Verifikasi setelah jam ini tidak dihitung untuk hari itu.</small></div></div>' +
            '<div class="isian"><label>Bobot penilaian (total <b id="totBobot">100</b>)</label><div class="bobot-grid">' + [['bobot_cepat', 'Kecepatan verifikasi', 30], ['bobot_tuntas', 'Ketuntasan verifikasi', 25], ['bobot_hadir', 'Kehadiran kelompok', 25], ['bobot_wa', 'Tindak lanjut WhatsApp', 10], ['bobot_bina', 'Kualitas pembinaan', 10]].map(function (b) {
              return '<label class="bobot-item"><span>' + b[1] + '</span><input class="masukan" type="number" min="0" max="100" inputmode="numeric" name="' + b[0] + '" value="' + esc(set[b[0]] !== undefined && set[b[0]] !== '' ? set[b[0]] : b[2]) + '"></label>'; }).join('') + '</div><small class="redup">Disarankan total 100 agar skor mudah dibaca. Perubahan berlaku untuk hari yang belum dikunci.</small></div></div>' +
            '<div class="kartu tumpuk" id="setSurvei"><h3>' + ik('daftar') + ' Survei Akhir Program</h3>' + sakelar('survei_buka', /^ya/i.test(set.survei_buka || 'ya'), 'Survei dibuka untuk santri, pembimbing & TPA/TPQ') +
            '<div class="isian"><label>Tautan pendaftaran HP orang tua/wali (SITARA)</label><input class="masukan" name="survei_link_wali" type="url" value="' + esc(set.survei_link_wali || 'https://sitara-id.vercel.app/daftar-wali.html') + '"><small class="redup">Muncul sebagai tombol bagi santri yang setuju belanja cashless.</small></div></div>' +
            '<div class="kartu tumpuk" id="setSert"><h3>' + ik('piala') + ' Sertifikat Partisipasi</h3>' + sakelar('sertifikat_buka', /^ya/i.test(set.sertifikat_buka || 'tidak'), 'Santri & pembimbing bisa mengunduh sertifikatnya sendiri') +
            '<div class="grid2 hp-1"><div class="isian"><label>Syarat kehadiran santri (%)</label><input class="masukan" type="number" min="0" max="100" name="sertifikat_min_hadir" value="' + esc(set.sertifikat_min_hadir || 0) + '"><small class="redup">0 = semua santri mendapat sertifikat.</small></div><div class="isian"><label>Tanggal terbit</label><input class="masukan" type="date" name="sertifikat_tanggal" value="' + esc(set.sertifikat_tanggal || '') + '"><small class="redup">Kosong = tanggal selesai program.</small></div></div>' +
            '<div class="grid2 hp-1"><div class="isian"><label>Penanda tangan 1 — nama</label><input class="masukan" name="ttd1_nama" placeholder="KH. …" value="' + esc(set.ttd1_nama || '') + '"></div><div class="isian"><label>Jabatan</label><input class="masukan" name="ttd1_jabatan" value="' + esc(set.ttd1_jabatan || 'Pengasuh Pondok Pesantren') + '"></div>' +
            '<div class="isian"><label>Penanda tangan 2 — nama (opsional)</label><input class="masukan" name="ttd2_nama" value="' + esc(set.ttd2_nama || '') + '"></div><div class="isian"><label>Jabatan</label><input class="masukan" name="ttd2_jabatan" value="' + esc(set.ttd2_jabatan || 'Ketua Panitia') + '"></div></div>' +
            '<small class="redup">Admin selalu bisa mengunduh sertifikat dari menu <b>Sertifikat</b>, walau belum dibuka untuk santri & pembimbing.</small></div>' +
            '<div class="kartu tumpuk"><h3>Cadangan</h3>' + sakelar('cadangan_mingguan', /^ya/i.test(set.cadangan_mingguan), 'Salin database ke folder Cadangan setiap Minggu') + '<small class="redup">Cadangan terakhir: ' + esc(h[1].cadanganTerakhir || 'belum ada') + '. Delapan cadangan terbaru disimpan.</small></div>' +
            '<div class="bilah-aksi"><button class="btn" type="submit">Simpan Pengaturan</button></div></form>';
        }
        ctx.el.innerHTML = A.judulHal('Program & Pengaturan', '', hs.tab === 'program' ? '<button class="btn" id="tambahP">' + ik('tambah') + 'Program Baru</button>' : '') +
          '<div class="tab-garis"><button data-tab="program" class="' + (hs.tab === 'program' ? 'on' : '') + '">Program</button><button data-tab="atur" class="' + (hs.tab === 'atur' ? 'on' : '') + '">Pengaturan Aplikasi</button></div>' + isi;
        ctx.on('click', '[data-tab]', function (e, t) { hs.tab = t.dataset.tab; ctx.segar(); });
        ctx.on('click', '#tambahP', function () { formProg({ status: 'persiapan', jam_batas: '21:00' }, prog); });
        ctx.on('click', '[data-edit]', function (e, t) { formProg(prog.filter(function (p) { return p.id === t.dataset.edit; })[0], prog); });
        var fs = $('#fSet', ctx.el);
        var hitungBobot = function () { var t = 0; A.$$('[name^="bobot_"]', ctx.el).forEach(function (i) { t += Number(i.value) || 0; }); var e = $('#totBobot', ctx.el); if (e) { e.textContent = t; e.style.color = t === 100 ? '' : '#B45309'; } };
        A.$$('[name^="bobot_"]', ctx.el).forEach(function (i) { i.oninput = hitungBobot; }); hitungBobot();
        if (fs) fs.onsubmit = function (e) {
          e.preventDefault(); var d = formData(fs), b = $('button[type=submit]', fs);
          ['wajib_verifikasi', 'pembimbing_boleh_koreksi', 'ganti_foto_hari_sama', 'cadangan_mingguan', 'peringkat_aktif', 'sertifikat_buka', 'survei_buka'].forEach(function (k) { d[k] = d[k] ? 'ya' : 'tidak'; });
          UI.sibuk(b, true, 'Menyimpan…');
          T('adm.pengaturan.simpan', { nilai: d }).then(function (r) { UI.sibuk(b, false); UI.toast(r.diubah.length ? 'Pengaturan disimpan.' : 'Tidak ada perubahan.'); Sesi.muatBoot().catch(function () { }); }).catch(function (er) { UI.sibuk(b, false); UI.galat(er); });
        };
      });
    } });
  function formProg(p, semua) {
    UI.modal({ kanan: true, judul: p.id ? 'Ubah Program' : 'Program Baru', html: '<form id="fP" class="tumpuk lega"><div class="isian"><label>Nama program <span class="wajib">*</span></label><input class="masukan" name="nama" required value="' + esc(p.nama || '') + '" placeholder="Santri Mengabdi 2027"></div>' +
      '<div class="grid2"><div class="isian"><label>Tanggal mulai <span class="wajib">*</span></label><input class="masukan" type="date" name="tgl_mulai" required value="' + esc(p.tgl_mulai || '') + '"></div><div class="isian"><label>Tanggal selesai <span class="wajib">*</span></label><input class="masukan" type="date" name="tgl_selesai" required value="' + esc(p.tgl_selesai || '') + '"></div></div>' +
      '<div class="grid2"><div class="isian"><label>Tahun / angkatan</label><input class="masukan" name="tahun" value="' + esc(p.tahun || '') + '"></div><div class="isian"><label>Batas kirim harian</label><input class="masukan" type="time" name="jam_batas" value="' + esc(p.jam_batas || '21:00') + '"></div></div>' +
      '<div class="isian"><label>Status</label><select class="masukan" name="status">' + ['persiapan', 'aktif', 'selesai', 'arsip'].map(function (s) { return '<option' + (p.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select><small class="redup">Mengaktifkan program ini akan menandai program aktif lain sebagai selesai.</small></div>' +
      (!p.id && semua.length ? '<div class="isian"><label>Salin daftar kelompok dari</label><select class="masukan" name="salin_kelompok_dari">' + semua.map(function (x) { return '<option value="' + x.id + '">' + esc(x.nama) + '</option>'; }).join('') + '</select><small class="redup">Santri bisa disalin kemudian lewat Data Santri → Impor → Program sebelumnya.</small></div>' : '') + '<div id="durasi" class="kecil redup"></div></form>',
      kaki: '<button class="btn garis" data-tutup>Batal</button><button class="btn" data-simpan>Simpan</button>',
      siap: function (m) {
        var f = $('#fP', m.el), dur = function () { var a = f.tgl_mulai.value, b = f.tgl_selesai.value; $('#durasi', m.el).textContent = a && b && b >= a ? 'Durasi: ' + (Math.round((new Date(b) - new Date(a)) / 864e5) + 1) + ' hari' : ''; };
        f.tgl_mulai.onchange = f.tgl_selesai.onchange = dur; dur();
        $('[data-simpan]', m.el).onclick = function () {
          if (!f.reportValidity()) return; var d = formData(f); if (p.id) d.id = p.id;
          simpanForm(m, 'adm.program.simpan', d, 'Program disimpan.', function () { A.HST._prog = ''; try { sessionStorage.removeItem('prog_' + Sesi.uid()); } catch (e) { } Sesi.muatBoot().then(function () { App().gambarUlangShell(); }).catch(function () { }); });
        };
      } });
  }

  /* ================= Log aktivitas ================= */
  Router.daftar('a/log', { peran: AD, judul: 'Log Aktivitas', kerangka: 'tabel',
    muat: function () { return [['adm.log', {}]]; },
    render: function (ctx) {
      var hs = A.HST['a/log'] = A.HST['a/log'] || { f: {}, hal: 1 };
      return Q('adm.log', Object.assign({ halaman: hs.hal }, hs.f)).then(function (d) {
        if (ctx.basi()) return;
        var warna = function (a) { return /GAGAL|TERKUNCI/.test(a) ? 'l-alpa' : /PIN/.test(a) ? 'l-emas' : /LAPORAN|IMPOR/.test(a) ? 'l-teal' : 'l-izin'; };
        var n = Math.max(1, Math.ceil(d.total / d.per));
        ctx.el.innerHTML = A.judulHal('Log Aktivitas', d.total + ' catatan', '<button class="btn garis kecil" id="eks">' + ik('unduh') + 'Ekspor CSV</button>') +
          '<div class="baris bungkus"><input type="date" class="chip" data-f="dari" value="' + esc(hs.f.dari || '') + '" aria-label="Dari tanggal"><input type="date" class="chip" data-f="sampai" value="' + esc(hs.f.sampai || '') + '" aria-label="Sampai tanggal">' +
          '<select class="chip ' + (hs.f.aksi ? 'on' : '') + '" data-f="aksi"><option value="">Semua aksi</option>' + d.jenis.map(function (j) { return '<option' + (hs.f.aksi === j ? ' selected' : '') + '>' + j + '</option>'; }).join('') + '</select>' +
          '<div class="cari" style="flex:1;min-width:200px">' + ik('cari') + '<input class="masukan" data-f="q" placeholder="Cari nama atau detail…" value="' + esc(hs.f.q || '') + '"></div></div>' +
          '<div class="tabel-w"><table class="tabel"><thead><tr><th>Waktu</th><th>Pengguna</th><th>Aksi</th><th class="sembunyi-hp">Target</th><th>Detail</th></tr></thead><tbody>' + (d.baris.length ? d.baris.map(function (l) {
            return '<tr><td class="nw angka kecil">' + esc(l.waktu) + '</td><td><b>' + esc(l.nama || '-') + '</b><div class="kecil redup">' + esc(l.peran) + '</div></td><td><span class="lencana ' + warna(l.aksi) + '">' + esc(l.aksi) + '</span></td><td class="sembunyi-hp kecil redup">' + esc(l.target) + '</td><td class="kecil">' + esc(l.detail) + '</td></tr>'; }).join('')
            : '<tr><td colspan="5">' + UI.kosong('daftar', 'Tidak ada catatan') + '</td></tr>') + '</tbody></table></div>' +
          (n > 1 ? '<div class="halaman"><span class="redup kecil">Halaman ' + hs.hal + ' dari ' + n + '</span><div class="pil"><button data-hal="' + (hs.hal - 1) + '"' + (hs.hal <= 1 ? ' disabled' : '') + '>' + ik('kiri') + '</button><button class="on">' + hs.hal + '</button><button data-hal="' + (hs.hal + 1) + '"' + (hs.hal >= n ? ' disabled' : '') + '>' + ik('kanan') + '</button></div></div>' : '');
        ctx.on('change', '[data-f]', function (e, t) { hs.f[t.dataset.f] = t.value; hs.hal = 1; ctx.segar(); });
        ctx.on('click', '[data-hal]', function (e, t) { hs.hal = +t.dataset.hal; ctx.segar(); });
        $('#eks', ctx.el).onclick = function () { A.unduhCsv('log-aktivitas', ['Waktu', 'Pengguna', 'Peran', 'Aksi', 'Target', 'Detail'], d.baris.map(function (l) { return [l.waktu, l.nama, l.peran, l.aksi, l.target, l.detail]; })); };
      });
    } });
})(window);

/* ===== Hapus isian (khusus Admin) ===== */
(function (W) {
  'use strict';
  var A = W.AN, esc = A.esc, ik = A.ik, $ = A.$, T = A.T, UI = A.UI, Router = A.Router;
  A.konfirmasiHapus = function (o) {
    return new Promise(function (ok) {
      UI.modal({ judul: o.judul, html: '<div class="tumpuk"><div class="catatan merah">' + ik('awas') + '<div>' + o.pesan + '</div></div>' +
        (o.cek ? '<label class="baris" style="cursor:pointer;align-items:flex-start"><input type="checkbox" id="cekH"' + (o.cek.nilai ? ' checked' : '') + ' style="width:18px;height:18px;margin-top:2px;accent-color:#DC2626;flex:none"><span>' + o.cek.label + '</span></label>' : '') + '</div>',
        kaki: '<button class="btn garis" data-tutup>Batal</button><button class="btn bahaya" data-ya>' + ik('sampah') + esc(o.ya || 'Hapus') + '</button>',
        siap: function (m) { $('[data-ya]', m.el).onclick = function () { var c = $('#cekH', m.el); m.tutup({ ya: true, cek: c ? c.checked : false }); }; },
        saatTutup: function (v) { ok(v && v.ya ? v : null); } });
    });
  };
  function selesai(pesan, tutupDulu) { UI.toast(pesan); if (tutupDulu) tutupDulu(); A.Data.setelahTulis(); Router.muatUlang(); }

  /* Hapus satu / beberapa foto dokumentasi */
  A.hapusFoto = function (ids, label, tutupDulu) {
    return A.konfirmasiHapus({ judul: ids.length > 1 ? 'Hapus ' + ids.length + ' foto?' : 'Hapus foto ini?',
      pesan: (label ? '<b>' + esc(label) + '</b><br>' : '') + 'Foto akan dihapus dari aplikasi dan dipindahkan ke <b>Sampah Google Drive</b> (masih bisa dipulihkan dari Drive selama 30 hari).',
      cek: { label: 'Hapus juga <b>kehadiran</b> yang tercatat dari foto ini (status menjadi "Belum Mengirim")', nilai: true }, ya: 'Hapus foto' })
      .then(function (r) {
        if (!r) return;
        return T('adm.dok.hapus', { ids: ids, hapus_absen: r.cek }).then(function (h) {
          ids.forEach(function (id) { A.Gambar.lupakan(id); });
          selesai(h.foto + ' foto dihapus' + (h.absen ? ' · ' + h.absen + ' kehadiran dihapus' : '') + '.', tutupDulu);
        }).catch(UI.galat);
      });
  };
  A.aksiHapusFoto = function (id, label) {
    return { aksi: '<button class="btn kecil bahaya" data-hapus-foto>' + ik('sampah') + 'Hapus</button>',
      siap: function (m) { $('[data-hapus-foto]', m.el).onclick = function () { m.tutup(); A.hapusFoto([id], label); }; } };
  };

  /* Hapus catatan absensi pada satu tanggal */
  A.hapusAbsen = function (x, tutupDulu) {
    return A.konfirmasiHapus({ judul: 'Hapus catatan absensi?',
      pesan: '<b>' + esc(x.nama) + '</b> · ' + esc(A.hariTgl(x.tanggal)) + '<br>Status <b>' + esc(x.status || '-') + '</b> akan dihapus sehingga tanggal ini kembali menjadi "Belum Mengirim".',
      cek: x.adaFoto ? { label: 'Hapus juga <b>foto dokumentasi</b> tanggal ini (dipindahkan ke Sampah Drive)', nilai: true } : null, ya: 'Hapus absensi' })
      .then(function (r) {
        if (!r) return;
        return T('adm.absen.hapus', { santri_id: x.santri_id, tanggal: x.tanggal, hapus_foto: !!r.cek }).then(function (h) {
          selesai('Absensi dihapus' + (h.foto ? ' beserta ' + h.foto + ' foto' : '') + '.', tutupDulu);
        }).catch(UI.galat);
      });
  };

  /* Kosongkan isian profil santri */
  A.kosongkanSantri = function (s, bidang) {
    var lok = bidang === 'lokasi';
    return A.konfirmasiHapus({ judul: lok ? 'Kosongkan lokasi pengabdian?' : 'Kosongkan nomor HP?',
      pesan: '<b>' + esc(s.nama) + '</b><br>' + (lok ? 'Lokasi TPA/TPQ santri akan dikosongkan. Santri bisa memilih lokasinya lagi dari menu Profil.'
        : 'Nomor HP dan <b>PIN santri akan dihapus</b>. Saat masuk berikutnya santri diminta mengisi nomor HP lagi, lalu PIN baru terbentuk dari 4 angka terakhirnya.'), ya: 'Kosongkan' })
      .then(function (r) {
        if (!r) return;
        return T('adm.santri.kosongkan', { santri_id: s.id, bidang: [bidang] }).then(function () { selesai(lok ? 'Lokasi santri dikosongkan.' : 'Nomor HP & PIN santri dikosongkan.'); }).catch(UI.galat);
      });
  };

  /* Jendela satu hari (detail santri, admin): lihat foto, ubah status, hapus */
  A.hariAdmin = function (h, s) {
    var x = { santri_id: s.id, nama: s.nama, tanggal: h.tanggal, status: h.status, adaFoto: !!h.dok };
    var m = UI.modal({ judul: A.hariTgl(h.tanggal), html: '<div class="tumpuk"><div class="baris antara"><b>' + esc(s.nama) + '</b>' + A.lencanaStatus(h.status) + '</div>' +
      (h.dok ? '<div class="foto" style="aspect-ratio:4/3" data-buka><img data-dok="' + h.dok.id + '" alt=""><div class="lab"><b>Ketuk untuk melihat foto asli</b>Dikirim ' + esc(h.dok.waktu) + ' WIB</div></div>' + (h.dok.keterangan ? '<p style="margin:0">' + esc(h.dok.keterangan) + '</p>' : '')
        : (h.alasan ? '<div class="catatan">' + ik('info') + '<div>Alasan: ' + esc(h.alasan) + '</div></div>' : '<p class="redup" style="margin:0">Tidak ada dokumentasi pada tanggal ini.</p>')) + '</div>',
      kaki: '<button class="btn garis" data-ubah>' + ik('pena') + 'Ubah status</button>' + (h.dok ? '<button class="btn garis" style="color:#DC2626;border-color:#DC2626" data-hf>' + ik('galeri') + 'Hapus foto</button>' : '') +
        (h.status !== 'Belum Mengirim' || h.dok ? '<button class="btn bahaya" data-ha>' + ik('sampah') + 'Hapus absensi</button>' : '') });
    A.Gambar.pasang(m.el);
    var b = $('[data-buka]', m.el); if (b) b.onclick = function () { A.lihatFoto({ id: h.dok.id, judul: s.nama, sub: A.hariTgl(h.tanggal) + ' · ' + h.dok.waktu + ' WIB', ket: h.dok.keterangan }); };
    $('[data-ubah]', m.el).onclick = function () { m.tutup(); A.formKoreksi(x); };
    var hf = $('[data-hf]', m.el); if (hf) hf.onclick = function () { m.tutup(); A.hapusFoto([h.dok.id], s.nama + ' · ' + A.hariTgl(h.tanggal)); };
    var ha = $('[data-ha]', m.el); if (ha) ha.onclick = function () { m.tutup(); A.hapusAbsen(x); };
  };
})(window);
