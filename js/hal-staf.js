/* AN-NUR MENGABDI — hal-staf.js
 * Halaman pemantauan bersama Pembimbing & Admin: beranda kelompok, santri, detail santri,
 * absensi (harian + rekap + koreksi), dokumentasi (galeri, unduh, ZIP), laporan PDF. */
(function (W) {
  'use strict';
  var A = W.AN, esc = A.esc, ik = A.ik, $ = A.$, Q = A.Q, T = A.T, UI = A.UI, Sesi = A.Sesi, Router = A.Router;
  var PB = ['pembimbing'], AD = ['admin'];
  function App() { return W.App; }
  function adm() { return Sesi.peran() === 'admin'; }
  function pre(r) { return adm() ? 'a/' : 'p/'; }
  function par(o) { var x = App().pp(o); var k = App().kelompok(); if (k && x.kelompok_id === undefined) x.kelompok_id = k; return x; }
  A.parStaf = par;

  /* Kepala ponsel pembimbing (disembunyikan di laptop) */
  function kepalaPb(sub) {
    var me = Sesi.me || {};
    return '<div class="kepala kepala-hal"><div class="baris antara"><div class="baris"><div class="avatar">' + esc(A.inisial(me.nama)) + '</div><div><small>' + esc(sub || 'Assalamu\'alaikum,') + '</small><h3 style="color:#fff">' + esc(me.nama) + '</h3></div></div>' +
      '<a class="btn ikon" href="#/keluar" aria-label="Keluar">' + ik('keluar') + '</a></div><div style="margin-top:10px">' + App().pilihKelHtml('pil-kel') + '</div></div>';
  }
  function judulHal(judul, sub, kanan) { return '<div class="judul-hal"><div><h2>' + esc(judul) + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (kanan || '') + '</div>'; }
  function judulPonsel(judul, kanan) { return '<div class="bilah-atas sembunyi-sisi" style="margin:0 -16px"><h2>' + esc(judul) + '</h2>' + (kanan || '') + '</div>'; }
  A.judulHal = judulHal;

  /* ---------- Unduh ZIP bertahap ---------- */
  A.unduhZip = function (filter, namaDasar) {
    var m = UI.modal({ judul: 'Menyiapkan ZIP', html: '<div class="tumpuk"><p class="redup" style="margin:0" id="zPesan">Menghitung foto…</p><div class="bar-unggah"><i id="zBar"></i></div><div id="zLink" class="tumpuk" style="gap:8px"></div></div>' });
    A.API.panggil('dok.zip.rencana', filter).then(function (r) {
      if (!r.total) { $('#zPesan', m.el).textContent = 'Tidak ada foto sesuai filter.'; return; }
      var n = r.bagian.length, i = 0;
      $('#zPesan', m.el).textContent = r.total + ' foto · ' + n + ' bagian. Jangan tutup jendela ini.';
      function lanjut() {
        if (!m.el.isConnected || i >= n) { if (i >= n) { $('#zPesan', m.el).innerHTML = '<b>Selesai.</b> ' + r.total + ' foto dalam ' + n + ' berkas ZIP.'; $('#zBar', m.el).style.width = '100%'; } return; }
        var nama = namaDasar + (n > 1 ? '_bagian' + (i + 1) : '');
        $('#zPesan', m.el).textContent = 'Menyiapkan bagian ' + (i + 1) + ' dari ' + n + '…';
        A.API.panggil('dok.zip.bagian', { ids: r.bagian[i], nama: nama }, { batasMs: 300000 }).then(function (z) {
          A.unduhData(z.data, z.nama);
          var li = document.createElement('div'); li.className = 'baris'; li.innerHTML = ik('cekBul') + '<span>' + esc(z.nama) + ' · ' + z.jumlah + ' foto</span>'; $('#zLink', m.el).appendChild(li);
          i++; $('#zBar', m.el).style.width = Math.round(i / n * 100) + '%'; lanjut();
        }).catch(function (e) { $('#zPesan', m.el).innerHTML = '<span style="color:#DC2626">' + esc(e.message) + '</span>'; });
      }
      lanjut();
    }).catch(function (e) { $('#zPesan', m.el).textContent = e.message; });
  };
  A.unduhPdf = function (param, btn) {
    UI.sibuk(btn, true, 'Membuat PDF…');
    return A.API.panggil('laporan.pdf', param, { batasMs: 300000 }).then(function (r) { UI.sibuk(btn, false); A.unduhData(r.data, r.nama); UI.toast('Laporan siap: ' + r.nama); A.Data.setelahTulis(); })
      .catch(function (e) { UI.sibuk(btn, false); UI.galat(e); });
  };

  /* ================= Beranda pembimbing ================= */
  Router.daftar('p/beranda', { peran: PB, judul: 'Beranda Pembimbing', kerangka: 'kartu',
    muat: function () { return [['staf.home', par({})]]; },
    render: function (ctx) {
      if (!App().daftarKelompok().length) { ctx.el.innerHTML = kepalaPb() + '<div class="kartu naik">' + UI.kosong('lapis', 'Belum ada kelompok', 'Admin belum menugaskan Anda ke kelompok mana pun.') + '</div>'; return; }
      return Q('staf.home', par({})).then(function (d) {
        if (ctx.basi()) return;
        var hari = d.harian.map(function (h) { return { l: A.tgl(h.tanggal), s: A.tgl(h.tanggal, 'tanpaTahun').split(' ')[0], v: h.persen }; });
        ctx.el.innerHTML = kepalaPb() + '<div class="tumpuk naik">' +
          '<div class="judul-hal judul-lebar" style="padding-top:0"><div><h2>' + esc(App().namaKelompok(App().kelompok())) + '</h2><p>' + esc(A.hariTgl(d.tanggal)) + '</p></div></div>' +
          (A.kartuSurvei && d.survei ? A.kartuSurvei(d.survei, 'p/survei') : '') +
          (((Sesi.boot || {}).badge || {}).usulanLokasi ? '<a class="kartu klik baris" href="#/p/usulan-lokasi" style="gap:12px;text-decoration:none;color:inherit"><span class="ik-bulat emas">' + ik('lokasi') + '</span><div style="flex:1"><b>' + Sesi.boot.badge.usulanLokasi + ' usulan perbaikan data TPA/TPQ</b><div class="kecil redup">Dari santri bimbingan Anda · perlu persetujuan</div></div>' + ik('kanan') + '</a>' : '') +
          (d.juaraKemarin ? (d.juaraKemarin.user_id === ((Sesi.boot || {}).me || {}).id
            ? '<a class="kartu juara-kartu saya" href="#/p/peringkat">' + ik('piala') + '<div style="flex:1;min-width:0"><small>Selamat! Anda Pembimbing Teraktif kemarin 🏅</small><b>Skor ' + d.juaraKemarin.skor + ' dari 100</b></div>' + ik('kanan') + '</a>'
            : '<a class="kartu juara-kartu" href="#/p/peringkat">' + ik('piala') + '<div style="flex:1;min-width:0"><small>Pembimbing Teraktif kemarin</small><b>' + esc(d.juaraKemarin.nama) + '</b></div><span class="juara-skor">' + d.juaraKemarin.skor + '</span>' + ik('kanan') + '</a>')
            : '') + '<div id="papanTop"></div>' +
          (d.menunggu ? '<a class="kartu baris antara" href="#/p/verifikasi" style="background:var(--emas-l);color:var(--emas-d)"><div class="baris"><div class="bul emas" style="width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:#fff;flex:none">' + ik('cekBul') + '</div><div><b style="font-size:16px">' + d.menunggu + ' foto menunggu verifikasi</b><div class="kecil">Periksa agar kehadiran santri tercatat</div></div></div><span class="btn emas kecil">Periksa ' + ik('kanan') + '</span></a>' : '') +
          '<div class="grid4"><div class="stat"><div class="ik">' + ik('orang2') + '</div><b class="angka">' + d.jumlah + '</b><span>Jumlah santri</span></div><div class="stat"><div class="ik">' + ik('cekBul') + '</div><b class="angka">' + d.sudah + '</b><span>Sudah kirim hari ini</span></div>' +
          '<div class="stat merah"><div class="ik">' + ik('jam') + '</div><b class="angka">' + d.belum + '</b><span>Belum kirim</span></div><div class="stat emas"><div class="ik">' + ik('grafik') + '</div><b class="angka">' + d.persen + '%</b><span>Persentase hari ini</span></div></div>' +
          '<div class="grid2 hp-satu" style="align-items:start">' +
          '<div class="kartu"><div class="kartu-h"><h3>Belum Mengirim Hari Ini</h3><span class="lencana l-alpa">' + d.belum + '</span></div>' + (d.belumList.length ? '<div class="daftar">' + d.belumList.map(function (s) {
            return '<div class="item"><div class="avatar kecil">' + esc(A.inisial(s.nama)) + '</div><a class="isi" href="#/' + pre() + 'santri-detail?id=' + s.id + '" style="color:inherit"><b>' + esc(s.nama) + '</b><small>' + (s.ditolak ? '<span style="color:#BE123C">Foto ditolak, menunggu kirim ulang</span>' : esc(s.tpa || 'Lokasi belum diisi')) + '</small></a>' +
              (s.no_hp ? '<a class="btn ikon" style="color:#16A34A" data-wa-santri="' + s.id + '" href="' + A.waLink(s.no_hp) + '" target="_blank" rel="noopener" aria-label="WhatsApp ' + esc(s.nama) + '">' + ik('wa') + '</a>' : '') + '</div>'; }).join('') + '</div>' : UI.kosong('cekBul', 'Semua sudah mengirim', 'Alhamdulillah, tidak ada yang tertinggal hari ini.')) + '</div>' +
          '<div class="kartu"><div class="kartu-h"><h3>Persentase Kehadiran Harian</h3><span class="kecil redup">target 80%</span></div>' + (hari.length ? A.Grafik.batang(hari, { target: 80, label: 'Persentase kehadiran harian' }) : UI.kosong('grafik', 'Program belum berjalan')) + '</div></div>' +
          '<div class="kartu"><div class="kartu-h"><h3>Dokumentasi Terbaru</h3><a class="kecil tebal" href="#/p/dokumentasi">Lihat semua</a></div>' + (d.terbaru.length ? '<div class="galeri">' + d.terbaru.map(function (x) {
            return '<div class="foto" data-dok-buka="' + x.id + '"><img data-dok="' + x.id + '" alt=""><div class="lab"><b>' + esc(x.santri) + '</b>' + esc(A.tgl(x.tanggal, 'tanpaTahun')) + ' · ' + esc(x.waktu) + '</div></div>'; }).join('') + '</div>' : UI.kosong('galeri', 'Belum ada dokumentasi')) + '</div></div>';
        A.PapanTeraktif($('#papanTop', ctx.el), { menunggu: d.menunggu || 0 });
        ctx.on('click', '[data-dok-buka]', function (e, t) { var x = d.terbaru.filter(function (z) { return z.id === t.dataset.dokBuka; })[0]; A.lihatFoto({ id: x.id, judul: x.santri, sub: A.hariTgl(x.tanggal) + ' · ' + x.waktu + ' WIB', ket: x.keterangan }); });
      });
    } });

  /* ================= Data santri: Pantau Foto (satu layar) + Daftar ================= */
  function kartuPantau(s, tgl) {
    var dk = s.dok, st = s.status;
    var foto = dk ? '<div class="foto" data-pantau="' + s.id + '"><img data-dok="' + dk.id + '" alt="Foto dokumentasi ' + esc(s.nama) + '">' + A.lencanaStatus(st) + '<div class="lab"><b>' + esc(dk.waktu) + ' WIB</b>' + (dk.keterangan ? esc(dk.keterangan) : '') + '</div></div>'
      : '<div class="tanpa-foto">' + ik(st === 'Izin' ? 'info' : st === 'Libur' ? 'kalender' : st === 'Selesai' ? 'cek' : 'kamera') + '<b>' + esc(st === 'Belum Mengirim' ? (tgl === (Sesi.boot || {}).hariIni ? 'Belum mengirim foto' : 'Tidak ada foto') : (A.STATUS_LABEL[st] || st)) + '</b>' + (s.alasan ? '<small>' + esc(s.alasan) + '</small>' : '') + '</div>';
    var aksi = '';
    if (dk && dk.verif === 'Menunggu') aksi = '<div class="aksi-p"><button class="btn garis-merah kecil" data-p-tolak="' + s.id + '">' + ik('silang') + 'Tolak</button><button class="btn hijau kecil" data-p-terima="' + s.id + '">' + ik('cek') + 'Terima</button></div>';
    else if (!dk && s.no_hp && st === 'Belum Mengirim') aksi = '<div class="aksi-p satu"><a class="btn garis kecil" style="color:#16A34A" target="_blank" rel="noopener" data-wa-santri="' + s.id + '" href="' + A.waLink(s.no_hp) + '">' + ik('wa') + 'Ingatkan via WhatsApp</a></div>';
    return '<div class="pantau-kartu" data-kartu="' + s.id + '">' + foto +
      '<div class="isi-p"><a class="nama-p" href="#/' + pre() + 'santri-detail?id=' + s.id + '">' + esc(s.nama) + '</a>' +
      '<div><span class="lencana l-kelas">' + ik('orang2') + esc(s.kelompok || '-') + '</span></div>' +
      '<div class="info-p">' + ik('lokasi') + '<div><small>Penugasan</small>' + (s.tpa ? '<b>' + esc(s.tpa) + '</b><br>' + esc(s.desa) : '<span class="redup">Lokasi belum diisi</span>') + '</div>' +
      (s.pengelola ? ik('orang') + '<div><small>Pengelola</small>' + esc(s.pengelola) + '</div>' : '') + '</div>' +
      (dk && dk.verif === 'Ditolak' ? '<div class="kecil" style="color:#BE123C">Ditolak: ' + esc(dk.alasan_tolak) + '</div>' : '') + '</div>' + aksi + '</div>';
  }
  function halSantri(peran, id) {
    Router.daftar(id, { peran: peran, judul: peran === AD ? 'Santri' : 'Data Santri', kerangka: 'galeri',
      muat: function () { return [['staf.pantau', par({ tanggal: (Sesi.boot || {}).hariIni })], ['staf.santri', par({})]]; },
      render: function (ctx) {
        var hs = A.HST[id] = A.HST[id] || { q: '', f: 'semua', tampil: 'foto', st: '', tgl: (Sesi.boot || {}).hariIni };
        var prog = (Sesi.boot || {}).program || {};
        var atas = function (sub) {
          return (peran === PB ? judulPonsel('Santri', App().pilihKelHtml('pil-prog')) : '') + judulHal('Data Santri', sub, peran === AD ? '<div class="baris">' + W.App.pilihKelHtml('pil-prog', true) + '</div>' : '') +
            '<div class="baris antara bungkus"><div class="segmen"><button data-tampil="foto" class="' + (hs.tampil === 'foto' ? 'on' : '') + '">' + ik('galeri') + 'Pantau Foto</button><button data-tampil="daftar" class="' + (hs.tampil === 'daftar' ? 'on' : '') + '">' + ik('orang2') + 'Daftar</button></div>' +
            (hs.tampil === 'foto' ? '<div class="baris"><button class="btn ikon" data-geser="-1" aria-label="Hari sebelumnya">' + ik('kiri') + '</button><input type="date" class="masukan" id="tgl" value="' + esc(hs.tgl) + '" min="' + esc(prog.tgl_mulai || '') + '" max="' + esc((Sesi.boot || {}).hariIni || '') + '" style="width:auto" aria-label="Tanggal"><button class="btn ikon" data-geser="1" aria-label="Hari berikutnya"' + (hs.tgl >= (Sesi.boot || {}).hariIni ? ' disabled' : '') + '>' + ik('kanan') + '</button></div>' : '') + '</div>' +
            '<div class="cari">' + ik('cari') + '<input class="masukan" id="q" placeholder="Cari nama, kelas, desa, atau TPA/TPQ…" value="' + esc(hs.q) + '"></div>';
        };
        var umum = function () {
          ctx.on('click', '[data-tampil]', function (e, t) { hs.tampil = t.dataset.tampil; ctx.segar(); });
          ctx.on('click', '[data-geser]', function (e, t) { var n = A.geserTgl(hs.tgl, +t.dataset.geser); if (n > (Sesi.boot || {}).hariIni) return; hs.tgl = n; ctx.segar(); });
          var ti = $('#tgl', ctx.el); if (ti) ti.onchange = function () { if (ti.value) { hs.tgl = ti.value; ctx.segar(); } };
        };
        if (hs.tampil === 'foto') {
          return Q('staf.pantau', par({ tanggal: hs.tgl }), { ttl: hs.tgl === (Sesi.boot || {}).hariIni ? 0 : null }).then(function (d) {
            if (ctx.basi()) return;
            var hit = d.hitung;
            function saring() { var q = hs.q.toLowerCase(); return d.baris.filter(function (s) { return (!q || (s.nama + ' ' + s.kelompok + ' ' + s.tpa + ' ' + s.desa).toLowerCase().indexOf(q) >= 0) && (!hs.st || s.status === hs.st); }); }
            function grid() { var l = saring(); return l.length ? '<div class="pantau-grid">' + l.map(function (s) { return kartuPantau(s, d.tanggal); }).join('') + '</div>' : '<div class="kartu">' + UI.kosong('cari', 'Tidak ada santri', 'Ubah kata kunci atau filter.') + '</div>'; }
            ctx.el.innerHTML = atas(esc(A.hariTgl(d.tanggal)) + ' · ' + hit.semua + ' santri · ' + (hit.Hadir || 0) + ' hadir') +
              '<div class="chips"><button class="chip ' + (!hs.st ? 'on' : '') + '" data-st="">Semua · ' + hit.semua + '</button>' + ['Hadir', 'Menunggu', 'Ditolak', 'Belum Mengirim', 'Izin', 'Libur', 'Selesai', 'Tidak Hadir'].filter(function (k) { return hit[k] || k === 'Hadir' || k === 'Belum Mengirim'; }).map(function (k) { return '<button class="chip ' + (hs.st === k ? 'on' : '') + '" data-st="' + k + '">' + (A.STATUS_LABEL[k] || k) + ' · ' + (hit[k] || 0) + '</button>'; }).join('') + '</div>' +
              '<div id="gr">' + grid() + '</div>';
            umum();
            var gantiGrid = function () { $('#gr', ctx.el).innerHTML = grid(); A.Gambar.pasang(ctx.el); };
            var q = $('#q', ctx.el); q.oninput = A.debounce(function () { hs.q = q.value; gantiGrid(); }, 120);
            ctx.on('click', '[data-st]', function (e, t) { hs.st = t.dataset.st; A.$$('[data-st]', ctx.el).forEach(function (c) { c.classList.toggle('on', c === t); }); gantiGrid(); });
            var cari = function (sid) { return d.baris.filter(function (x) { return x.id === sid; })[0]; };
            var bentuk = function (s) { return { id: s.dok.id, santri: s.nama, kelompok: s.kelompok, tanggal: d.tanggal, waktu: s.dok.waktu, keterangan: s.dok.keterangan, verif: s.dok.verif, alasan_tolak: s.dok.alasan_tolak }; };
            ctx.on('click', '[data-pantau]', function (e, t) {
              var s = cari(t.dataset.pantau), x = bentuk(s);
              if (x.verif === 'Menunggu') return A.verifSatu(x);
              A.lihatFoto({ id: x.id, judul: s.nama + ' · ' + s.kelompok, sub: A.hariTgl(d.tanggal) + ' · ' + x.waktu + ' WIB' + (s.tpa ? ' · ' + s.tpa + ', ' + s.desa : ''), ket: x.keterangan }, adm() ? A.aksiHapusFoto(x.id, s.nama + ' · ' + A.hariTgl(d.tanggal)) : null);
            });
            ctx.on('click', '[data-p-terima]', function (e, b) {
              var s = cari(b.dataset.pTerima); A.formTerima([s.dok.id], s.nama + ' · ' + A.hariTgl(d.tanggal));
            });
            ctx.on('click', '[data-p-tolak]', function (e, b) { var s = cari(b.dataset.pTolak); A.formTolak([s.dok.id], s.nama + ' · ' + A.hariTgl(d.tanggal)); });
          });
        }
        return Q('staf.santri', par({})).then(function (d) {
          if (ctx.basi()) return;
          function daftar() {
            var q = hs.q.toLowerCase(), list = d.santri.filter(function (s) { return (!q || (s.nama + ' ' + s.kelompok + ' ' + s.tpa + ' ' + s.desa).toLowerCase().indexOf(q) >= 0) && (hs.f === 'semua' || (hs.f === 'lengkap') === s.profilLengkap); });
            return list.length ? list.map(function (s) {
              var p = d.hariBerjalan ? Math.round(s.hadir / d.hariBerjalan * 100) : 0;
              return '<a class="item klik" href="#/' + pre() + 'santri-detail?id=' + s.id + '" style="color:inherit"><div class="avatar">' + esc(A.inisial(s.nama)) + '</div><div class="isi"><b>' + esc(s.nama) + '</b><small>' + esc(s.kelompok) + ' · ' + esc(s.tpa ? s.tpa + ', ' + s.desa : 'Lokasi belum diisi') + (s.no_hp ? ' · ' + esc(s.no_hp) : '') + '</small></div>' +
                (s.profilLengkap ? '' : '<span class="lencana l-emas sembunyi-hp">Profil belum lengkap</span>') + '<div class="baris kecil redup"><div class="mini-cincin" style="--v:' + p + '"><span>' + p + '%</span></div><span class="sembunyi-hp angka">' + s.hadir + '/' + d.hariBerjalan + '</span></div>' + ik('kanan', 'chevron') + '</a>';
            }).join('') : UI.kosong('cari', 'Tidak ada santri', 'Ubah kata kunci atau filter.');
          }
          var lengkap = d.santri.filter(function (s) { return s.profilLengkap; }).length;
          ctx.el.innerHTML = atas(d.santri.length + ' santri · ' + lengkap + ' profil lengkap') +
            '<div class="chips">' + [['semua', 'Semua'], ['lengkap', 'Profil Lengkap'], ['belum', 'Belum Lengkap']].map(function (c) { return '<button class="chip ' + (hs.f === c[0] ? 'on' : '') + '" data-f="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' +
            '<div class="kartu" style="padding:6px 12px"><div class="daftar" id="ls">' + daftar() + '</div></div>';
          umum();
          var q = $('#q', ctx.el); q.oninput = A.debounce(function () { hs.q = q.value; $('#ls', ctx.el).innerHTML = daftar(); }, 120);
          ctx.on('click', '[data-f]', function (e, t) { hs.f = t.dataset.f; A.$$('[data-f]', ctx.el).forEach(function (c) { c.classList.toggle('on', c === t); }); $('#ls', ctx.el).innerHTML = daftar(); });
        });
      } });
  }
  halSantri(PB, 'p/santri');

  /* ================= Detail santri (pembimbing & admin) ================= */
  function halDetail(peran, id, menu) {
    Router.daftar(id, { peran: peran, judul: 'Detail Santri', menu: menu, kerangka: 'kartu',
      render: function (ctx) {
        var sid = ctx.q.id, hs = A.HST[id] = A.HST[id] || { tab: 'hadir' };
        if (!sid) { Router.ke('#/' + menu, true); return; }
        return Q('santri.detail', { santri_id: sid }).then(function (d) {
          if (ctx.basi()) return;
          var s = d.santri, l = s.lokasi || {}, lewat = d.hari.filter(function (h) { return !h.akanDatang; }), c = { Hadir: 0, Izin: 0, Libur: 0, Selesai: 0, 'Tidak Hadir': 0, 'Belum Mengirim': 0, Menunggu: 0, Ditolak: 0 };
          lewat.forEach(function (h) { c[h.status] = (c[h.status] || 0) + 1; });
          var dok = d.hari.filter(function (h) { return h.dok; }).reverse();
          ctx.el.innerHTML = '<div class="judul-hal"><div class="baris"><a class="btn ikon" href="#/' + menu + '" aria-label="Kembali">' + ik('kiri') + '</a><div class="avatar">' + esc(A.inisial(s.nama)) + '</div><div><h2>' + esc(s.nama) + '</h2><p>' + esc(s.kelompok) + '</p></div></div>' +
            '<div class="baris" style="gap:8px">' + (s.selesai ? '' : '<button class="btn garis kecil" data-selesai="baru">' + ik('bendera') + 'Selesai lebih awal</button>') + '<button class="btn garis kecil" id="pdfSantri">' + ik('laporan') + 'Rekap PDF</button></div></div>' +
            (s.selesai ? '<div class="catatan selesai">' + ik('cek') + '<div><b>Selesai mengabdi lebih awal · ' + esc(A.hariTgl(s.selesai.tanggal)) + '</b><br>' + esc(s.selesai.alasan || '') + (s.selesai.oleh ? ' · oleh ' + esc(s.selesai.oleh) : '') + '. Hari setelahnya tidak dihitung dalam persentase.</div><button class="btn kecil garis" data-selesai="ubah">Ubah</button></div>' : '') +
            (s.terkunci ? '<div class="catatan merah">' + ik('gembok') + '<div>Akun santri ini sedang terkunci karena salah PIN berkali-kali.' + (adm() ? ' <button class="btn kecil bahaya" id="buka">Buka kunci</button>' : ' Hubungi Admin.') + '</div></div>' : '') +
            '<div class="grid2 hp-satu"><div class="kartu"><div class="daftar"><div class="item">' + ik('hp') + '<div class="isi"><small>Nomor HP/WhatsApp</small><b>' + esc(s.no_hp || 'Belum diisi') + '</b></div>' + (s.no_hp ? '<a class="btn ikon" style="color:#16A34A" target="_blank" rel="noopener" data-wa-santri="' + s.id + '" href="' + A.waLink(s.no_hp) + '">' + ik('wa') + '</a>' : '') + (adm() && s.no_hp ? '<button class="btn kecil hantu" style="color:#DC2626" data-kosong="hp">' + ik('sampah') + 'Kosongkan</button>' : '') + '</div>' +
            (s.no_hp ? '<div class="item">' + ik('kunci') + '<div class="isi"><small>PIN masuk</small><b>' + (s.pinKustom ? 'Diganti santri sendiri' : '4 angka terakhir nomor HP') + '</b></div><button class="btn kecil hantu" data-reset-pin>' + ik('kunci') + 'Reset PIN</button></div>' : '') +
            '<div class="item">' + ik('lokasi') + '<div class="isi"><small>Lokasi pengabdian</small><b>' + esc(l.nama_tpa ? l.nama_tpa + ', ' + l.desa : 'Belum diisi') + '</b></div>' + (adm() && l.nama_tpa ? '<button class="btn kecil hantu" style="color:#DC2626" data-kosong="lokasi">' + ik('sampah') + 'Kosongkan</button>' : '') + '</div>' +
            '<div class="item">' + ik('orang') + '<div class="isi"><small>Pengelola TPA/TPQ</small><b>' + esc(l.pengelola || '-') + '</b></div>' + (l.hp_pengelola ? '<a class="btn ikon" style="color:#16A34A" target="_blank" rel="noopener" href="' + A.waLink(l.hp_pengelola) + '">' + ik('wa') + '</a>' : '') + '</div></div></div>' +
            '<div class="grid2">' + Object.keys(c).filter(function (k) { return c[k] || ['Hadir', 'Izin', 'Tidak Hadir', 'Belum Mengirim'].indexOf(k) >= 0; }).map(function (k) { return '<div class="stat"><span>' + (A.STATUS_LABEL[k] || k) + '</span><b class="angka" style="color:' + { Hadir: 'var(--hadir)', Izin: 'var(--izin)', 'Tidak Hadir': 'var(--alpa)', 'Belum Mengirim': 'var(--belum)', Menunggu: 'var(--emas-d)', Ditolak: '#BE123C' }[k] + '">' + c[k] + '</b></div>'; }).join('') + '</div></div>' +
            '<div class="tab-garis"><button data-tab="hadir" class="' + (hs.tab === 'hadir' ? 'on' : '') + '">Kehadiran</button><button data-tab="dok" class="' + (hs.tab === 'dok' ? 'on' : '') + '">Dokumentasi (' + dok.length + ')</button></div>' +
            (hs.tab === 'hadir' ? '<div class="kartu tumpuk lega">' + (d.hari.length ? A.kalenderHtml(d.hari, Sesi.boot && Sesi.boot.hariIni) : UI.kosong('kalender', 'Belum ada program')) + '</div>'
              : (dok.length ? '<div class="galeri">' + dok.map(function (h) { return '<div class="foto" data-hari="' + h.tanggal + '"><img data-dok="' + h.dok.id + '" alt=""><div class="lab"><b>' + esc(A.tgl(h.tanggal, 'tanpaTahun')) + '</b>' + esc(h.dok.waktu) + '</div></div>'; }).join('') + '</div>' : '<div class="kartu">' + UI.kosong('galeri', 'Belum ada dokumentasi') + '</div>'));
          ctx.on('click', '[data-tab]', function (e, t) { hs.tab = t.dataset.tab; ctx.segar(); });
          ctx.on('click', '[data-hari]', function (e, t) {
            var h = d.hari.filter(function (x) { return x.tanggal === t.dataset.hari; })[0];
            if (h.dok && hs.tab === 'dok') return A.lihatFoto({ id: h.dok.id, judul: s.nama, sub: A.hariTgl(h.tanggal) + ' · ' + h.dok.waktu + ' WIB', ket: h.dok.keterangan }, adm() ? A.aksiHapusFoto(h.dok.id, s.nama + ' · ' + A.hariTgl(h.tanggal)) : null);
            if (h.dok && (h.dok.verif === 'Menunggu' || h.dok.verif === 'Ditolak')) return A.verifSatu({ id: h.dok.id, santri: s.nama, kelompok: s.kelompok, tanggal: h.tanggal, waktu: h.dok.waktu, keterangan: h.dok.keterangan, verif: h.dok.verif, alasan_tolak: h.dok.alasan_tolak });
            if (adm()) return A.hariAdmin(h, s);
            A.koreksiAtauDetail(h, s, ctx);
          });
          ctx.on('click', '[data-kosong]', function (e, t) { A.kosongkanSantri(s, t.dataset.kosong); });
          ctx.on('click', '[data-reset-pin]', function () {
            UI.konfirmasi({ judul: 'Reset PIN santri?', pesan: 'PIN <b>' + esc(s.nama) + '</b> akan dikembalikan ke <b>4 angka terakhir nomor HP</b> (' + esc(String(s.no_hp).slice(-4)) + '). Sampaikan ke santri, lalu sarankan ia mengganti PIN dari menu Profil.', ya: 'Reset PIN' })
              .then(function (ya) { if (ya) T('santri.resetPin', { santri_id: s.id }).then(function (r) { UI.toast('PIN direset ke ' + r.pin + '.'); Router.muatUlang(); }).catch(UI.galat); });
          });
          ctx.on('click', '[data-selesai]', function () { A.formSelesai(s); });
          ctx.on('click', '#pdfSantri', function (e, b) { A.unduhPdf(App().pp({ jenis: 'santri', santri_id: s.id }), b); });
          ctx.on('click', '#buka', function (e, b) { UI.sibuk(b, true); T('adm.bukaKunci', { jenis: 'santri', id: s.id }).then(function () { UI.toast('Akun dibuka.'); Router.muatUlang(); }).catch(function (er) { UI.sibuk(b, false); UI.galat(er); }); });
        });
      } });
  }
  halDetail(PB, 'p/santri-detail', 'p/santri');
  halDetail(AD, 'a/santri-detail', 'a/santri');

  /* ---------- Koreksi absensi ---------- */
  function bolehKoreksi() { return adm() || (Sesi.boot && Sesi.boot.setelan && Sesi.boot.setelan.koreksi); }
  A.koreksiAtauDetail = function (h, s) {
    if (!bolehKoreksi() || h.status === 'Hadir') return A.detailHari(h, s.nama);
    A.formKoreksi({ santri_id: s.id || s.santri_id, nama: s.nama, tanggal: h.tanggal, status: h.status });
  };
  A.formKoreksi = function (x) {
    UI.modal({ judul: 'Ubah status kehadiran', html: '<div class="tumpuk"><div class="kartu-terpilih"><div class="avatar kecil">' + esc(A.inisial(x.nama)) + '</div><div class="isi"><b>' + esc(x.nama) + '</b><small class="redup">' + esc(A.hariTgl(x.tanggal)) + ' · saat ini: ' + esc(x.status) + '</small></div></div>' +
      '<div class="pilihan-kartu">' + [['Izin', 'l-izin', 'Berhalangan dengan izin'], ['Tidak Hadir', 'l-alpa', 'Tidak melaksanakan pengabdian']].map(function (o) { return '<label><input type="radio" name="st" value="' + o[0] + '"' + (x.status === o[0] ? ' checked' : '') + '><div><span class="lencana ' + o[1] + '">' + o[0] + '</span><small>' + o[2] + '</small></div></label>'; }).join('') + '</div>' +
      '<div class="isian"><label for="alasan">Alasan <span class="wajib">*</span></label><textarea class="masukan" id="alasan" maxlength="200" placeholder="Contoh: Sakit, ada surat izin dari orang tua"></textarea></div>' +
      '<small class="redup">' + ik('info') + ' Status Hadir hanya tercatat otomatis dari unggahan foto. Perubahan dicatat di log aktivitas.</small></div>',
      kaki: '<button class="btn garis" data-tutup>Batal</button><button class="btn" id="simpanK">Simpan</button>',
      siap: function (m) {
        $('#simpanK', m.el).onclick = function () {
          var st = $('input[name=st]:checked', m.el), al = $('#alasan', m.el).value.trim(), b = this;
          if (!st) return UI.toast('Pilih status.', 'peringatan');
          if (!al) { $('#alasan', m.el).focus(); return UI.toast('Alasan wajib diisi.', 'peringatan'); }
          UI.sibuk(b, true, 'Menyimpan…');
          T('absen.koreksi', { santri_id: x.santri_id, tanggal: x.tanggal, status: st.value, alasan: al }).then(function () { m.tutup(); UI.toast('Status kehadiran diperbarui.'); Router.muatUlang(); })
            .catch(function (e) { UI.sibuk(b, false); UI.galat(e); });
        };
      } });
  };

  /* ================= Absensi (harian + rekap) ================= */
  function halAbsensi(peran, id) {
    Router.daftar(id, { peran: peran, judul: peran === AD ? 'Monitoring Absensi' : 'Absensi', kerangka: 'tabel',
      muat: function () { return [['absen.harian', par({ tanggal: (Sesi.boot || {}).hariIni })]]; },
      render: function (ctx) {
        var hs = A.HST[id] = A.HST[id] || { tgl: (Sesi.boot || {}).hariIni, tampil: 'harian', f: '' }, prog = (Sesi.boot || {}).program || {};
        if (hs.tampil === 'libur') return A.halLibur(ctx, hs, peran, par, judulHal, judulPonsel);
        var aksi = hs.tampil === 'harian' ? Q('absen.harian', par({ tanggal: hs.tgl })) : Q('absen.matriks', par({}));
        return aksi.then(function (d) {
          if (ctx.basi()) return;
          var isi;
          if (hs.tampil === 'harian') {
            var c = { Hadir: 0, Menunggu: 0, 'Belum Mengirim': 0, Ditolak: 0, Izin: 0, Libur: 0, Selesai: 0, 'Tidak Hadir': 0 }; d.baris.forEach(function (b) { c[b.status] = (c[b.status] || 0) + 1; });
            var baris = d.baris.filter(function (b) { return !hs.f || b.status === hs.f; });
            isi = '<div class="chips"><button class="chip ' + (!hs.f ? 'on' : '') + '" data-f="">Semua · ' + d.baris.length + '</button>' + Object.keys(c).filter(function (k) { return c[k] || ['Hadir', 'Belum Mengirim'].indexOf(k) >= 0; }).map(function (k) { return '<button class="chip ' + (hs.f === k ? 'on' : '') + '" data-f="' + k + '">' + (A.STATUS_LABEL[k] || k) + ' · ' + c[k] + '</button>'; }).join('') + '</div>' +
              (W.innerWidth > 720 ? '<div class="tabel-w"><table class="tabel"><thead><tr><th>Nama</th>' + (adm() ? '<th>Kelompok</th>' : '') + '<th>Status</th><th>Jam kirim</th><th>Sumber / alasan</th><th></th></tr></thead><tbody>' + (baris.length ? baris.map(function (b) {
                return '<tr><td><b>' + esc(b.nama) + '</b></td>' + (adm() ? '<td class="nw">' + esc(b.kelompok) + '</td>' : '') + '<td>' + A.lencanaStatus(b.status) + '</td><td class="angka">' + esc(b.waktu || '-') + '</td><td class="redup">' + esc(b.sumber === 'manual' ? 'Manual: ' + b.alasan : b.sumber === 'otomatis' ? 'Otomatis (foto)' : '-') + '</td><td class="aksi">' +
                  (b.dok_id ? '<button class="btn ikon" data-foto="' + b.dok_id + '" data-nama="' + esc(b.nama) + '" aria-label="Lihat foto">' + ik('mata') + '</button>' : '') + (bolehKoreksi() && b.status !== 'Hadir' ? '<button class="btn kecil hantu" data-koreksi="' + b.santri_id + '">Ubah</button>' : '') + (adm() && (b.status !== 'Belum Mengirim' || b.dok_id) ? '<button class="btn ikon" style="color:#DC2626" data-hapus-abs="' + b.santri_id + '" title="Hapus absensi" aria-label="Hapus absensi">' + ik('sampah') + '</button>' : '') + '</td></tr>'; }).join('') : '<tr><td colspan="6">' + UI.kosong('kalender', 'Tidak ada data') + '</td></tr>') + '</tbody></table></div>'
                : '<div class="kartu" style="padding:6px 12px"><div class="daftar">' + (baris.length ? baris.map(function (b) {
                  return '<div class="item"><div class="isi"><b>' + esc(b.nama) + '</b><small>' + (b.waktu ? 'Kirim ' + esc(b.waktu) + ' WIB' : b.alasan ? esc(b.alasan) : '—') + (adm() ? ' · ' + esc(b.kelompok) : '') + '</small></div>' + A.lencanaStatus(b.status) +
                    (b.dok_id ? '<button class="btn ikon" data-foto="' + b.dok_id + '" data-nama="' + esc(b.nama) + '">' + ik('mata') + '</button>' : bolehKoreksi() ? '<button class="btn ikon" data-koreksi="' + b.santri_id + '" aria-label="Ubah status">' + ik('titik3') + '</button>' : '') + (adm() && (b.status !== 'Belum Mengirim' || b.dok_id) ? '<button class="btn ikon" style="color:#DC2626" data-hapus-abs="' + b.santri_id + '" aria-label="Hapus absensi">' + ik('sampah') + '</button>' : '') + '</div>'; }).join('') : UI.kosong('kalender', 'Tidak ada data')) + '</div></div>');
          } else {
            isi = d.tanggal.length ? '<div class="tabel-w" style="max-height:70vh"><table class="tabel matriks"><thead><tr><th class="nm">Nama</th>' + d.tanggal.map(function (t, i) { return '<th title="' + t + '">' + (i + 1) + '<div style="font-weight:400;text-transform:none;letter-spacing:0">' + t.slice(8) + '/' + t.slice(5, 7) + '</div></th>'; }).join('') + '<th>H</th><th>I</th><th>L</th><th>A</th><th>%</th></tr></thead><tbody>' +
              d.baris.map(function (b) { return '<tr><td class="nm"><b>' + esc(b.nama) + '</b>' + (adm() ? '<div class="kecil redup">' + esc(b.kelompok) + '</div>' : '') + '</td>' + b.sel.map(function (k, i) { return '<td>' + (k ? '<span class="sel ' + k + '" data-sel="' + b.santri_id + '|' + d.tanggal[i] + '" style="cursor:pointer">' + { H: '✓', I: 'I', L: 'L', S: 'S', A: 'A', B: '–', M: '?', T: '×' }[k] + '</span>' : '') + '</td>'; }).join('') +
                '<td class="angka">' + b.hadir + '</td><td class="angka">' + b.izin + '</td><td class="angka">' + (b.libur || 0) + '</td><td class="angka">' + b.alpa + '</td><td class="angka tebal" style="color:' + (b.persen >= 80 ? 'var(--hadir)' : b.persen >= 60 ? 'var(--emas-d)' : 'var(--alpa)') + '">' + b.persen + '%</td></tr>'; }).join('') + '</tbody></table></div>' +
              '<div class="legenda"><span><span class="sel H">✓</span>Hadir</span><span><span class="sel M">?</span>Menunggu verifikasi</span><span><span class="sel T">×</span>Foto ditolak</span><span><span class="sel I">I</span>Izin</span><span><span class="sel L">L</span>TPA libur (tidak dihitung)</span><span><span class="sel S">S</span>Sudah selesai lebih awal (tidak dihitung)</span><span><span class="sel A">A</span>Tidak Hadir</span><span><span class="sel B">–</span>Belum Mengirim</span></div>' : '<div class="kartu">' + UI.kosong('kalender', 'Program belum berjalan') + '</div>';
          }
          ctx.el.innerHTML = (peran === PB ? judulPonsel('Absensi', App().pilihKelHtml('pil-prog')) : '') + judulHal(peran === AD ? 'Monitoring Absensi' : 'Absensi Kelompok', hs.tampil === 'harian' ? esc(A.hariTgl(hs.tgl)) : 'Rekap periode program',
            peran === AD ? '<div class="baris">' + W.App.pilihKelHtml('pil-prog', true) + '</div>' : '') +
            '<div class="baris antara bungkus"><div class="segmen"><button data-tampil="harian" class="' + (hs.tampil === 'harian' ? 'on' : '') + '">Harian</button><button data-tampil="rekap" class="' + (hs.tampil === 'rekap' ? 'on' : '') + '">Rekap</button><button data-tampil="libur" class="' + (hs.tampil === 'libur' ? 'on' : '') + '">Libur TPA</button></div>' +
            (hs.tampil === 'harian' ? '<div class="baris"><button class="btn ikon" data-geser="-1" aria-label="Hari sebelumnya">' + ik('kiri') + '</button><input type="date" class="masukan" id="tgl" value="' + esc(hs.tgl) + '" min="' + esc(prog.tgl_mulai || '') + '" max="' + esc(prog.tgl_selesai || '') + '" style="width:auto"><button class="btn ikon" data-geser="1" aria-label="Hari berikutnya">' + ik('kanan') + '</button></div>' : '') + '</div>' + isi;
          ctx.on('click', '[data-tampil]', function (e, t) { hs.tampil = t.dataset.tampil; ctx.segar(); });
          ctx.on('click', '[data-f]', function (e, t) { hs.f = t.dataset.f; ctx.segar(); });
          ctx.on('click', '[data-geser]', function (e, t) { hs.tgl = A.geserTgl(hs.tgl, +t.dataset.geser); ctx.segar(); });
          var ti = $('#tgl', ctx.el); if (ti) ti.onchange = function () { if (ti.value) { hs.tgl = ti.value; ctx.segar(); } };
          ctx.on('click', '[data-foto]', function (e, t) { var b = d.baris.filter(function (x) { return x.dok_id === t.dataset.foto; })[0]; if (b && (b.status === 'Menunggu' || b.status === 'Ditolak')) return A.verifSatu({ id: b.dok_id, santri: b.nama, kelompok: b.kelompok, tanggal: hs.tgl, waktu: b.waktu, verif: b.status, alasan_tolak: b.alasan }); A.lihatFoto({ id: t.dataset.foto, judul: t.dataset.nama, sub: A.hariTgl(hs.tgl) }, adm() ? A.aksiHapusFoto(t.dataset.foto, t.dataset.nama + ' · ' + A.hariTgl(hs.tgl)) : null); });
          ctx.on('click', '[data-hapus-abs]', function (e, t) { var b = d.baris.filter(function (x) { return x.santri_id === t.dataset.hapusAbs; })[0]; A.hapusAbsen({ santri_id: b.santri_id, nama: b.nama, tanggal: hs.tgl, status: b.status, adaFoto: !!b.dok_id }); });
          ctx.on('click', '[data-koreksi]', function (e, t) { var b = d.baris.filter(function (x) { return x.santri_id === t.dataset.koreksi; })[0]; A.formKoreksi({ santri_id: b.santri_id, nama: b.nama, tanggal: hs.tgl, status: b.status }); });
          ctx.on('click', '[data-sel]', function (e, t) {
            var p = t.dataset.sel.split('|'), b = d.baris.filter(function (x) { return x.santri_id === p[0]; })[0], k = t.className.split(' ')[1];
            if (k === 'H' || k === 'M' || k === 'T') { hs.tgl = p[1]; hs.tampil = 'harian'; hs.f = ''; ctx.segar(); return; }
            if (bolehKoreksi()) A.formKoreksi({ santri_id: b.santri_id, nama: b.nama, tanggal: p[1], status: { I: 'Izin', A: 'Tidak Hadir', B: 'Belum Mengirim' }[k] });
          });
        });
      } });
  }
  halAbsensi(PB, 'p/absensi');
  halAbsensi(AD, 'a/absensi');

  /* ================= Dokumentasi / Bank Dokumentasi ================= */
  function halDok(peran, id) {
    var admin = peran === AD;
    Router.daftar(id, { peran: peran, judul: admin ? 'Bank Dokumentasi' : 'Dokumentasi', kerangka: 'galeri',
      muat: function () { return [['dok.list', par({ halaman: 1 })], ['staf.santri', par({})], ['lokasi.daftar', {}]]; },
      render: function (ctx) {
        var hs = A.HST[id] = A.HST[id] || { f: {}, hal: 1, pilih: false, dipilih: {} };
        var filt = par(Object.assign({ halaman: hs.hal }, hs.f));
        return Promise.all([Q('dok.list', filt), Q('staf.santri', par({})), Q('lokasi.daftar', {})]).then(function (h) {
          if (ctx.basi()) return;
          var d = h[0], santri = h[1].santri, lok = h[2], desa = {}; lok.forEach(function (l) { desa[l.desa] = 1; });
          var prog = (Sesi.boot || {}).program || {}, f = hs.f, jmlPilih = Object.keys(hs.dipilih).length;
          var sel = function (k, label, opsi) { return '<select class="chip ' + (f[k] ? 'on' : '') + '" data-filter="' + k + '" aria-label="' + label + '"><option value="">' + label + '</option>' + opsi.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(f[k] || '') === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; };
          var tglOps = []; if (prog.tgl_mulai) { var t = prog.tgl_mulai; while (t <= prog.tgl_selesai && t <= (Sesi.boot.hariIni || t)) { tglOps.unshift([t, A.tgl(t)]); t = A.geserTgl(t, 1); } }
          var filterHtml = '<div class="chips">' + sel('tanggal', 'Tanggal', tglOps) + sel('santri_id', 'Santri', santri.map(function (s) { return [s.id, s.nama]; })) + sel('desa', 'Desa', Object.keys(desa).sort().map(function (x) { return [x, x]; })) +
            sel('lokasi_id', 'TPA/TPQ', lok.filter(function (l) { return !f.desa || l.desa === f.desa; }).map(function (l) { return [l.id, l.nama_tpa]; })) +
            (Object.keys(f).some(function (k) { return f[k]; }) ? '<button class="chip" data-reset>' + ik('silang') + 'Reset</button>' : '') + '</div>';
          var halaman = Math.ceil(d.total / d.per);
          ctx.el.innerHTML = (peran === PB ? judulPonsel('Dokumentasi', App().pilihKelHtml('pil-prog')) : '') +
            judulHal(admin ? 'Bank Dokumentasi' : 'Dokumentasi Kelompok', d.total + ' foto · ' + (d.ukuran >= 1048576 ? (d.ukuran / 1048576).toFixed(1) + ' MB' : Math.round(d.ukuran / 1024) + ' KB'), '<div class="baris">' + (admin ? W.App.pilihKelHtml('pil-prog', true) : '') + '<button class="btn garis kecil" data-mode>' + ik('cek') + (hs.pilih ? 'Selesai memilih' : 'Pilih') + '</button></div>') +
            filterHtml +
            (hs.pilih ? '<div class="baris antara kartu tipis" style="padding:10px 14px"><b>' + jmlPilih + ' dipilih</b><div class="baris bungkus"><button class="btn hantu kecil" data-semua>Pilih semua di halaman ini</button>' + (admin ? '<button class="btn bahaya kecil" data-hapus-massal ' + (jmlPilih ? '' : 'disabled') + '>' + ik('sampah') + 'Hapus</button>' : '') + '<button class="btn kecil" data-unduh-pilih ' + (jmlPilih ? '' : 'disabled') + '>' + ik('unduh') + 'Unduh ZIP</button></div></div>' : '') +
            (d.baris.length ? '<div class="galeri ' + (hs.pilih ? 'pilih-mode' : '') + '">' + d.baris.map(function (x) {
              return '<div class="foto ' + (hs.dipilih[x.id] ? 'dipilih' : '') + '" data-id="' + x.id + '"><img data-dok="' + x.id + '" alt="Foto ' + esc(x.santri) + '"><span class="cek">' + ik('cek') + '</span>' +
                (x.verif !== 'Diterima' ? '<span class="lencana ' + (x.verif === 'Menunggu' ? 'l-emas' : 'l-tolak') + '" style="position:absolute;bottom:42px;left:6px;font-size:10px">' + (x.verif === 'Menunggu' ? 'Menunggu' : 'Ditolak') + '</span>' : '') + '<div class="lab"><b>' + esc(x.santri) + '</b>' + esc(A.tgl(x.tanggal, 'tanpaTahun')) + ' · ' + esc(x.waktu) + (admin ? ' · ' + esc(x.kelompok) : '') + '</div></div>'; }).join('') + '</div>'
              : '<div class="kartu">' + UI.kosong('galeri', 'Belum ada foto', 'Tidak ada dokumentasi yang cocok dengan filter.') + '</div>') +
            (halaman > 1 ? '<div class="halaman"><span class="redup kecil">Halaman ' + d.halaman + ' dari ' + halaman + '</span><div class="pil"><button data-hal="' + (d.halaman - 1) + '"' + (d.halaman <= 1 ? ' disabled' : '') + '>' + ik('kiri') + '</button><button class="on">' + d.halaman + '</button><button data-hal="' + (d.halaman + 1) + '"' + (d.halaman >= halaman ? ' disabled' : '') + '>' + ik('kanan') + '</button></div></div>' : '') +
            (!hs.pilih && d.total ? '<div class="fab"><button class="btn besar" data-zip>' + ik('paket') + 'Unduh ZIP</button></div>' : '');
          ctx.on('change', '[data-filter]', function (e, t) { f[t.dataset.filter] = t.value; if (t.dataset.filter === 'desa') f.lokasi_id = ''; hs.hal = 1; ctx.segar(); });
          ctx.on('click', '[data-reset]', function () { hs.f = {}; hs.hal = 1; ctx.segar(); });
          ctx.on('click', '[data-hal]', function (e, t) { hs.hal = +t.dataset.hal; ctx.segar(); });
          ctx.on('click', '[data-mode]', function () { hs.pilih = !hs.pilih; hs.dipilih = {}; ctx.segar(); });
          ctx.on('click', '[data-semua]', function () { d.baris.forEach(function (x) { hs.dipilih[x.id] = 1; }); ctx.segar(); });
          ctx.on('click', '[data-unduh-pilih]', function () {
            var ids = Object.keys(hs.dipilih);
            if (ids.length === 1) { A.API.panggil('dok.foto', { id: ids[0] }).then(function (r) { A.unduhData(r.data, r.nama); }).catch(UI.galat); return; }
            A.unduhZipIds(ids, 'dokumentasi_pilihan');
          });
          ctx.on('click', '[data-hapus-massal]', function () { A.hapusFoto(Object.keys(hs.dipilih), '', function () { hs.dipilih = {}; hs.pilih = false; }); });
          ctx.on('click', '[data-zip]', function () { A.menuZip(filt, d, santri); });
          ctx.on('click', '.foto[data-id]', function (e, t) {
            var x = d.baris.filter(function (z) { return z.id === t.dataset.id; })[0];
            if (hs.pilih) { if (hs.dipilih[x.id]) delete hs.dipilih[x.id]; else hs.dipilih[x.id] = 1; t.classList.toggle('dipilih'); var b = $('.kartu.tipis b', ctx.el); if (b) b.textContent = Object.keys(hs.dipilih).length + ' dipilih'; A.$$('[data-unduh-pilih],[data-hapus-massal]', ctx.el).forEach(function (bb) { bb.disabled = !Object.keys(hs.dipilih).length; }); return; }
            A.lihatFoto({ id: x.id, judul: x.santri + ' · ' + x.kelompok, sub: A.hariTgl(x.tanggal) + ' · ' + x.waktu + ' WIB · ' + (x.tpa ? x.tpa + ', ' + x.desa : ''), ket: x.keterangan },
              admin ? { aksi: '<button class="btn kecil bahaya" data-hapus-foto>' + ik('sampah') + 'Hapus</button>', siap: function (m) { $('[data-hapus-foto]', m.el).onclick = function () { m.tutup(); A.hapusFoto([x.id], x.santri + ' · ' + A.hariTgl(x.tanggal)); }; } } : null);
          });
        });
      } });
  }
  halDok(PB, 'p/dokumentasi');
  halDok(AD, 'a/dokumentasi');

  A.unduhZipIds = function (ids, nama) {
    var bagian = []; for (var i = 0; i < ids.length; i += 40) bagian.push(ids.slice(i, i + 40));
    var m = UI.modal({ judul: 'Menyiapkan ZIP', html: '<div class="tumpuk"><p class="redup" id="zPesan" style="margin:0">Menyiapkan…</p><div class="bar-unggah"><i id="zBar"></i></div></div>' }), k = 0;
    (function lanjut() {
      if (k >= bagian.length) { $('#zPesan', m.el).textContent = 'Selesai.'; return; }
      $('#zPesan', m.el).textContent = 'Bagian ' + (k + 1) + ' dari ' + bagian.length + '…';
      A.API.panggil('dok.zip.bagian', { ids: bagian[k], nama: nama + (bagian.length > 1 ? '_' + (k + 1) : '') }, { batasMs: 300000 }).then(function (z) { A.unduhData(z.data, z.nama); k++; $('#zBar', m.el).style.width = Math.round(k / bagian.length * 100) + '%'; lanjut(); })
        .catch(function (e) { $('#zPesan', m.el).textContent = e.message; });
    })();
  };
  A.menuZip = function (filt, d, santri) {
    var nm = (W.App.namaKelompok(W.App.kelompok()) || 'semua').replace(/[^\w]+/g, '_');
    UI.modal({ judul: 'Unduh dokumentasi (ZIP)', html: '<div class="pilihan-kartu">' +
      '<label><input type="radio" name="z" value="filter" checked><div><b>Sesuai filter saat ini</b><small>' + d.total + ' foto</small></div></label>' +
      '<label><input type="radio" name="z" value="santri"><div><b>Per santri</b><small><select class="masukan" id="zSantri" style="margin-top:6px">' + santri.map(function (s) { return '<option value="' + s.id + '">' + esc(s.nama) + '</option>'; }).join('') + '</select></small></div></label>' +
      '<label><input type="radio" name="z" value="tanggal"><div><b>Per tanggal</b><small><input type="date" class="masukan" id="zTgl" style="margin-top:6px" value="' + esc((Sesi.boot || {}).hariIni || '') + '"></small></div></label>' +
      '<label><input type="radio" name="z" value="semua"><div><b>Seluruh dokumentasi ' + (Sesi.peran() === 'admin' && !W.App.kelompok() ? 'program' : 'kelompok') + '</b><small>Dipecah otomatis per ±15 MB</small></div></label></div>',
      kaki: '<button class="btn garis" data-tutup>Batal</button><button class="btn" id="zMulai">' + ik('unduh') + 'Unduh</button>',
      siap: function (m) {
        $('#zMulai', m.el).onclick = function () {
          var v = $('input[name=z]:checked', m.el).value, base = par({}), nama = 'dokumentasi_' + nm;
          if (v === 'filter') { base = Object.assign({}, filt); delete base.halaman; nama += '_filter'; }
          if (v === 'santri') { base.santri_id = $('#zSantri', m.el).value; nama += '_' + ($('#zSantri', m.el).selectedOptions[0].textContent || '').replace(/[^\w]+/g, '_'); }
          if (v === 'tanggal') { base.tanggal = $('#zTgl', m.el).value; nama += '_' + base.tanggal; }
          m.tutup(); A.unduhZip(base, nama);
        };
      } });
  };

  /* ================= Laporan ================= */
  function halLaporan(peran, id) {
    var admin = peran === AD;
    Router.daftar(id, { peran: peran, judul: admin ? 'Laporan & Ekspor' : 'Laporan', kerangka: 'kartu',
      muat: function () { return [['laporan.riwayat', {}]]; },
      render: function (ctx) {
        var hs = A.HST[id] = A.HST[id] || { jenis: 'kelompok' }, prog = (Sesi.boot || {}).program || {};
        return Promise.all([Q('laporan.riwayat', {}), Q('staf.santri', par({}))]).then(function (h) {
          if (ctx.basi()) return;
          var rw = h[0], santri = h[1].santri;
          var jenis = [['kelompok', 'laporan', 'Rekap absensi kelompok', 'PDF landscape · satu kolom per tanggal']].concat(admin ? [['semua', 'lapis', 'Rekap absensi semua kelompok', 'PDF · satu halaman per kelompok']] : [])
            .concat([['santri', 'orang', 'Rekap absensi per santri', 'PDF · rincian harian'], ['dok_tgl', 'kalender', 'Dokumentasi per tanggal', 'ZIP foto'], ['dok_santri', 'galeri', 'Dokumentasi per santri', 'ZIP foto'], ['dok_kel', 'paket', 'Seluruh dokumentasi ' + (admin ? 'program' : 'kelompok'), 'ZIP foto · dipecah otomatis']]);
          var perluKel = hs.jenis === 'kelompok';
          ctx.el.innerHTML = (peran === PB ? judulPonsel('Laporan', App().pilihKelHtml('pil-prog')) : '') + judulHal(admin ? 'Laporan & Ekspor' : 'Laporan', 'Buat laporan absensi PDF atau unduh dokumentasi.', '') +
            '<a class="kartu klik baris" href="#/' + (admin ? 'a' : 'p') + '/survei-hasil" id="keSurvei" style="gap:12px;text-decoration:none;color:inherit;margin-bottom:10px"><span class="ik-bulat">' + ik('daftar') + '</span><div style="flex:1"><b>Hasil Survei Akhir Program</b><div class="kecil redup">Rekap jawaban santri' + (admin ? ', pembimbing' : '') + ' & TPA/TPQ · tautan survei TPA</div></div>' + ik('kanan') + '</a>' +
            '<a class="kartu klik baris" href="#/' + (admin ? 'a' : 'p') + '/sertifikat" id="keSert" style="gap:12px;text-decoration:none;color:inherit;margin-bottom:14px"><span class="ik-bulat emas">' + ik('piala') + '</span><div style="flex:1"><b>Sertifikat Partisipasi</b><div class="kecil redup">' + (admin ? 'Unduh sertifikat santri & pembimbing (PDF)' : 'Sertifikat Anda & santri bimbingan (PDF)') + '</div></div>' + ik('kanan') + '</a>' +
            '<div class="grid2 hp-satu" style="align-items:start"><div class="tumpuk"><div class="kartu tumpuk"><h3>Jenis laporan</h3><div class="pilihan-kartu">' + jenis.map(function (j) {
              return '<label><input type="radio" name="jenis" value="' + j[0] + '"' + (hs.jenis === j[0] ? ' checked' : '') + '>' + ik(j[1]) + '<div><b>' + j[2] + '</b><small>' + j[3] + '</small></div></label>'; }).join('') + '</div></div>' +
            '<div class="kartu tumpuk"><h3>Parameter</h3>' +
            (admin && (perluKel || /^dok_/.test(hs.jenis)) ? '<div class="isian"><label>Kelompok</label><select class="masukan" id="pKel">' + (perluKel ? '' : '<option value="">Semua kelompok</option>') + W.App.daftarKelompok().map(function (k) { return '<option value="' + k.id + '"' + (k.id === W.App.kelompok() ? ' selected' : '') + '>' + esc(k.nama) + '</option>'; }).join('') + '</select></div>' : '') +
            (/santri/.test(hs.jenis) ? '<div class="isian"><label>Santri</label><select class="masukan" id="pSantri">' + santri.map(function (s) { return '<option value="' + s.id + '">' + esc(s.nama) + (admin ? ' · ' + esc(s.kelompok) : '') + '</option>'; }).join('') + '</select></div>' : '') +
            (hs.jenis === 'dok_tgl' ? '<div class="isian"><label>Tanggal</label><input type="date" class="masukan" id="pTgl" value="' + esc((Sesi.boot || {}).hariIni || '') + '"></div>'
              : !/^dok_/.test(hs.jenis) ? '<div class="grid2"><div class="isian"><label>Dari</label><input type="date" class="masukan" id="pDari" value="' + esc(prog.tgl_mulai || '') + '" min="' + esc(prog.tgl_mulai || '') + '" max="' + esc(prog.tgl_selesai || '') + '"></div><div class="isian"><label>Sampai</label><input type="date" class="masukan" id="pSampai" value="' + esc(prog.tgl_selesai || '') + '" min="' + esc(prog.tgl_mulai || '') + '" max="' + esc(prog.tgl_selesai || '') + '"></div></div>' : '') +
            '<button class="btn besar penuh" id="buat">' + ik(/^dok_/.test(hs.jenis) ? 'paket' : 'laporan') + (/^dok_/.test(hs.jenis) ? 'Unduh ZIP' : 'Buat Laporan PDF') + '</button></div></div>' +
            '<div class="tumpuk"><div class="kartu tumpuk"><h3>Pratinjau format</h3><div class="pdf-mini"><div class="k"></div><div class="kecil redup tengah" style="font-size:10px">' + esc(((Sesi.boot || {}).lembaga || {}).nama || 'Pondok Pesantren An-Nur') + '</div>' +
            [1, 2, 3, 4, 5, 6].map(function (r) { return '<div class="g"><i></i>' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (c) { return '<i class="' + ((r * c) % 4 ? 'h' : '') + '"></i>'; }).join('') + '</div>'; }).join('') + '</div><small class="redup">Kop pesantren, identitas kelompok & pembimbing, tabel ✓ / I / A / –, total & persentase, ruang tanda tangan.</small></div>' +
            '<div class="kartu"><div class="kartu-h"><h3>Riwayat laporan</h3></div>' + (rw.length ? '<div class="daftar">' + rw.map(function (r) { return '<div class="item">' + ik('laporan') + '<div class="isi"><b>' + esc(r.nama) + '</b><small>' + esc(r.waktu) + (admin ? ' · ' + esc(r.oleh) : '') + '</small></div><button class="btn ikon" data-ulang="' + esc(r.file_id) + '" aria-label="Unduh">' + ik('unduh') + '</button></div>'; }).join('') + '</div>' : UI.kosong('laporan', 'Belum ada laporan')) + '</div>' +
            '<div class="kartu tumpuk" id="kartuEkspor"><h3>' + ik('unduh') + ' Ekspor Excel</h3>' +
              '<div class="isian"><label for="eKel">Cakupan</label><select class="masukan" id="eKel">' + (admin ? '<option value="">Semua kelompok</option>' : '') + W.App.daftarKelompok().map(function (k) { return '<option value="' + k.id + '">' + esc(k.nama) + '</option>'; }).join('') + '</select></div>' +
              '<div class="ekspor-pilih"><button class="ekspor-btn" data-xlsx="santri"><span class="ekspor-ik">' + ik('orang2') + '</span><span><b>Data Santri</b><small>Identitas, TPA, HP, rekap kehadiran & foto</small></span></button>' +
              '<button class="ekspor-btn" data-xlsx="lokasi"><span class="ekspor-ik emas">' + ik('lokasi') + '</span><span><b>Identitas TPA/TPQ</b><small>Alamat, pengelola, murid, peta & santri pengabdi</small></span></button></div>' +
              '<small class="redup">Berkas .xlsx langsung bisa dibuka di Excel, Google Sheets, atau WPS. Lembar kedua berisi ringkasan.</small>' +
              (admin ? '<div class="garis-tipis"></div><div class="kecil redup" style="font-weight:600">Data lain (CSV)</div><div class="grid2">' + [['pengguna', 'Data pembimbing'], ['rekap', 'Rekap absensi'], ['dokumentasi', 'Rekap dokumentasi']].map(function (x) { return '<button class="btn garis kecil" data-ekspor="' + x[0] + '">' + ik('unduh') + x[1] + '</button>'; }).join('') + '</div>' : '') + '</div>' + '</div></div>';
          ctx.on('change', 'input[name=jenis]', function (e, t) { hs.jenis = t.value; ctx.segar(); });
          ctx.on('click', '#buat', function (e, b) {
            var j = hs.jenis, kel = $('#pKel', ctx.el) ? $('#pKel', ctx.el).value : W.App.kelompok(), nm = (W.App.namaKelompok(kel) || 'semua').replace(/[^\w]+/g, '_');
            var base = App().pp({}); if (kel) base.kelompok_id = kel;
            if (j === 'kelompok' || j === 'semua' || j === 'santri') {
              var p = App().pp({ jenis: j, dari: $('#pDari', ctx.el).value, sampai: $('#pSampai', ctx.el).value });
              if (j === 'kelompok') { if (!kel) return UI.toast('Pilih kelompok.', 'peringatan'); p.kelompok_id = kel; }
              if (j === 'santri') p.santri_id = $('#pSantri', ctx.el).value;
              return A.unduhPdf(p, b).then(function () { Router.muatUlang(); });
            }
            if (j === 'dok_tgl') { base.tanggal = $('#pTgl', ctx.el).value; return A.unduhZip(base, 'dokumentasi_' + nm + '_' + base.tanggal); }
            if (j === 'dok_santri') { base.santri_id = $('#pSantri', ctx.el).value; return A.unduhZip(base, 'dokumentasi_' + ($('#pSantri', ctx.el).selectedOptions[0].textContent || '').split(' · ')[0].replace(/[^\w]+/g, '_')); }
            A.unduhZip(base, 'dokumentasi_' + nm);
          });
          ctx.on('click', '[data-ulang]', function (e, b) { UI.sibuk(b, true, ''); A.API.panggil('laporan.unduh', { file_id: b.dataset.ulang }).then(function (r) { UI.sibuk(b, false); A.unduhData(r.data, r.nama); }).catch(function (er) { UI.sibuk(b, false); UI.galat(er); }); });
          ctx.on('click', '[data-xlsx]', function (e, b) { var k = $('#eKel', ctx.el).value, pp = App().pp({}); if (k) pp.kelompok_id = k; A.eksporExcel(b.dataset.xlsx, pp, b); });
          ctx.on('click', '[data-ekspor]', function (e, b) { UI.sibuk(b, true, 'Menyiapkan…'); A.API.panggil('adm.ekspor', App().pp({ jenis: b.dataset.ekspor })).then(function (r) { UI.sibuk(b, false); A.unduhCsv(r.nama + '_' + (Sesi.boot.hariIni || ''), r.head, r.rows); }).catch(function (er) { UI.sibuk(b, false); UI.galat(er); }); });
        });
      } });
  }
  halLaporan(PB, 'p/laporan');
  halLaporan(AD, 'a/laporan');
  /* ================= Verifikasi foto ================= */
  var ALASAN_CEPAT = ['Foto buram / tidak jelas', 'Tidak menunjukkan kegiatan mengajar', 'Bukan foto hari ini / foto lama', 'Foto sama dengan kiriman sebelumnya', 'Lokasi tidak sesuai'];
  A.verifKirim = function (ids, keputusan, alasan, apresiasi) {
    return T('dok.verif', { ids: ids, keputusan: keputusan, alasan: alasan || '', apresiasi: apresiasi || '' }).then(function (r) {
      Sesi.muatBoot().then(function () { W.App.pasangShell(Router.saatIni, A.Halaman[Router.saatIni]); }).catch(function () { });
      return r;
    });
  };
  A.formTolak = function (ids, label, setelah) {
    UI.modal({ judul: ids.length > 1 ? 'Tolak ' + ids.length + ' foto' : 'Tolak foto', html: '<div class="tumpuk">' + (label ? '<div class="kartu-terpilih"><div class="isi"><b>' + esc(label) + '</b></div></div>' : '') +
      '<div class="isian"><label>Pilih alasan cepat</label><div class="alasan-cepat">' + ALASAN_CEPAT.map(function (a) { return '<button type="button" class="chip" data-al="' + esc(a) + '">' + esc(a) + '</button>'; }).join('') + '</div></div>' +
      '<div class="isian"><label for="alTolak">Alasan penolakan <span class="wajib">*</span></label><textarea class="masukan" id="alTolak" maxlength="200" placeholder="Jelaskan apa yang perlu diperbaiki santri"></textarea><small class="redup">Alasan ini ditampilkan ke santri, lalu santri diminta mengirim ulang foto baru.</small></div></div>',
      kaki: '<button class="btn garis" data-tutup>Batal</button><button class="btn bahaya" id="okTolak">' + ik('silang') + 'Tolak foto</button>',
      siap: function (m) {
        var ta = $('#alTolak', m.el);
        A.$$('[data-al]', m.el).forEach(function (b) { b.onclick = function () { ta.value = b.dataset.al; A.$$('[data-al]', m.el).forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
        $('#okTolak', m.el).onclick = function () {
          var al = ta.value.trim(), b = this; if (!al) { ta.focus(); return UI.toast('Alasan wajib diisi.', 'peringatan'); }
          UI.sibuk(b, true, 'Menyimpan…');
          A.verifKirim(ids, 'tolak', al).then(function () { m.tutup(); UI.toast(ids.length > 1 ? ids.length + ' foto ditolak.' : 'Foto ditolak. Santri diminta kirim ulang.', 'info'); if (setelah) setelah(); else Router.muatUlang(); })
            .catch(function (e) { UI.sibuk(b, false); UI.galat(e); });
        };
      } });
  };
  /* Terima foto + apresiasi (opsional) untuk santri */
  var APRESIASI_CEPAT = ['MasyaAllah, semangat!', 'Barakallahu fiik', 'Jazakallahu khairan', 'Tertib sekali', 'Terus istiqamah ya'];
  A.formTerima = function (ids, label, setelah) {
    UI.modal({ judul: 'Terima foto', html: '<div class="tumpuk">' + (label ? '<div class="kartu-terpilih"><div class="isi"><b>' + esc(label) + '</b></div></div>' : '') +
      '<div class="isian"><label>' + ik('hati') + ' Kirim apresiasi (opsional)</label><div class="alasan-cepat">' + APRESIASI_CEPAT.map(function (a) { return '<button type="button" class="chip" data-apr="' + esc(a) + '">' + esc(a) + '</button>'; }).join('') + '</div></div>' +
      '<div class="isian"><label for="aprTeks">Tambah kata sendiri</label><textarea class="masukan" id="aprTeks" maxlength="150" placeholder="Mis. Anak-anak tertib sekali membaca iqra"></textarea><small class="redup">Apresiasi tampil di beranda santri. Boleh dikosongkan.</small></div></div>',
      kaki: '<button class="btn garis" data-tutup>Batal</button><button class="btn hijau" id="okTerima">' + ik('cek') + '<span>Terima</span></button>',
      siap: function (m) {
        var ta = $('#aprTeks', m.el), ok = $('#okTerima', m.el), lab = function () { $('span', ok).textContent = ta.value.trim() ? 'Terima & kirim' : 'Terima'; };
        A.$$('[data-apr]', m.el).forEach(function (b) { b.onclick = function () { var on = !b.classList.contains('on'); A.$$('[data-apr]', m.el).forEach(function (x) { x.classList.remove('on'); }); if (on) { b.classList.add('on'); ta.value = b.dataset.apr; } else ta.value = ''; lab(); }; });
        ta.oninput = lab;
        ok.onclick = function () {
          UI.sibuk(ok, true, 'Menyimpan…'); var apr = ta.value.trim();
          A.verifKirim(ids, 'terima', '', apr).then(function () { m.tutup(); UI.toast(apr ? 'Diterima, apresiasi terkirim.' : 'Foto diterima. Kehadiran tercatat.'); if (setelah) setelah(); else Router.muatUlang(); })
            .catch(function (e) { UI.sibuk(ok, false); UI.galat(e); });
        };
      } });
  };
  /* Satu foto: tampilkan besar + Terima / Tolak */
  A.verifSatu = function (x, setelah) {
    return A.lihatFoto({ id: x.id, judul: x.santri + (x.kelompok ? ' · ' + x.kelompok : ''), sub: A.hariTgl(x.tanggal) + (x.waktu ? ' · ' + x.waktu + ' WIB' : '') + (x.verif === 'Ditolak' ? ' · DITOLAK: ' + (x.alasan_tolak || '') : ''), ket: x.keterangan },
      { aksi: (x.verif !== 'Ditolak' ? '<button class="btn kecil bahaya" data-vt>' + ik('silang') + 'Tolak</button>' : '') + (x.verif !== 'Diterima' ? '<button class="btn kecil hijau" data-vy>' + ik('cek') + 'Terima</button>' : ''),
        siap: function (mm) {
          var t = $('[data-vt]', mm.el), y = $('[data-vy]', mm.el);
          if (t) t.onclick = function () { mm.tutup(); A.formTolak([x.id], x.santri + ' · ' + A.hariTgl(x.tanggal), setelah); };
          if (y) y.onclick = function () { mm.tutup(); A.formTerima([x.id], x.santri + ' · ' + A.hariTgl(x.tanggal), setelah); };
        } });
  };

  function halVerif(peran, id) {
    var admin = peran === AD;
    Router.daftar(id, { peran: peran, judul: admin ? 'Verifikasi Foto' : 'Verifikasi', kerangka: 'galeri',
      muat: function () { return [['dok.list', par({ status_verif: 'Menunggu', halaman: 1, per: 30 })]]; },
      render: function (ctx) {
        var hs = A.HST[id] = A.HST[id] || { tab: 'Menunggu', hal: 1 };
        return Q('dok.list', par({ status_verif: hs.tab, halaman: hs.hal, per: 30 }), { ttl: 0 }).then(function (d) {   /* antrean selalu dicek ulang di latar */
          if (ctx.basi()) return;
          var wajib = !(Sesi.boot && Sesi.boot.setelan && Sesi.boot.setelan.wajibVerif === false), n = Math.max(1, Math.ceil(d.total / d.per));
          var kartu = function (x) {
            return '<div class="verif-kartu" data-v="' + x.id + '"><div class="foto" data-buka="' + x.id + '"><img data-dok="' + x.id + '" alt="Foto ' + esc(x.santri) + '"><div class="lab"><b>Ketuk untuk memperbesar</b></div></div>' +
              '<div class="isi-v"><div class="baris antara"><b>' + esc(x.santri) + '</b><span class="kecil redup nw">' + esc(A.tgl(x.tanggal, 'tanpaTahun')) + ' · ' + esc(x.waktu) + '</span></div>' +
              '<div class="kecil redup">' + esc(x.kelompok) + (x.tpa ? ' · ' + esc(x.tpa) + ', ' + esc(x.desa) : ' · lokasi belum diisi') + '</div>' +
              (x.keterangan ? '<div class="kecil">“' + esc(x.keterangan) + '”</div>' : '') +
              (x.verif === 'Ditolak' ? '<div class="catatan merah" style="padding:8px 10px">' + ik('info') + '<div>Ditolak' + (x.verif_oleh ? ' oleh ' + esc(x.verif_oleh) : '') + ': ' + esc(x.alasan_tolak) + '<br><small>Menunggu santri mengirim ulang.</small></div></div>' : '') +
              (x.verif === 'Diterima' && x.verif_oleh ? '<div class="kecil" style="color:var(--hadir)">Diterima oleh ' + esc(x.verif_oleh) + '</div>' : '') + '</div>' +
              '<div class="aksi-v">' + (x.verif !== 'Ditolak' ? '<button class="btn garis-merah" data-tolak="' + x.id + '">' + ik('silang') + 'Tolak</button>' : '<span></span>') +
              (x.verif !== 'Diterima' ? '<button class="btn hijau" data-terima="' + x.id + '">' + ik('cek') + 'Terima</button>' : '<span></span>') + '</div></div>';
          };
          ctx.el.innerHTML = (peran === PB ? judulPonsel('Verifikasi', App().pilihKelHtml('pil-prog')) : '') +
            judulHal('Verifikasi Foto', 'Foto baru dihitung <b>Hadir</b> setelah diterima. Foto yang ditolak harus dikirim ulang oleh santri.', admin ? '<div class="baris">' + W.App.pilihKelHtml('pil-prog', true) + '</div>' : '') +
            (!wajib ? '<div class="catatan emas">' + ik('info') + '<div>Verifikasi wajib sedang <b>dinonaktifkan</b> di Pengaturan, sehingga foto baru langsung dihitung hadir.</div></div>' : '') +
            '<div class="baris antara bungkus"><div class="segmen">' + ['Menunggu', 'Ditolak', 'Diterima'].map(function (t) { return '<button data-tab="' + t + '" class="' + (hs.tab === t ? 'on' : '') + '">' + t + (hs.tab === t ? ' · ' + d.total : '') + '</button>'; }).join('') + '</div>' +
            (hs.tab === 'Menunggu' && d.baris.length > 1 ? '<button class="btn hijau kecil" id="terimaSemua">' + ik('cek') + 'Terima semua di halaman ini (' + d.baris.length + ')</button>' : '') + '</div>' +
            (d.baris.length ? '<div class="verif-grid">' + d.baris.map(kartu).join('') + '</div>' : '<div class="kartu">' + UI.kosong('cekBul', hs.tab === 'Menunggu' ? 'Semua foto sudah diperiksa' : 'Tidak ada foto', hs.tab === 'Menunggu' ? 'Alhamdulillah, tidak ada antrean verifikasi.' : '') + '</div>') +
            (n > 1 ? '<div class="halaman"><span class="redup kecil">Halaman ' + d.halaman + ' dari ' + n + '</span><div class="pil"><button data-hal="' + (d.halaman - 1) + '"' + (d.halaman <= 1 ? ' disabled' : '') + '>' + ik('kiri') + '</button><button class="on">' + d.halaman + '</button><button data-hal="' + (d.halaman + 1) + '"' + (d.halaman >= n ? ' disabled' : '') + '>' + ik('kanan') + '</button></div></div>' : '');
          var cari = function (vid) { return d.baris.filter(function (x) { return x.id === vid; })[0]; };
          var pergi = function (vid) { var k = $('[data-v="' + vid + '"]', ctx.el); if (k) { k.classList.add('pergi'); setTimeout(function () { k.remove(); if (!$('.verif-kartu', ctx.el)) Router.muatUlang(); }, 250); } };
          var setelah = function (vid) { return function () { if (hs.tab === 'Menunggu') pergi(vid); else Router.muatUlang(); }; };
          ctx.on('click', '[data-tab]', function (e, t) { hs.tab = t.dataset.tab; hs.hal = 1; ctx.segar(); });
          ctx.on('click', '[data-hal]', function (e, t) { hs.hal = +t.dataset.hal; ctx.segar(); });
          ctx.on('click', '[data-buka]', function (e, t) { var x = cari(t.dataset.buka); A.verifSatu(x, setelah(x.id)); });
          ctx.on('click', '[data-terima]', function (e, b) {
            var vid = b.dataset.terima, x = cari(vid); A.formTerima([vid], x.santri + ' · ' + A.hariTgl(x.tanggal), setelah(vid));
          });
          ctx.on('click', '[data-tolak]', function (e, b) { var x = cari(b.dataset.tolak); A.formTolak([x.id], x.santri + ' · ' + A.hariTgl(x.tanggal), setelah(x.id)); });
          ctx.on('click', '#terimaSemua', function (e, b) {
            var ids = d.baris.map(function (x) { return x.id; });
            UI.konfirmasi({ judul: 'Terima ' + ids.length + ' foto?', pesan: 'Pastikan Anda sudah melihat semua foto di halaman ini. Kehadiran ' + ids.length + ' santri akan tercatat <b>Hadir</b>.', ya: 'Terima semua' }).then(function (ya) {
              if (!ya) return; UI.sibuk(b, true, 'Menyimpan…');
              A.verifKirim(ids, 'terima').then(function () { UI.toast(ids.length + ' foto diterima.'); Router.muatUlang(); }).catch(function (er) { UI.sibuk(b, false); UI.galat(er); });
            });
          });
        });
      } });
  }


  /* ================= Papan 10 Pembimbing Teraktif (langsung, bergerak) ================= */
  var PAPAN = { d: null, rank: {}, skor: {}, ubah: {}, t: 0 };
  var KURANGI_GERAK = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function jamKini() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  A.PapanTeraktif = function (wadah, opsi) {
    opsi = opsi || {};
    if (!wadah) return;
    var saya = ((Sesi.boot || {}).me || {}).id, timer = null, jalan = false;
    function hitungNaik(el, dari, ke) {
      if (KURANGI_GERAK || dari === ke || dari == null) { el.textContent = ke; return; }
      var t0 = performance.now(), dur = 800;
      (function langkah(t) { var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = (Math.round((dari + (ke - dari) * e) * 10) / 10); if (k < 1 && el.isConnected) requestAnimationFrame(langkah); })(t0);
    }
    function gambar(d, animasi) {
      if (!wadah.isConnected) return;
      var semua = d.baris || [], top = semua.slice(0, 10), sayaRow = semua.filter(function (r) { return r.user_id === saya; })[0];
      var luar = sayaRow && sayaRow.peringkat > 10 ? sayaRow : null, sekarang = Date.now();
      // catat perubahan peringkat dibanding tampilan sebelumnya
      if (animasi) semua.forEach(function (r) { var lama = PAPAN.rank[r.user_id]; if (lama && lama !== r.peringkat) PAPAN.ubah[r.user_id] = { n: lama - r.peringkat, t: sekarang }; else if (!lama && Object.keys(PAPAN.rank).length) PAPAN.ubah[r.user_id] = { baru: 1, t: sekarang }; });
      var posLama = {}; A.$$('[data-p-uid]', wadah).forEach(function (el) { posLama[el.dataset.pUid] = el.getBoundingClientRect().top; });
      var batas = semua.length > 3 ? semua[2].skor : null;
      var saran = function (r) {
        if (r.user_id !== saya || batas == null || r.peringkat <= 3) return '';
        var kurang = Math.max(0.1, Math.round((batas - r.skor) * 10) / 10);
        return '<div class="zona-saran">' + ik('naik') + '<span>' + (batas - r.skor <= 0 ? 'Skor Anda sama dengan peringkat 3. Tuntaskan verifikasi lebih cepat untuk masuk Zona Juara.' : 'Kurang <b>' + kurang + ' poin</b> lagi masuk Zona Juara.') + (opsi.menunggu ? ' Ada ' + opsi.menunggu + ' foto menunggu verifikasi.' : '') + '</span></div>';
      };
      var zona = function () { return batas == null ? '' : '<div class="zona-juara"><i></i><span>ZONA JUARA · batas ' + batas + '</span><i></i></div>'; };
      var baris = function (r) {
        var u = PAPAN.ubah[r.user_id], tanda = '';
        if (u && sekarang - u.t < 20000) tanda = u.baru ? '<span class="gerak g-baru">baru</span>' : u.n > 0 ? '<span class="gerak g-naik">▲' + u.n + '</span>' : '<span class="gerak g-turun">▼' + (-u.n) + '</span>';
        return '<div class="papan-baris' + (r.user_id === saya ? ' saya' : '') + (r.peringkat <= 3 ? ' top' + r.peringkat : '') + '" data-p-uid="' + r.user_id + '"><div class="papan-no' + (r.peringkat <= 3 ? ' m' + r.peringkat : '') + '">' + r.peringkat + '</div>' +
          '<div class="papan-isi"><div class="papan-nama"><b>' + esc(r.nama) + '</b>' + (r.user_id === saya ? '<span class="lencana l-teal">Anda</span>' : '') + tanda + '</div><small>' + esc(r.kelompok || '') + '</small><div class="bar-p"><i style="width:' + Math.min(100, r.skor) + '%"></i></div></div>' +
          '<div class="papan-skor"><b data-skor="' + r.user_id + '">' + (PAPAN.skor[r.user_id] != null && animasi ? PAPAN.skor[r.user_id] : r.skor) + '</b><small>poin</small></div>' + saran(r) + '</div>';
      };
      wadah.innerHTML = '<div class="kartu papan-top"><div class="papan-eyebrow">Fastabiqul Khairat</div><div class="kartu-h"><h3>' + ik('piala') + ' 10 Pembimbing Teraktif Hari Ini</h3><a class="kecil" href="#/p/peringkat">Semua ' + ik('kanan') + '</a></div>' +
        '<div class="papan-status">' + (d.final ? '<span class="lencana l-hadir">' + ik('gembok') + 'Final hari ini</span>' : '<span class="langsung"><i></i>Langsung</span><span class="redup">diperbarui ' + jamKini() + ' · dikunci pukul ' + esc(d.tutup) + '</span>') + '</div>' +
        (top.length ? '<div class="papan-daftar">' + top.map(function (r, i) { return baris(r) + (i === 2 && top.length > 3 ? zona() : ''); }).join('') + (luar ? '<div class="papan-pisah">⋯</div>' + baris(luar) : '') + '</div>'
          : '<div class="kecil redup" style="padding:8px 0">Belum ada pembimbing yang dinilai hari ini. Peringkat muncul setelah ada foto santri yang masuk.</div>') +
        (sayaRow ? '' : (top.length ? '<div class="kecil redup">Anda belum dinilai hari ini (belum ada foto masuk dari kelompok Anda).</div>' : '')) + '</div>';
      // animasi: baris bergeser dari posisi lama ke posisi baru (FLIP) + skor menghitung naik
      A.$$('[data-p-uid]', wadah).forEach(function (el) {
        var uid = el.dataset.pUid, r = semua.filter(function (x) { return x.user_id === uid; })[0];
        var b = el.querySelector('[data-skor]'); hitungNaik(b, animasi ? PAPAN.skor[uid] : null, r.skor);
        if (KURANGI_GERAK || !animasi) return;
        if (posLama[uid] != null) {
          var dy = posLama[uid] - el.getBoundingClientRect().top;
          if (Math.abs(dy) > 2) { el.style.transform = 'translateY(' + dy + 'px)'; el.style.transition = 'none'; el.offsetHeight; el.style.transition = 'transform .7s cubic-bezier(.2,.8,.2,1)'; el.style.transform = ''; el.classList.add('pindah'); setTimeout(function () { el.classList.remove('pindah'); }, 900); }
        } else if (Object.keys(posLama).length) el.classList.add('masuk');
      });
      semua.forEach(function (r) { PAPAN.rank[r.user_id] = r.peringkat; PAPAN.skor[r.user_id] = r.skor; });
    }
    function ambil() {
      if (jalan || document.hidden) return; jalan = true;
      A.API.panggil('peringkat.harian', App().pp({}), { diam: true }).then(function (d) {
        jalan = false; var adaLama = !!PAPAN.d; var beda = !PAPAN.d || A.hashData(PAPAN.d.baris) !== A.hashData(d.baris) || PAPAN.d.final !== d.final;
        PAPAN.d = d; PAPAN.t = Date.now();
        if (beda || !wadah.querySelector('.papan-top')) gambar(d, adaLama); else { var st = wadah.querySelector('.papan-status .redup'); if (st) st.textContent = 'diperbarui ' + jamKini() + ' · dikunci pukul ' + d.tutup; }
      }).catch(function () { jalan = false; if (!wadah.querySelector('.papan-top')) wadah.innerHTML = ''; });
    }
    if (PAPAN.d) gambar(PAPAN.d, false); else wadah.innerHTML = '<div class="kartu papan-top"><div class="kartu-h"><h3>' + ik('piala') + ' 10 Pembimbing Teraktif Hari Ini</h3></div><div class="sk-baris"></div><div class="sk-baris"></div><div class="sk-baris"></div></div>';
    if (Date.now() - PAPAN.t > 5000) ambil();
    timer = setInterval(function () { if (!wadah.isConnected) { clearInterval(timer); document.removeEventListener('visibilitychange', lihat); return; } ambil(); }, 30000);
    var lihat = function () { if (!document.hidden && wadah.isConnected) ambil(); };
    document.addEventListener('visibilitychange', lihat);
  };
  /* ================= Pembimbing Teraktif ================= */
  var MEDALI = ['🥇', '🥈', '🥉'];
  function ini2(nm) { return String(nm || '').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join(''); }
  function durasiMenit(m) { return m < 60 ? m + ' menit' : Math.floor(m / 60) + ' jam' + (m % 60 ? ' ' + (m % 60) + ' menit' : ''); }
  function rinciPeringkat(r, kat) {
    var fakta = {
      cepat: r.menit_rata === '' || r.menit_rata == null ? 'Belum memverifikasi foto' : 'Rata-rata ' + durasiMenit(Number(r.menit_rata)) + ' sejak foto masuk',
      tuntas: r.foto_putus + ' dari ' + r.foto_masuk + ' foto diputuskan sebelum jam tutup',
      hadir: r.hadir_pct + '% santri hadir (foto diterima)',
      wa: r.wa_perlu != null ? (r.wa_perlu ? r.wa_klik + ' dari ' + r.wa_perlu + ' santri yang perlu diingatkan' : 'Tidak ada santri yang perlu diingatkan') : r.wa_klik + ' santri diingatkan',
      bina: r.ditolak != null ? (r.ditolak ? r.pulih + ' dari ' + r.ditolak + ' foto ditolak berhasil dikirim ulang & diterima' : 'Tidak ada penolakan (nilai penuh)') : ''
    };
    return '<div class="rinci-p">' + kat.map(function (c) {
      var v = Number(r['s_' + c.k]) || 0, pc = c.bobot ? Math.round(v / c.bobot * 100) : 0;
      return '<div class="rinci-baris"><div class="baris antara"><span>' + esc(c.label) + '</span><b class="angka">' + v + '<small>/' + c.bobot + '</small></b></div><div class="bar-p"><i style="width:' + pc + '%"></i></div>' + (fakta[c.k] ? '<small class="redup">' + esc(fakta[c.k]) + '</small>' : '') + '</div>';
    }).join('') + (r.tanda ? '<div class="catatan emas">' + ik('awas') + '<div>' + esc(r.tanda) + '</div></div>' : '') + '</div>';
  }
  function halPeringkat(peran, id) {
    var admin = peran === AD;
    Router.daftar(id, { peran: peran, judul: 'Pembimbing Teraktif', kerangka: 'tabel',
      muat: function () { return [['peringkat.harian', par({})]]; },
      render: function (ctx) {
        var hi0 = (Sesi.boot || {}).hariIni, hs = A.HST[id] = A.HST[id] || { tab: 'harian', tgl: hi0, buka: {} }, saya = ((Sesi.boot || {}).me || {}).id;
        var kepala = function (sub, kanan) {
          return (peran === PB ? judulPonsel('Teraktif', '') : '') + judulHal('Pembimbing Teraktif', sub, kanan || '') +
            '<div class="segmen">' + [['harian', 'Hari ini'], ['pekan', 'Pekan'], ['bulan', 'Bulan'], ['program', 'Kegiatan']].map(function (t) { return '<button data-tab="' + t[0] + '" class="' + (hs.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>';
        };
        ctx.on('click', '[data-tab]', function (e, t) { hs.tab = t.dataset.tab; ctx.segar(); });
        if (hs.tab !== 'harian') {
          return Q('peringkat.rekap', par({ rentang: hs.tab })).then(function (d) {
            if (ctx.basi()) return;
            var j = d.baris[0], prg = hs.tab === 'program', namaRentang = hs.tab === 'pekan' ? 'Pekan ini' : prg ? 'Selama kegiatan' : 'Bulan ini';
            var kartuJuara = j ? '<div class="juara-pekan"><svg class="jp-ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>' +
              '<span class="jp-eyebrow">' + (prg ? ((d.program || {}).berakhir ? 'Pembimbing Teraktif Selama Kegiatan · ' : 'Sementara memimpin selama kegiatan · ') + esc((d.program || {}).nama || '') : (d.sampai < d.hariIni ? 'Juara ' : 'Sementara memimpin · ') + namaRentang + ' · ' + esc(A.tgl(d.dari, 'tanpaTahun')) + '–' + esc(A.tgl(d.sampai, 'tanpaTahun'))) + '</span>' +
              '<div class="baris" style="gap:12px"><div class="jp-av">' + esc(ini2(j.nama)) + '</div><div><b class="jp-nama">' + esc(j.nama) + (j.user_id === saya ? ' · Anda' : '') + '</b><span class="jp-kel">' + esc(j.kelompok || '') + '</span></div></div>' +
              '<div class="jp-stat"><div><b style="color:#FDE68A">' + j.juara1 + '×</b><span>juara harian</span></div><div><b>' + j.rata + '</b><span>rata-rata skor</span></div><div><b>' + j.hari + '/' + d.jumlahHari + '</b><span>hari dinilai</span></div></div>' +
              '<span class="jp-doa">“Barakallahu fiik. Semoga menjadi amal jariyah dan teladan bagi santri.”</span></div>' : '';
            var hariJuara = hs.tab === 'pekan' || prg ? '<div class="kartu tumpuk"><b>Juara harian ' + namaRentang.toLowerCase() + '</b><div class="jh-grid' + (prg ? ' jh-panjang' : '') + '">' + d.juaraHari.map(function (h) {
              var dt = new Date(h.tanggal + 'T00:00:00'), cls = !h.user_id ? 'j-kosong' : h.user_id === (j && j.user_id) ? 'j-saya' : 'j-lain';
              return '<div title="' + esc(h.nama || '') + '"><i class="' + cls + '">' + (h.user_id ? esc(ini2(h.nama)) : '·') + '</i><span>' + (prg ? dt.getDate() : ['Ahd', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'][dt.getDay()]) + '</span></div>';
            }).join('') + '</div><small class="redup">Hasil hari dikunci setiap malam pada jam penutupan.</small></div>' : '';
            ctx.el.innerHTML = kepala(esc(A.tgl(d.dari, 'tanpaTahun')) + ' – ' + esc(A.tgl(d.sampai)) + ' · ' + d.jumlahHari + ' hari sudah dikunci') + kartuJuara + hariJuara +
              (d.baris.length ? '<div class="kartu" style="padding:6px 12px"><div class="daftar">' + d.baris.map(function (r, i) {
                return '<div class="item' + (r.user_id === saya ? ' saya-p' : '') + '"><div class="no-p' + (i < 3 ? ' papan-no m' + (i + 1) : '') + '">' + (i + 1) + '</div><div class="isi"><b>' + esc(r.nama) + (r.user_id === saya ? ' <span class="lencana l-teal">Anda</span>' : '') + '</b><small>Juara 1: <b>' + r.juara1 + '×</b> · 3 besar: ' + r.top3 + '× · dinilai ' + r.hari + ' hari</small></div><div class="skor-p"><b>' + r.rata + '</b><small>rata-rata</small></div></div>';
              }).join('') + '</div></div>' : '<div class="kartu">' + UI.kosong('piala', 'Belum ada hasil', 'Hasil harian dikunci otomatis setiap hari pada jam penutupan.') + '</div>');
          });
        }
        return Q('peringkat.harian', par({ tanggal: hs.tgl }), { ttl: hs.tgl === hi0 ? 0 : null }).then(function (d) {
          if (ctx.basi()) return;
          if (d.kosong) { ctx.el.innerHTML = kepala('') + '<div class="kartu">' + UI.kosong('piala', 'Belum ada program aktif', '') + '</div>'; return; }
          var status = d.final ? '<span class="lencana l-hadir">' + ik('gembok') + 'Final · dikunci ' + esc(String(d.dikunciPada).slice(11, 16)) + '</span>' : '<span class="lencana l-emas">' + ik('jam') + 'Sementara · dikunci pukul ' + esc(d.tutup) + '</span>';
          var nav = '<div class="baris"><button class="btn ikon" data-geser="-1" aria-label="Hari sebelumnya">' + ik('kiri') + '</button><input type="date" class="masukan" id="tglP" value="' + esc(d.tanggal) + '" min="' + esc(d.tglMulai || '') + '" max="' + esc(d.hariIni) + '" style="width:auto" aria-label="Tanggal"><button class="btn ikon" data-geser="1" aria-label="Hari berikutnya"' + (d.tanggal >= d.hariIni ? ' disabled' : '') + '>' + ik('kanan') + '</button></div>';
          var b = d.baris, podium = b.slice(0, 3);
          var html = kepala(esc(A.hariTgl(d.tanggal)), admin && d.final ? '<button class="btn garis kecil" id="kunciUlang">' + ik('segar') + 'Hitung & kunci ulang</button>' : '') +
            '<div class="baris antara bungkus">' + nav + status + '</div>' +
            (!d.aktif ? '<div class="catatan emas">' + ik('info') + '<div>Penilaian otomatis sedang dimatikan di Pengaturan. Hasil tetap bisa dilihat, tetapi tidak dikunci otomatis.</div></div>' : '');
          if (!b.length) html += '<div class="kartu">' + UI.kosong('piala', 'Belum ada yang dinilai', 'Pembimbing dinilai bila kelompoknya punya minimal 1 foto masuk pada hari itu.') + '</div>';
          else {
            html += '<div class="podium">' + [1, 0, 2].filter(function (i) { return podium[i]; }).map(function (i) {
              var r = podium[i];
              return '<div class="podium-k p' + (i + 1) + (r.user_id === saya ? ' saya' : '') + '"><div class="medali papan-no m' + (i + 1) + '">' + (i + 1) + '</div><b>' + esc(r.nama) + '</b><small>' + esc(r.kelompok || '') + '</small><div class="skor-besar">' + r.skor + '</div></div>';
            }).join('') + '</div>';
            html += '<div class="kartu" style="padding:6px 12px"><div class="daftar">' + b.map(function (r) {
              var buka = hs.buka[r.user_id];
              return '<div class="peringkat-item' + (r.user_id === saya ? ' saya-p' : '') + '"><button class="item klik" data-buka="' + r.user_id + '" aria-expanded="' + !!buka + '"><div class="no-p' + (r.peringkat <= 3 ? ' papan-no m' + r.peringkat : '') + '">' + r.peringkat + '</div><div class="isi"><b>' + esc(r.nama) + (r.user_id === saya ? ' <span class="lencana l-teal">Anda</span>' : '') + (r.tanda ? ' <span class="lencana l-emas">cek</span>' : '') + '</b><small>' + esc(r.kelompok || '') + '</small><div class="bar-p"><i style="width:' + Math.min(100, r.skor) + '%"></i></div></div><div class="skor-p"><b>' + r.skor + '</b><small>poin</small></div>' + ik(buka ? 'bawah' : 'kanan', 'chevron') + '</button>' + (buka ? rinciPeringkat(r, d.kategori) : '') + '</div>';
            }).join('') + '</div></div>';
          }
          if (d.tidakIkut && d.tidakIkut.length) html += '<div class="kecil redup">Tidak dinilai (tidak ada foto masuk): ' + d.tidakIkut.map(function (x) { return esc(x.nama); }).join(', ') + '</div>';
          html += '<details class="kartu cara-p"><summary><b>Cara penilaian</b></summary><div class="tumpuk" style="margin-top:10px">' + d.kategori.map(function (c) {
            return '<div class="baris antara"><span>' + esc(c.label) + '</span><b>' + c.bobot + ' poin</b></div>';
          }).join('') + '<small class="redup">Dihitung otomatis dari aplikasi: kecepatan verifikasi (≤ 1 jam nilai penuh, turun bertahap sampai 12 jam; dihitung sejak pukul ' + esc(d.mulai) + '), foto yang diputuskan sebelum pukul ' + esc(d.tutup) + ', persentase santri hadir (santri izin tidak dihitung), santri yang diingatkan lewat tombol WhatsApp di aplikasi, dan foto ditolak yang berhasil dikirim ulang lalu diterima. Bila skor sama, yang lebih dulu menuntaskan verifikasi lebih unggul.</small></div></details>';
          ctx.el.innerHTML = html;
          ctx.on('click', '[data-buka]', function (e, t) { var k = t.dataset.buka; hs.buka[k] = !hs.buka[k]; ctx.segar(); });
          ctx.on('click', '[data-geser]', function (e, t) { var n = A.geserTgl(d.tanggal, +t.dataset.geser); if (n > d.hariIni) return; hs.tgl = n; ctx.segar(); });
          var ti = $('#tglP', ctx.el); if (ti) ti.onchange = function () { if (ti.value) { hs.tgl = ti.value; ctx.segar(); } };
          ctx.on('click', '#kunciUlang', function (e, bt) {
            UI.konfirmasi({ judul: 'Hitung ulang ' + A.hariTgl(d.tanggal) + '?', pesan: 'Hasil yang sudah dikunci akan dihitung ulang dari data terbaru (mis. setelah koreksi absensi), lalu dikunci kembali.', ya: 'Hitung ulang' }).then(function (ya) {
              if (!ya) return; UI.sibuk(bt, true, '');
              T('peringkat.kunciUlang', par({ tanggal: d.tanggal })).then(function (r) { UI.toast('Dikunci ulang: ' + r.jumlah + ' pembimbing.'); Router.muatUlang(); }).catch(function (er) { UI.sibuk(bt, false); UI.galat(er); });
            });
          });
        });
      } });
  }
  halPeringkat(PB, 'p/peringkat');
  halPeringkat(AD, 'a/peringkat');
  halVerif(PB, 'p/verifikasi');
  halVerif(AD, 'a/verifikasi');
})(window);
