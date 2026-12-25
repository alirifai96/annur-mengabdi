/* AN-NUR MENGABDI — hal-umum.js: pilih akses, login santri (3 langkah), login pembimbing/admin, ganti PIN wajib. */
(function (W) {
  'use strict';
  var A = W.AN, esc = A.esc, ik = A.ik, $ = A.$, Q = A.Q, T = A.T, UI = A.UI, Sesi = A.Sesi, Router = A.Router;

  function selesaiMasuk(res, halamanData) {
    var d = res.data, boot = res.sesudah && res.sesudah[0];
    var me = Object.assign({}, d.me, { wajibGanti: !!d.wajibGanti, butuhProfil: !!d.butuhProfil });
    Sesi.simpan(d.token, me);
    if (boot && boot.ok) Sesi.terapkanBoot(boot.data);
    if (d.pinBerubah) UI.toast('PIN Anda direset Admin: kini 4 angka terakhir nomor HP. Anda bisa menggantinya di menu Profil.', 'info');
    var tujuan = me.wajibGanti ? '#/ganti-pin' : me.butuhProfil ? '#/s/profil' : W.App.beranda();
    if (!boot || !boot.ok) return Sesi.muatBoot().catch(function () { }).then(function () { Router.ke(tujuan, true); W.App.setelahMasuk(); });
    Router.ke(tujuan, true); W.App.setelahMasuk();
  }

  /* ---------------- Pilih akses ---------------- */
  Router.daftar('', { tamu: true, judul: 'Masuk', render: function (ctx) {
    var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    var tglPendek = function (t) { var p = String(t || '').split('-'); return p.length === 3 ? (+p[2]) + ' ' + BLN[+p[1] - 1] + ' ' + p[0] : ''; };
    var hariAntara = function (a, b) { return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5); };
    var sapa = function () { var j = new Date().getHours(); return j < 11 ? 'Selamat pagi' : j < 15 ? 'Selamat siang' : j < 18 ? 'Selamat sore' : 'Selamat malam'; };
    var kartuProgram = function (awal) {
      var prog = awal && awal.program;
      if (!prog) return '<div class="awal-prog kosong-prog"><span class="awal-prog-ik">' + ik('kalender') + '</span><div><b>Belum ada program aktif</b><small>Menunggu jadwal dari panitia</small></div></div>';
      var d = new Date(), hari = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
      var total = hariAntara(prog.tgl_mulai, prog.tgl_selesai) + 1, ke = hariAntara(prog.tgl_mulai, hari) + 1, pct, ket;
      if (ke < 1) { pct = 0; ket = 'Dimulai ' + (1 - ke) + ' hari lagi'; }
      else if (ke > total) { pct = 100; ket = 'Program telah selesai'; }
      else { pct = Math.round(ke / total * 100); ket = 'Hari ke-' + ke + ' dari ' + total; }
      var kel = (awal.kelompok || []).length;
      return '<div class="awal-prog"><div class="awal-prog-atas"><span class="awal-prog-ik">' + ik('kalender') + '</span><div style="flex:1;min-width:0"><small>Program aktif</small><b>' + esc(prog.nama) + '</b></div>' + (kel ? '<span class="awal-kel">' + kel + ' kelompok</span>' : '') + '</div>' +
        '<div class="awal-bar" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="Kemajuan program"><i style="width:' + pct + '%"></i></div>' +
        '<div class="awal-prog-bawah"><span>' + esc(ket) + '</span><span>' + esc(tglPendek(prog.tgl_mulai)) + ' – ' + esc(tglPendek(prog.tgl_selesai)) + '</span></div></div>';
    };
    var tulis = function (awal) {
      var lb = (awal && awal.lembaga) || {};
      ctx.el.innerHTML = '<div class="awal">' +
        '<section class="awal-kiri"><div class="awal-pola" aria-hidden="true"></div>' +
          '<div class="awal-logo"><img src="./img/logo-lengkap.jpg" alt="Santri An-Nur Mengabdi — Berkhidmat untuk Pesantren, Umat dan Negeri" width="1024" height="683"></div>' +
          '<p class="awal-ayat"><span class="awal-arab" lang="ar" dir="rtl">خَيْرُ النَّاسِ أَنْفَعُهُمْ لِلنَّاسِ</span>“Sebaik-baik manusia adalah yang paling bermanfaat bagi manusia.”<small>HR. Ahmad &amp; Thabrani</small></p>' +
          '<div class="awal-prog-wadah lebar-saja">' + kartuProgram(awal) + '</div>' +
        '</section>' +
        '<section class="awal-kanan"><div class="awal-isi">' +
          '<div class="awal-salam"><span class="awal-eyebrow">' + sapa() + '</span><h1>Assalamu\'alaikum</h1><p>Silakan pilih cara masuk sesuai peran Anda.</p></div>' +
          '<div class="awal-peran">' +
            '<button class="peran-kartu santri" data-ke="#/santri-masuk"><span class="peran-ik">' + ik('santri') + '</span><span class="peran-teks"><b>Santri</b><small>Kirim foto dokumentasi & lihat kehadiran</small></span><span class="peran-panah">' + ik('kanan') + '</span></button>' +
            '<button class="peran-kartu staf" data-ke="#/staf-masuk"><span class="peran-ik">' + ik('perisai') + '</span><span class="peran-teks"><b>Pembimbing / Admin</b><small>Verifikasi, pantau & kelola kegiatan</small></span><span class="peran-panah">' + ik('kanan') + '</span></button>' +
          '</div>' +
          '<div class="awal-prog-wadah hp-saja">' + kartuProgram(awal) + '</div>' +
          '<div class="pasang" ' + (W.App.bisaPasang() ? '' : 'hidden') + '>' + ik('pasang') + '<div class="isi"><b>Pasang aplikasi</b>Buka lebih cepat dari layar utama HP</div><button class="btn garis kecil" data-pasang>Pasang</button></div>' +
          '<footer class="awal-kaki"><b>' + esc(lb.nama || 'Pondok Pesantren An-Nur') + '</b>' + (lb.alamat ? ' · ' + esc(lb.alamat) : '') + '<br><small>AN-NUR MENGABDI · versi 1.10 · ' + new Date().getFullYear() + '</small></footer>' +
        '</div></section></div>';
    };
    tulis(null);
    ctx.on('click', '[data-ke]', function (e, b) { Router.ke(b.dataset.ke); });
    ctx.on('click', '[data-pasang]', function () { W.App.pasang(); });
    return Q('pub.awal', {}).then(tulis).catch(function () { tulis(null); });
  } });

  /* ---------------- Login santri ---------------- */
  Router.daftar('santri-masuk', { tamu: true, judul: 'Masuk Santri', render: function (ctx) {
    var st = { langkah: 1, kel: null, santri: null, pin: '', daftar: [], cari: '' }, awal = null;
    function langkahHtml() { return '<div class="langkah">' + [1, 2, 3].map(function (i) { return '<i class="' + (i === st.langkah ? 'on' : i < st.langkah ? 'sdh' : '') + '"></i>'; }).join('') + '</div>'; }
    function gambar() {
      var isi = '';
      if (st.langkah === 1) {
        isi = '<div><h2>Pilih Kelompok</h2><p class="redup" style="margin:4px 0 0">Pilih kelompok pengabdian Anda.</p></div><div class="kartu" style="padding:6px 10px"><div class="daftar">' +
          ((awal && awal.kelompok) || []).map(function (k) { return '<div class="item klik" data-kel="' + k.id + '"><div class="isi"><b>' + esc(k.nama) + '</b></div><span class="lencana ' + (k.jenis === 'Puteri' ? 'l-garis-emas' : 'l-garis-teal') + '">' + esc(k.jenis) + '</span>' + ik('kanan', 'chevron') + '</div>'; }).join('') +
          (awal && !(awal.kelompok || []).length ? UI.kosong('lapis', 'Belum ada kelompok', 'Program pengabdian belum aktif.') : '') + '</div></div>';
      } else if (st.langkah === 2) {
        var q = st.cari.toLowerCase(), list = st.daftar.filter(function (s) { return !q || s.nama.toLowerCase().indexOf(q) >= 0; });
        isi = '<div><h2>Pilih Nama</h2><p class="redup" style="margin:4px 0 0">' + esc(st.kel.nama) + '</p></div><div class="cari">' + ik('cari') + '<input class="masukan" id="cariNama" placeholder="Cari nama…" value="' + esc(st.cari) + '" autocomplete="off"></div>' +
          '<div class="kartu" style="padding:6px 10px"><div class="daftar" id="daftarNama">' + (st.memuat ? '<div class="tumpuk" style="padding:8px">' + [1, 2, 3, 4].map(function () { return '<div class="rangka" style="height:36px"></div>'; }).join('') + '</div>' :
          list.length ? list.map(function (s) { return '<div class="item klik" data-santri="' + s.id + '"><div class="avatar kecil">' + esc(A.inisial(s.nama)) + '</div><div class="isi"><b>' + esc(s.nama) + '</b></div>' + ik('kanan', 'chevron') + '</div>'; }).join('') : UI.kosong('cari', 'Nama tidak ditemukan', 'Hubungi pembimbing bila nama Anda belum terdaftar.')) + '</div></div>';
      } else {
        var s = st.santri;
        isi = '<div class="kartu-terpilih"><div class="avatar">' + esc(A.inisial(s.nama)) + '</div><div class="isi"><b>' + esc(s.nama) + '</b><small class="redup">' + esc(st.kel.nama) + '</small></div><button class="btn hantu kecil" data-langkah="2">Ganti</button></div>';
        if (!s.hp) {
          isi += '<div class="kartu tumpuk tengah"><div class="bul teal" style="width:64px;height:64px;border-radius:50%;display:grid;place-items:center;margin:0 auto">' + ik('hp') + '</div><h3>Nomor HP belum terdaftar</h3><p class="redup" style="margin:0">Lengkapi nomor HP/WhatsApp di profil. Setelah itu, PIN Anda adalah 4 angka terakhir nomor tersebut.</p><button class="btn besar penuh" id="btnProfil">' + ik('orang') + 'Lengkapi Profil</button></div>';
        } else {
          isi += '<div class="catatan">' + ik('info') + '<div>PIN Anda adalah <b>4 angka terakhir</b> nomor HP/WhatsApp yang telah didaftarkan.</div></div>' +
            '<div class="pin-kotak" id="pinKotak">' + [0, 1, 2, 3].map(function (i) { return '<i class="' + (i < st.pin.length ? 'isi' : i === st.pin.length ? 'on' : '') + '">' + (i < st.pin.length ? '•' : '') + '</i>'; }).join('') + '</div>' +
            '<div id="pesanPin" class="tengah kecil" style="color:#DC2626;min-height:18px">' + esc(st.galat || '') + '</div>' +
            '<div class="papan">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<button data-angka="' + n + '">' + n + '</button>'; }).join('') + '<button class="fn" data-hapus-semua>Hapus</button><button data-angka="0">0</button><button class="fn" data-hapus aria-label="Hapus satu">⌫</button></div>' +
            '<button class="btn besar penuh" id="btnMasuk"' + (st.pin.length < 4 ? ' disabled' : '') + '>Masuk</button>';
        }
      }
      ctx.el.innerHTML = '<div class="layar"><div class="bilah-atas"><button class="btn ikon" data-kembali aria-label="Kembali">' + ik('kiri') + '</button><h2>Masuk Santri</h2>' + langkahHtml() + '</div><div class="isi-login">' + isi + '</div></div>';
      var c = $('#cariNama', ctx.el); if (c) { c.oninput = A.debounce(function () { st.cari = c.value; var pos = c.selectionStart; gambar(); var c2 = $('#cariNama'); c2.focus(); c2.setSelectionRange(pos, pos); }, 150); }
    }
    function masuk(tanpaPin) {
      var b = $('#btnMasuk', ctx.el) || $('#btnProfil', ctx.el); UI.sibuk(b, true, 'Memeriksa…'); A.Data.hapusSemua();
      T('auth.santri', { santri_id: st.santri.id, pin: tanpaPin ? '' : st.pin }, { lengkap: true, sesudah: [['auth.boot', {}], ['santri.home', {}]] })
        .then(function (res) { selesaiMasuk(res, true); })
        .catch(function (e) {
          UI.sibuk(b, false);
          st.pin = ''; st.galat = e.code === 'LOCKED' ? '' : e.message;
          gambar(); var k = $('#pinKotak', ctx.el); if (k) { k.classList.add('goyang'); setTimeout(function () { k.classList.remove('goyang'); }, 400); }
          if (e.code === 'LOCKED' || e.code !== 'PIN_SALAH') UI.toast(e.message, 'galat');
        });
    }
    ctx.on('click', '[data-kembali]', function () { if (st.langkah > 1) { st.langkah--; st.pin = ''; st.galat = ''; gambar(); } else Router.ke('#/'); });
    ctx.on('click', '[data-kel]', function (e, t) {
      st.kel = awal.kelompok.filter(function (k) { return k.id === t.dataset.kel; })[0]; st.langkah = 2; st.cari = ''; st.memuat = true; gambar();
      Q('pub.santri', { kelompok_id: st.kel.id }).then(function (d) { st.daftar = d; st.memuat = false; if (st.langkah === 2) gambar(); }).catch(function (er) { st.memuat = false; st.daftar = []; gambar(); UI.galat(er); });
    });
    ctx.on('click', '[data-santri]', function (e, t) { st.santri = st.daftar.filter(function (s) { return s.id === t.dataset.santri; })[0]; st.langkah = 3; st.pin = ''; st.galat = ''; gambar(); });
    ctx.on('click', '[data-langkah]', function (e, t) { st.langkah = +t.dataset.langkah; st.pin = ''; gambar(); });
    ctx.on('click', '[data-angka]', function (e, t) { if (st.pin.length >= 4) return; st.pin += t.dataset.angka; st.galat = ''; gambar(); if (st.pin.length === 4) masuk(false); });
    ctx.on('click', '[data-hapus]', function () { st.pin = st.pin.slice(0, -1); gambar(); });
    ctx.on('click', '[data-hapus-semua]', function () { st.pin = ''; gambar(); });
    ctx.on('click', '#btnMasuk', function () { masuk(false); });
    ctx.on('click', '#btnProfil', function () { masuk(true); });
    var ketik = function (e) {
      if (!ctx.el.isConnected) return document.removeEventListener('keydown', ketik);
      if (st.langkah !== 3 || !st.santri || !st.santri.hp || e.target.tagName === 'INPUT') return;
      if (/^\d$/.test(e.key) && st.pin.length < 4) { st.pin += e.key; gambar(); if (st.pin.length === 4) masuk(false); }
      else if (e.key === 'Backspace') { st.pin = st.pin.slice(0, -1); gambar(); }
    };
    document.addEventListener('keydown', ketik);
    return Q('pub.awal', {}).then(function (a) { awal = a; if (ctx.q.kel) { st.kel = (a.kelompok || []).filter(function (k) { return k.id === ctx.q.kel; })[0]; } gambar(); });
  } });

  /* ---------------- Login pembimbing / admin ---------------- */
  Router.daftar('staf-masuk', { tamu: true, judul: 'Masuk Pembimbing / Admin', render: function (ctx) {
    return Q('pub.staf', {}).then(function (daftar) {
      var opsi = function (p, label) { var l = daftar.filter(function (u) { return u.peran === p; }); return l.length ? '<optgroup label="' + label + '">' + l.map(function (u) { return '<option value="' + u.id + '">' + esc(u.nama) + '</option>'; }).join('') + '</optgroup>' : ''; };
      ctx.el.innerHTML = '<div class="layar"><div class="bilah-atas"><button class="btn ikon" data-kembali aria-label="Kembali">' + ik('kiri') + '</button><h2>Pembimbing / Admin</h2></div>' +
        '<div class="isi-login" style="padding-top:28px"><div class="kartu tumpuk lega"><div class="tengah"><div class="logo" style="margin-bottom:10px;box-shadow:var(--bayang)"><img src="./img/logo.png" alt=""></div><h2>Masuk Pembimbing / Admin</h2></div>' +
        '<form id="fMasuk" class="tumpuk lega" autocomplete="off"><div class="isian"><label for="akun">Nama akun</label><select class="masukan" id="akun" required><option value="">— Pilih nama Anda —</option>' + opsi('pembimbing', 'Pembimbing') + opsi('admin', 'Admin') + '</select></div>' +
        '<div class="isian"><label for="pin">PIN</label><div style="position:relative"><input class="masukan" id="pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" placeholder="••••••" required autocomplete="current-password" style="letter-spacing:.3em;font-size:18px"><button type="button" class="btn ikon" id="lihat" style="position:absolute;right:2px;top:1px" aria-label="Tampilkan PIN">' + ik('mata') + '</button></div>' +
        '<small class="redup">Login pertama: PIN awal = 4 angka terakhir nomor HP Anda (pembimbing).</small></div>' +
        '<button class="btn besar penuh" type="submit">Masuk</button></form><p class="tengah redup kecil" style="margin:0">Lupa PIN? Hubungi Admin Utama.</p></div></div></div>';
      var f = $('#fMasuk', ctx.el), pin = $('#pin', ctx.el);
      try { var last = localStorage.getItem('an_akun_terakhir'); if (last) $('#akun', ctx.el).value = last; } catch (e) { }
      $('#lihat', ctx.el).onclick = function () { pin.type = pin.type === 'password' ? 'text' : 'password'; };
      ctx.on('click', '[data-kembali]', function () { Router.ke('#/'); });
      f.onsubmit = function (e) {
        e.preventDefault();
        var id = $('#akun', ctx.el).value, u = daftar.filter(function (x) { return x.id === id; })[0], b = $('button[type=submit]', f);
        if (!id) return UI.toast('Pilih nama akun.', 'peringatan');
        var sesudah = [['auth.boot', {}]];
        if (u && u.peran === 'admin') sesudah.push(['adm.dash', {}]);           // login → dashboard dalam 1 panggilan
        UI.sibuk(b, true, 'Memeriksa…'); A.Data.hapusSemua();
        T('auth.staf', { user_id: id, pin: pin.value }, { lengkap: true, sesudah: sesudah }).then(function (res) {
          try { localStorage.setItem('an_akun_terakhir', id); } catch (e2) { }
          selesaiMasuk(res);
        }).catch(function (er) { UI.sibuk(b, false); pin.value = ''; pin.focus(); UI.galat(er); });
      };
    });
  } });

  /* ---------------- Ganti PIN wajib ---------------- */
  Router.daftar('ganti-pin', { peran: ['pembimbing', 'admin'], tanpaShell: true, judul: 'Ganti PIN', render: function (ctx) {
    ctx.el.innerHTML = '<div class="layar"><div class="isi-login" style="padding-top:40px"><div class="kartu tumpuk lega"><div class="tengah"><div class="bul emas" style="width:64px;height:64px;border-radius:50%;display:grid;place-items:center;margin:0 auto 10px">' + ik('gembok') + '</div>' +
      '<h2>Ganti PIN Anda</h2><p class="redup" style="margin:6px 0 0">Demi keamanan, Anda wajib mengganti PIN awal sebelum melanjutkan.</p></div>' +
      '<form id="fPin" class="tumpuk lega" autocomplete="off"><div class="isian"><label for="p1">PIN baru (6 angka)</label><input class="masukan" id="p1" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password" style="letter-spacing:.3em;font-size:18px"></div>' +
      '<div class="isian"><label for="p2">Ulangi PIN baru</label><input class="masukan" id="p2" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password" style="letter-spacing:.3em;font-size:18px"></div>' +
      '<div class="tumpuk" id="aturan" style="gap:6px;font-size:13px"></div><button class="btn besar penuh" type="submit" disabled>Simpan PIN Baru</button></form>' +
      '<button class="btn hantu kecil" id="batalKeluar">Keluar</button></div></div></div>';
    var p1 = $('#p1', ctx.el), p2 = $('#p2', ctx.el), btn = $('button[type=submit]', ctx.el);
    function cek() {
      var v = p1.value, a = [['6 angka', /^\d{6}$/.test(v)], ['Bukan angka sama semua / deret berurutan', /^\d{6}$/.test(v) && !/^(\d)\1{5}$/.test(v) && '0123456789'.indexOf(v) < 0 && '9876543210'.indexOf(v) < 0], ['Kedua PIN sama', v && v === p2.value]];
      $('#aturan', ctx.el).innerHTML = a.map(function (x) { return '<div class="baris" style="color:' + (x[1] ? '#16A34A' : 'var(--teks-2)') + '">' + ik(x[1] ? 'cekBul' : 'info') + x[0] + '</div>'; }).join('');
      btn.disabled = !a.every(function (x) { return x[1]; });
    }
    p1.oninput = p2.oninput = function () { this.value = this.value.replace(/\D/g, ''); cek(); }; cek();
    $('#batalKeluar', ctx.el).onclick = function () { Sesi.keluar(); };
    $('#fPin', ctx.el).onsubmit = function (e) {
      e.preventDefault(); UI.sibuk(btn, true, 'Menyimpan…');
      T('auth.gantiPin', { baru: p1.value }).then(function () { return Sesi.muatBoot(); }).then(function () {
        Sesi.me.wajibGanti = false; Sesi.simpan(A.API.token, Sesi.me);
        UI.toast('PIN berhasil diganti. Selamat datang!'); W.App.gambarUlangShell(); Router.ke(W.App.beranda(), true); W.App.setelahMasuk();
      }).catch(function (er) { UI.sibuk(btn, false); UI.galat(er); });
    };
  } });
})(window);
