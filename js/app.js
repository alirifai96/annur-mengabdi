/* AN-NUR MENGABDI — app.js: kerangka per peran, penjaga rute, boot tanpa menunggu, PWA. */
(function (W) {
  'use strict';
  var A = W.AN, esc = A.esc, ik = A.ik, $ = A.$, Sesi = A.Sesi, Router = A.Router, Halaman = A.Halaman;

  var MENU = {
    santri: [['s/beranda', 'rumah', 'Beranda'], ['s/kirim', 'kamera', 'Kirim', 'tengah'], ['s/kehadiran', 'kalender', 'Kehadiran'], ['s/profil', 'orang', 'Profil']],
    pembimbing: [['p/beranda', 'rumah', 'Beranda'], ['p/verifikasi', 'cekBul', 'Verifikasi', 'verif'], ['p/santri', 'orang2', 'Santri'], ['p/absensi', 'kalender', 'Absensi'], ['p/dokumentasi', 'galeri', 'Galeri'], ['p/laporan', 'laporan', 'Laporan']],
    admin: [['a/dashboard', 'grafik', 'Dashboard'], ['a/santri', 'santri', 'Santri'], ['a/kelompok', 'lapis', 'Kelompok & Penugasan'], ['a/akun', 'perisai', 'Pembimbing & Admin'], ['a/lokasi', 'lokasi', 'Lokasi', 'lokasi'],
      ['a/absensi', 'kalender', 'Monitoring Absensi'], ['a/verifikasi', 'cekBul', 'Verifikasi Foto', 'verif'], ['a/peringkat', 'piala', 'Pembimbing Teraktif'], ['a/dokumentasi', 'galeri', 'Bank Dokumentasi'], ['a/laporan', 'laporan', 'Laporan & Ekspor'], ['a/sertifikat', 'piala', 'Sertifikat'], ['a/survei-hasil', 'daftar', 'Hasil Survei'], ['a/program', 'atur', 'Program & Pengaturan'], ['a/log', 'daftar', 'Log Aktivitas']]
  };
  var AWAL = { santri: '#/s/beranda', pembimbing: '#/p/beranda', admin: '#/a/dashboard' };
  var shellAktif = '';

  var App = {
    beranda: function () { var p = Sesi.peran(); return p ? AWAL[p] : '#/'; },
    /* Penjaga rute: publik vs peran */
    jaga: function (id, def) {
      var p = Sesi.peran();
      if (!def) return null;
      if (!def.peran) return p && def.tamu ? AWAL[p] : null;           // halaman tamu: sudah login → beranda
      if (!p) return '#/';
      if (Sesi.me.wajibGanti && id !== 'ganti-pin') return '#/ganti-pin';
      if (def.peran.indexOf(p) < 0) return AWAL[p];
      if (p === 'santri' && Sesi.me.butuhProfil && id !== 's/profil' && id !== 'keluar') return '#/s/profil';   // keluar selalu diizinkan
      return null;
    },
    /* Kelompok terpilih (pembimbing & admin) */
    daftarKelompok: function () { return (Sesi.boot && Sesi.boot.kelompok) || []; },
    kelompok: function () {
      var k = A.HST._kel, daftar = this.daftarKelompok();
      if (k === undefined) { try { k = sessionStorage.getItem('kel_' + Sesi.uid()); } catch (e) { } }
      if (Sesi.peran() === 'admin') return k || '';
      if (!daftar.some(function (x) { return x.id === k; })) k = daftar[0] ? daftar[0].id : '';
      return k || '';
    },
    setKelompok: function (k) { A.HST._kel = k; try { sessionStorage.setItem('kel_' + Sesi.uid(), k); } catch (e) { } Router.muatUlang(); App.isiPilihKel(); },
    namaKelompok: function (id) { var k = this.daftarKelompok().filter(function (x) { return x.id === id; })[0]; return k ? k.nama : 'Semua kelompok'; },
    /* Program terpilih (admin) */
    program: function () {
      var b = Sesi.boot || {}, aktif = b.program ? b.program.id : '', p = A.HST._prog;
      if (p === undefined) { try { p = sessionStorage.getItem('prog_' + Sesi.uid()) || ''; } catch (e) { p = ''; } }
      return p && p !== aktif ? p : '';
    },
    setProgram: function (p) { A.HST._prog = p; A.HST._kel = ''; try { sessionStorage.setItem('prog_' + Sesi.uid(), p); sessionStorage.setItem('kel_' + Sesi.uid(), ''); } catch (e) { } Router.muatUlang(); },
    pp: function (o) { var x = Object.assign({}, o || {}), p = this.program(); if (p) x.program_id = p; return x; },
    pilihKelHtml: function (kelas, semua) {
      var k = this.kelompok(), d = this.daftarKelompok();
      if (!d.length) return '';
      if (d.length === 1 && !semua) return '<span class="' + kelas + '">' + esc(d[0].nama) + '</span>';
      return '<label class="' + kelas + '">' + ik('lapis') + '<select data-pilih-kel aria-label="Pilih kelompok">' + (semua ? '<option value="">Semua kelompok</option>' : '') +
        d.map(function (x) { return '<option value="' + x.id + '"' + (x.id === k ? ' selected' : '') + '>' + esc(x.nama) + '</option>'; }).join('') + '</select>' + ik('bawah') + '</label>';
    },
    isiPilihKel: function () { A.$$('select[data-pilih-kel]').forEach(function (s) { s.value = App.kelompok(); }); },

    /* Kerangka per peran */
    pasangShell: function (id, def) {
      var peran = def.peran ? Sesi.peran() : 'tamu', root = $('#app'), kunci = peran + (def.tanpaShell ? '-polos' : '');
      if (shellAktif !== kunci) {
        shellAktif = kunci;
        if (peran === 'tamu' || def.tanpaShell) root.innerHTML = '<div id="isi" class="polos"></div>';
        else if (peran === 'santri') root.innerHTML = '<div class="aplikasi santri"><main class="utama"><div id="isi"></div></main>' + this.navBawah('santri') + '</div>';
        else {
          root.innerHTML = '<div class="aplikasi lebar peran-' + peran + '">' + this.sisi(peran) + '<div class="utama">' +
            (peran === 'admin' ? '<div class="kepala-admin"><button class="btn ikon" data-laci aria-label="Menu">' + ik('menu') + '</button><h2 data-judul></h2><button class="btn ikon" data-segar aria-label="Segarkan">' + ik('segar') + '</button></div>' : '') +
            '<div class="bilah-admin"><h2 data-judul></h2>' + (peran === 'admin' ? this.pilihProgHtml() : this.pilihKelHtml('pil-prog')) +
            '<button class="btn ikon" data-segar title="Segarkan data" aria-label="Segarkan">' + ik('segar') + '</button><div class="avatar kecil" title="' + esc(Sesi.me.nama) + '">' + esc(A.inisial(Sesi.me.nama)) + '</div></div>' +
            '<div id="isi"></div></div>' + (peran === 'pembimbing' ? this.navBawah('pembimbing') : '') + '</div>';
        }
      }
      A.$$('[data-judul]').forEach(function (h) { h.textContent = def.judul || ''; });
      A.$$('.nav-bawah a, .sisi nav a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#/' + (def.menu || id)); });
      this.isiPilihKel();
      document.title = (def.judul ? def.judul + ' · ' : '') + 'AN-NUR MENGABDI';
      var bd = (Sesi.boot && Sesi.boot.badge) || {}, nilai = { lokasi: bd.lokasiDiajukan || 0, verif: bd.verif || 0 };
      A.$$('[data-badge]').forEach(function (b) { var n = nilai[b.dataset.badge] || 0; b.textContent = n > 99 ? '99+' : n || ''; b.hidden = !n; });
    },
    navBawah: function (peran) {
      return '<nav class="nav-bawah" aria-label="Menu utama">' + MENU[peran].map(function (m) {
        return '<a href="#/' + m[0] + '" class="' + (m[3] === 'tengah' ? 'tengah' : '') + '">' + (m[3] === 'tengah' ? '<span class="bul">' + ik(m[1]) + '</span>' : ik(m[1])) + '<span>' + m[2] + '</span>' + (m[3] && m[3] !== 'tengah' ? '<span class="titik" data-badge="' + m[3] + '" hidden></span>' : '') + '</a>';
      }).join('') + '</nav>';
    },
    sisi: function (peran) {
      return '<aside class="sisi"><div class="merek"><img src="./img/ikon-app.svg" alt=""><div><b>AN-NUR MENGABDI</b><small>' + (peran === 'admin' ? 'Admin Utama' : 'Pembimbing') + '</small></div></div><nav>' +
        MENU[peran].map(function (m) { return '<a href="#/' + m[0] + '">' + ik(m[1]) + '<span>' + m[2] + '</span>' + (m[3] ? '<span class="titik" data-badge="' + m[3] + '" hidden></span>' : '') + '</a>'; }).join('') +
        '</nav><div class="bawah"><a href="#/keluar">' + ik('keluar') + '<span>Keluar</span></a></div></aside>';
    },
    pilihProgHtml: function () {
      var b = Sesi.boot || {}, list = b.programList || [], aktif = b.program ? b.program.id : '', pilih = this.program() || aktif;
      if (!list.length) return '';
      return '<label class="pil-prog"><span class="titik-hijau" ' + (pilih === aktif ? '' : 'style="background:#9CA3AF"') + '></span><select data-pilih-prog aria-label="Pilih program">' +
        list.map(function (p) { return '<option value="' + p.id + '"' + (p.id === pilih ? ' selected' : '') + '>' + esc(p.nama) + (p.status === 'aktif' ? ' (Aktif)' : ' · ' + p.status) + '</option>'; }).join('') + '</select></label>';
    },
    gambarUlangShell: function () { shellAktif = ''; Router.jalan(); }
  };
  W.App = App;

  /* ---------------- Peristiwa global ---------------- */
  document.addEventListener('change', function (e) {
    if (e.target.matches('select[data-pilih-kel]')) App.setKelompok(e.target.value);
    if (e.target.matches('select[data-pilih-prog]')) { App.setProgram(e.target.value === (Sesi.boot.program || {}).id ? '' : e.target.value); App.gambarUlangShell(); }
  });
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-segar]');
    if (t) { A.Data.hapusSemua(); A.Data.pulihkanSesi = function () { }; Router.render(Halaman[Router.saatIni], true); Sesi.muatBoot().then(function () { App.pasangShell(Router.saatIni, Halaman[Router.saatIni]); }).catch(function () { }); A.UI.toast('Data disegarkan', 'info'); }
    if (e.target.closest('[data-laci]')) {
      var l = document.createElement('div'); l.className = 'laci'; l.innerHTML = App.sisi('admin') + '<div class="tutup"></div>';
      document.body.appendChild(l);
      A.$$('.sisi nav a', l).forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#/' + Router.saatIni); });
      l.addEventListener('click', function (ev) { if (ev.target.closest('a') || ev.target.classList.contains('tutup')) l.remove(); });
    }
  });

  /* Prefetch berdasarkan niat: kursor / sentuhan pada tautan menu */
  var niat = {};
  ['mouseover', 'touchstart', 'focusin'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#/"]'); if (!a || !Sesi.peran()) return;
      var id = a.getAttribute('href').slice(2).split('?')[0], d = Halaman[id];
      if (!d || !d.muat || Date.now() - (niat[id] || 0) < 30000) return;
      niat[id] = Date.now(); A.Data.prefetch(d.muat({}), true);
    }, { passive: true });
  });

  /* Halaman keluar */
  Router.daftar('keluar', { peran: ['santri', 'pembimbing', 'admin'], render: function () { Sesi.keluar(); } });

  /* ---------------- Boot ---------------- */
  function prefetchPeran() {
    var p = Sesi.peran(), m = MENU[p] || [];
    A.Data.prefetch(m.slice(0, 5).reduce(function (acc, x) { var d = Halaman[x[0]]; return d && d.muat ? acc.concat(d.muat({})) : acc; }, []));
  }
  App.setelahMasuk = function () { if (Sesi.me && (Sesi.me.wajibGanti || Sesi.me.butuhProfil)) return; prefetchPeran(); };

  function mulai() {
    W.addEventListener('hashchange', function () { Router.jalan(); });
    if (!A.API.siap()) {
      $('#app').innerHTML = '<div class="layar"><div class="hero"><div class="logo"><img src="./img/logo.png" alt=""></div><h1>AN-NUR MENGABDI</h1><p>Konfigurasi belum lengkap</p></div><div class="isi-login"><div class="catatan emas">' + ik('awas') + '<div>Alamat server belum diisi. Buka berkas <b>js/config.js</b>, isi <b>GAS_URL</b> dengan URL Aplikasi Web (berakhiran <code>/exec</code>), lalu unggah ulang.</div></div></div></div>';
      return;
    }
    var punya = Sesi.muatAwal(), bootLama = punya ? Sesi.bootTersimpan() : null;
    if (punya && bootLama) {
      Sesi.terapkanBoot(bootLama); A.Data.pulihkanSesi(); Router.jalan();       // F5: 0 menunggu
      A.API.panggil('auth.boot', {}, { diam: true }).then(function (b) {
        if (A.hashData(b) !== A.hashData(bootLama)) { Sesi.terapkanBoot(b); App.gambarUlangShell(); }
      }).catch(function (er) { if (er.code === 'AUTH_REQUIRED') Sesi.berakhir(er.message); });
      if (!Sesi.me.wajibGanti) prefetchPeran();
    } else if (punya) {
      $('#app').innerHTML = '<div class="layar" style="display:grid;place-items:center"><div class="tengah redup"><img src="./img/ikon-app.svg" alt="" width="72" height="72" style="display:block;margin:0 auto 10px">Memuat…</div></div>';
      Sesi.muatBoot().then(function () { Router.jalan(); App.setelahMasuk(); }).catch(function (e) {
        if (e.code === 'AUTH_REQUIRED' || !Sesi.me) { Sesi.hapus(); Router.ke('#/', true); Router.jalan(); return; }
        if (e.code === 'GANTI_PIN') { Router.jalan(); return; }
        $('#app').innerHTML = '<div class="layar" style="display:grid;place-items:center;padding:24px"><div class="kartu" style="max-width:420px">' + A.UI.kosong('awas', 'Tidak dapat terhubung', e.message, '<button class="btn" onclick="location.reload()">Coba lagi</button>') + '</div></div>';
      });
    } else { Router.jalan(); A.API.hangatkan('awal'); }
  }

  /* PWA: service worker + tombol pasang */
  var tawaranPasang = null;
  W.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); tawaranPasang = e; A.$$('[data-pasang]').forEach(function (b) { b.closest('.pasang').hidden = false; }); });
  App.pasang = function () { if (!tawaranPasang) return false; tawaranPasang.prompt(); tawaranPasang.userChoice.finally(function () { tawaranPasang = null; A.$$('.pasang').forEach(function (x) { x.hidden = true; }); }); return true; };
  App.bisaPasang = function () { return !!tawaranPasang; };
  if ('serviceWorker' in navigator && location.protocol === 'https:') W.addEventListener('load', function () { navigator.serviceWorker.register('./sw.js').catch(function () { }); });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai); else mulai();
})(window);
