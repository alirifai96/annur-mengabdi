/* AN-NUR MENGABDI — hal-santri.js: beranda, kirim dokumentasi, kehadiran, profil & lokasi. */
(function (W) {
  'use strict';
  var A = W.AN, esc = A.esc, ik = A.ik, $ = A.$, Q = A.Q, T = A.T, UI = A.UI, Sesi = A.Sesi, Router = A.Router;
  var SANTRI = ['santri'];

  /* ---------- Penampil foto (dipakai semua peran) ---------- */
  A.lihatFoto = function (info, opsi) {
    opsi = opsi || {};
    var m = UI.modal({ gelap: true, html: '<div class="penampil"><div class="atas"><div><b>' + esc(info.judul || 'Dokumentasi') + '</b><div class="kecil" style="opacity:.75">' + esc(info.sub || '') + '</div></div><button class="btn ikon tutup-foto" data-tutup aria-label="Tutup foto">' + ik('silang') + '</button></div>' +
      '<div class="gbr"><div class="tengah" style="opacity:.8"><span class="putar" style="display:inline-block;width:28px;height:28px;border:3px solid #fff;border-right-color:transparent;border-radius:50%;animation:putar .7s linear infinite"></span><div class="kecil" style="margin-top:8px">Memuat foto asli…</div></div></div>' +
      '<div class="bawah">' + (info.ket ? '<div class="ket-foto kecil">' + esc(info.ket) + '</div>' : '') + '<div class="aksi-foto">' + (opsi.aksi || '') + '<button class="btn putih kecil" data-unduh disabled>' + ik('unduh') + 'Unduh asli</button><button class="btn garis kecil tutup-bawah" data-tutup>' + ik('silang') + 'Tutup</button></div></div></div>' });
    var data = null;
    A.API.panggil('dok.foto', { id: info.id }, { diam: true }).then(function (r) {
      data = r; if (!m.el.isConnected) return;
      $('.gbr', m.el).innerHTML = '<img src="' + r.data + '" alt="Foto dokumentasi">'; $('[data-unduh]', m.el).disabled = false;
    }).catch(function (e) { $('.gbr', m.el).innerHTML = '<div class="tengah">' + esc(e.message) + '</div>'; });
    $('[data-unduh]', m.el).onclick = function () { if (data) A.unduhData(data.data, data.nama); };
    /* HP: ketuk area gelap di luar foto atau usap ke bawah untuk menutup */
    var gbr = $('.gbr', m.el), y0 = null, x0 = 0;
    gbr.addEventListener('click', function (e) { if (e.target === gbr || e.target.classList.contains('tengah')) m.tutup(); });
    gbr.addEventListener('touchstart', function (e) { y0 = e.touches.length === 1 ? e.touches[0].clientY : null; x0 = e.touches[0].clientX; }, { passive: true });
    gbr.addEventListener('touchmove', function (e) { if (y0 == null || e.touches.length > 1 || (W.visualViewport && W.visualViewport.scale > 1.05)) { y0 = null; gbr.style.transform = ''; return; } var dy = e.touches[0].clientY - y0; if (dy > 0) { gbr.style.transform = 'translateY(' + dy + 'px)'; gbr.style.opacity = String(Math.max(.35, 1 - dy / 400)); } }, { passive: true });
    gbr.addEventListener('touchend', function (e) { var dy = y0 == null ? 0 : e.changedTouches[0].clientY - y0, dx = Math.abs(e.changedTouches[0].clientX - x0); y0 = null; if (dy > 110 && dx < 80) return m.tutup(); gbr.style.transform = ''; gbr.style.opacity = ''; });
    if (opsi.siap) opsi.siap(m);
    return m;
  };

  function kepala(judul, sub, kanan) {
    var me = Sesi.me || {};
    return '<div class="kepala kepala-hal"><div class="baris antara"><div class="baris"><div class="avatar">' + esc(A.inisial(me.nama)) + '</div><div><small>' + esc(sub || 'Assalamu\'alaikum,') + '</small><h3 style="color:#fff">' + esc(judul || me.nama) + '</h3></div></div>' +
      (kanan || '<a class="btn ikon" href="#/keluar" aria-label="Keluar">' + ik('keluar') + '</a>') + '</div></div>';
  }
  A.kepalaSantri = kepala;

  /* ---------- Beranda ---------- */
  /* ---------- Apresiasi & hari beruntun ---------- */
  A.gelembungApresiasi = function (dk) {
    var nm = dk.verif_oleh || 'Pembimbing';
    var ini = nm.split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join('');
    return '<div class="apresiasi"><div class="apr-av">' + esc(ini) + '</div><div><small>' + esc(nm) + ' · pembimbing</small><p>“' + esc(dk.apresiasi) + '”</p></div></div>';
  };
  var HR = ['Ahd', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  A.kartuBeruntun = function (b) {
    if (!b) return '';
    var api = '<svg class="api" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 3.4 4.8 5.6 4.8 10.2A4.8 4.8 0 0 1 12 17a4.8 4.8 0 0 1-4.8-4.8c0-2 1-3.4 2-4.4.2 1.4.9 2.4 1.9 2.8C11 8 11 5 12 2z" fill="#F59E0B"/><path d="M12 22a7 7 0 0 1-7-7c0-2.6 1.3-4.6 2.6-6 .1 3.1 2 5.3 4.4 5.3s4.3-2 4.4-5.3c1.3 1.4 2.6 3.4 2.6 6a7 7 0 0 1-7 7z" fill="#EA580C"/></svg>';
    var judul = b.hari ? b.hari + ' hari berturut-turut' : 'Mulai hari beruntunmu';
    var sub = b.hari ? 'Jaga terus sampai ' + b.berikut + ' hari, insyaAllah' : 'Kirim dokumentasi setiap hari agar apinya menyala';
    var dari = b.berikut <= 7 ? 0 : b.berikut <= 14 ? 7 : b.berikut <= 30 ? 14 : b.berikut - 30;
    var pc = Math.max(0, Math.min(100, Math.round((b.hari - dari) / (b.berikut - dari) * 100)));
    var bulat = (b.pekan || []).map(function (x, i, arr) {
      var dt = new Date(x.tanggal + 'T00:00:00'), on = x.status === 'Hadir', kini = i === arr.length - 1;
      var cls = on ? 'nyala' : x.status === 'Izin' ? 'izin' : x.status === 'Menunggu' ? 'tunggu' : '';
      return '<div class="br-hari"><i class="' + cls + (kini ? ' kini' : '') + '"></i><span>' + HR[dt.getDay()] + '</span></div>';
    }).join('');
    return '<div class="kartu beruntun">' +
      '<div class="baris" style="gap:12px">' + api + '<div><b class="br-judul">' + judul + '</b><div class="br-sub">' + sub + '</div></div></div>' +
      (bulat ? '<div class="br-pekan">' + bulat + '</div>' : '') +
      '<div class="tumpuk" style="gap:6px"><div class="baris antara br-sub"><span>Lencana berikutnya: ' + b.berikut + ' hari</span><b>' + b.hari + ' / ' + b.berikut + '</b></div><div class="br-bar"><i style="width:' + pc + '%"></i></div></div>' +
      '<div class="baris" style="gap:8px;flex-wrap:wrap">' + (b.tonggak || []).map(function (t) { return '<span class="br-lencana' + (t.dapat ? ' dapat' : '') + '">' + t.hari + ' hari' + (t.dapat ? ' ✓' : '') + '</span>'; }).join('') + '</div></div>';
  };

  Router.daftar('s/beranda', { peran: SANTRI, judul: 'Beranda', kerangka: 'kartu',
    muat: function () { return [['santri.home', {}]]; },
    render: function (ctx) {
      return Q('santri.home', {}).then(function (d) {
        if (ctx.basi()) return;
        var st = d.statistik, hi = d.hariIni, hadir = hi.status === 'Hadir', kirim = d.kirim || {};
        Sesi.me.butuhProfil = !d.me.punyaHp;
        var menunggu = hi.status === 'Menunggu', ditolakHi = hi.status === 'Ditolak', lihatBtn = '<button class="btn garis" data-lihat="' + (hi.dok ? hi.dok.id : '') + '">' + ik('mata') + 'Lihat foto</button>';
        var kartuStatus;
        if (hadir) kartuStatus = '<div class="kartu kartu-status hadir"><div class="baris antara"><small class="redup">Status hari ini · ' + esc(A.hariTgl(hi.tanggal)) + '</small>' + A.lencanaStatus(hi.status) + '</div>' +
          '<div class="baris"><div class="bul hijau" style="width:48px;height:48px;border-radius:50%;display:grid;place-items:center;flex:none">' + ik('cek') + '</div><div><b>Alhamdulillah, foto diterima</b><div class="kecil redup">Dikirim ' + esc(hi.dok ? hi.dok.waktu : '') + ' WIB · kehadiran tercatat</div></div></div>' +
          (hi.dok && hi.dok.apresiasi ? A.gelembungApresiasi(hi.dok) : '') +
          '<div class="grid2">' + lihatBtn + (kirim.boleh ? '<a class="btn hantu" href="#/s/kirim">' + ik('kamera') + 'Ganti foto</a>' : '') + '</div></div>';
        else if (menunggu) kartuStatus = '<div class="kartu kartu-status menunggu"><div class="baris antara"><small class="redup">Status hari ini · ' + esc(A.hariTgl(hi.tanggal)) + '</small>' + A.lencanaStatus(hi.status) + '</div>' +
          '<div class="baris"><div class="bul emas" style="width:48px;height:48px;border-radius:50%;display:grid;place-items:center;flex:none;background:#fff">' + ik('jam') + '</div><div><b>Foto terkirim, menunggu verifikasi</b><div class="kecil redup">Dikirim ' + esc(hi.dok ? hi.dok.waktu : '') + ' WIB. Kehadiran tercatat setelah pembimbing menerima foto Anda.</div></div></div>' +
          '<div class="grid2">' + lihatBtn + (kirim.boleh ? '<a class="btn hantu" href="#/s/kirim">' + ik('kamera') + 'Ganti foto</a>' : '') + '</div></div>';
        else if (hi.status === 'Selesai' && d.selesai) kartuStatus = '<div class="kartu kartu-status selesai"><div class="baris" style="align-items:flex-start"><div class="bul selesai" style="width:48px;height:48px;border-radius:50%;display:grid;place-items:center;flex:none">' + ik('cek') + '</div><div><b>Pengabdian Anda telah selesai</b><div class="kecil redup">Hari terakhir: ' + esc(A.hariTgl(d.selesai.tanggal)) + (d.selesai.alasan ? ' · ' + esc(d.selesai.alasan) : '') + '</div></div></div>' +
          '<div class="catatan selesai">' + ik('info') + '<div>Tidak perlu kirim foto lagi. Hari setelahnya <b>tidak mengurangi persentase kehadiran</b>, dan sertifikat tetap diberikan sesuai masa pengabdian Anda. Jazakumullah khairan.</div></div></div>';
        else if (hi.status === 'Libur') kartuStatus = '<div class="kartu kartu-status libur"><div class="baris antara"><small class="redup">Status hari ini · ' + esc(A.hariTgl(hi.tanggal)) + '</small>' + A.lencanaStatus(hi.status) + '</div>' +
          '<div class="baris" style="align-items:flex-start"><div class="bul libur" style="width:48px;height:48px;border-radius:50%;display:grid;place-items:center;flex:none">' + ik('kalender') + '</div><div><b>TPA libur hari ini</b><div class="kecil redup">' + esc((hi.libur && hi.libur.alasan) || 'Ditandai libur oleh pembimbing') + '</div></div></div>' +
          '<div class="catatan libur">' + ik('info') + '<div>Tidak wajib kirim foto dan <b>tidak mengurangi persentase kehadiran</b>. Kalau tetap ada kegiatan mengajar, boleh kirim foto: dihitung <b>Hadir</b>.</div></div>' +
          (hi.dok && hi.dok.verif === 'Ditolak' ? '<div class="catatan merah">' + ik('awas') + '<div>Foto yang dikirim ditolak: ' + esc(hi.dok.alasan_tolak || '-') + '. Tidak apa-apa, hari ini tetap tercatat libur.</div></div>' : '') +
          (kirim.boleh ? '<a class="btn garis penuh" href="#/s/kirim">' + ik('kamera') + 'Kirim foto (opsional)</a>' : '') + '</div>';
        else if (ditolakHi) kartuStatus = '<div class="kartu kartu-status ditolak"><div class="baris antara"><small class="redup">Status hari ini · ' + esc(A.hariTgl(hi.tanggal)) + '</small>' + A.lencanaStatus(hi.status) + '</div>' +
          '<div class="baris" style="align-items:flex-start"><div class="bul merah" style="width:48px;height:48px;border-radius:50%;display:grid;place-items:center;flex:none;background:#fff">' + ik('silang') + '</div><div><b>Foto ditolak pembimbing</b><div class="kecil" style="color:#BE123C">Alasan: ' + esc((hi.dok && hi.dok.alasan_tolak) || '-') + '</div><div class="kecil redup">Silakan kirim foto baru agar kehadiran tercatat.</div></div></div>' +
          '<a class="btn besar penuh bahaya" href="#/s/kirim">' + ik('kamera') + 'Kirim Ulang Foto</a></div>';
        else kartuStatus = '<div class="kartu kartu-status"><div class="baris antara"><small class="redup">Status hari ini · ' + esc(A.hariTgl(hi.tanggal)) + '</small>' + A.lencanaStatus(hi.status) + '</div>' +
          '<div class="baris redup kecil">' + ik('jam') + (kirim.boleh ? 'Batas kirim ' + esc(kirim.batas) + ' WIB' : esc(kirim.alasan || '')) + '</div>' +
          '<a class="btn besar penuh' + (kirim.boleh ? '' : ' garis') + '" href="#/s/kirim"' + (kirim.boleh ? '' : ' aria-disabled="true"') + '>' + ik('kamera') + 'Kirim Dokumentasi</a></div>';
        var lain = (d.ditolak || []).filter(function (x) { return x.tanggal !== hi.tanggal; });
        var bannerTolak = lain.length ? '<div class="kartu tumpuk" style="border:1.5px dashed #FDA4AF"><div class="baris">' + ik('awas') + '<b style="color:#BE123C">' + lain.length + ' foto ditolak, perlu dikirim ulang</b></div><div class="daftar">' +
          lain.map(function (x) { return '<a class="item klik" href="#/s/kirim?tanggal=' + x.tanggal + '" style="color:inherit"><div class="isi"><b>' + esc(A.hariTgl(x.tanggal)) + '</b><small style="color:#BE123C">' + esc(x.alasan_tolak) + '</small></div><span class="btn kecil bahaya">Kirim ulang</span></a>'; }).join('') + '</div></div>' : '';
        var peringatan = !d.lokasi ? '<a class="catatan emas" href="#/s/profil">' + ik('awas') + '<div style="flex:1"><b>Profil belum lengkap</b> — isi lokasi pengabdian Anda.</div>' + ik('kanan') + '</a>' : '';
        var pb = d.pembimbing.length ? d.pembimbing.join(', ') : 'Belum ditetapkan';
        ctx.el.innerHTML = kepala(d.me.nama, 'Assalamu\'alaikum,', '<div class="baris"><span class="pil-kel">' + esc(d.kelompok ? d.kelompok.nama : '') + '</span><a class="btn ikon" href="#/keluar" aria-label="Keluar">' + ik('keluar') + '</a></div>') +
          '<div class="tumpuk naik">' + kartuStatus + (A.kartuSurvei ? A.kartuSurvei(d.survei, 's/survei') : '') + bannerTolak + peringatan +
          (hi.status === 'Selesai' ? '' : A.kartuBeruntun(d.beruntun)) +
          '<div class="grid2"><div class="stat"><span>Kehadiran</span><b class="angka" style="color:var(--p)">' + (st.persen != null ? st.persen : d.hariBerjalan ? Math.round(st.hadir / d.hariBerjalan * 100) : 0) + '%</b><span>' + st.hadir + ' dari ' + (d.hariBerjalan || 0) + ' hari' + (st.menunggu ? ' · ' + st.menunggu + ' menunggu' : '') + '</span></div>' +
          '<div class="stat"><span>Apresiasi</span><b class="angka" style="color:#B45309">' + (d.apresiasi || 0) + '</b><span>pesan dari pembimbing</span></div></div>' +
          '<div class="kartu"><div class="daftar"><div class="item">' + ik('orang2') + '<div class="isi"><small>Pembimbing</small><b>' + esc(pb) + '</b></div></div>' +
          '<a class="item klik" href="#/s/profil" style="color:inherit">' + ik('lokasi') + '<div class="isi"><small>Lokasi pengabdian</small><b>' + esc(d.lokasi ? d.lokasi.nama_tpa + ', ' + d.lokasi.desa : 'Belum diisi') + '</b></div>' + ik('kanan', 'chevron') + '</a></div></div>' +
          '<div class="kartu"><div class="kartu-h"><h3>Dokumentasi terakhir</h3><a href="#/s/kehadiran" class="kecil tebal">Lihat semua</a></div>' +
          (d.terakhir.length ? '<div class="gulir-x">' + d.terakhir.map(function (x) { return '<div class="foto" data-lihat="' + x.id + '"><img data-dok="' + x.id + '" alt=""><div class="lab"><b>' + esc(A.tgl(x.tanggal, 'tanpaTahun')) + '</b>' + esc(x.waktu) + '</div></div>'; }).join('') + '</div>'
            : UI.kosong('galeri', 'Belum ada dokumentasi', 'Foto yang Anda kirim akan muncul di sini.')) + '</div></div>';
        ctx.on('click', '[data-lihat]', function (e, t) {
          var x = (d.terakhir.concat(hi.dok ? [hi.dok] : [])).filter(function (z) { return z.id === t.dataset.lihat; })[0]; if (!x) return;
          A.lihatFoto({ id: x.id, judul: A.hariTgl(x.tanggal), sub: 'Dikirim ' + x.waktu + ' WIB' + (x.verif === 'Menunggu' ? ' · menunggu verifikasi' : x.verif === 'Ditolak' ? ' · ditolak: ' + (x.alasan_tolak || '') : ''), ket: x.keterangan });
        });
        ctx.on('click', 'a[aria-disabled]', function (e) { e.preventDefault(); UI.toast(kirim.alasan || 'Pengiriman sedang ditutup.', 'info'); });
      });
    } });

  /* ---------- Kompres foto di ponsel ---------- */
  function muatGambar(file) {
    return new Promise(function (ok, gagal) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () { ok(img); setTimeout(function () { URL.revokeObjectURL(url); }, 1000); };
      img.onerror = function () { gagal(new Error('Berkas bukan foto yang bisa dibaca. Coba foto lain.')); };
      img.src = url;
    });
  }
  function keJpeg(img, sisi, mutu, cap) {
    var r = Math.min(1, sisi / Math.max(img.naturalWidth, img.naturalHeight)), w = Math.round(img.naturalWidth * r), h = Math.round(img.naturalHeight * r);
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(img, 0, 0, w, h);
    if (cap) capWaktu(g, w, h, cap);
    return c.toDataURL('image/jpeg', mutu);
  }
  /* Cap waktu di sudut foto: tanggal & jam, nama santri, TPA */
  function capWaktu(g, w, h, cap) {
    var u = Math.max(11, Math.round(Math.min(w, h) * 0.032)), pad = Math.round(u * 0.8), lh = Math.round(u * 1.35);
    g.font = '700 ' + u + 'px system-ui, sans-serif'; var w1 = g.measureText(cap[0]).width;
    g.font = '500 ' + Math.round(u * 0.88) + 'px system-ui, sans-serif'; var w2 = g.measureText(cap[1]).width;
    var bw = Math.min(w - pad * 2, Math.max(w1, w2) + pad * 2), bh = lh * 2 + pad, x = pad, y = h - bh - pad;
    g.fillStyle = 'rgba(11,59,55,.78)'; if (g.roundRect) { g.beginPath(); g.roundRect(x, y, bw, bh, u * 0.6); g.fill(); } else g.fillRect(x, y, bw, bh);
    g.fillStyle = '#fff'; g.textBaseline = 'top';
    g.font = '700 ' + u + 'px system-ui, sans-serif'; g.fillText(cap[0], x + pad, y + pad * 0.7, bw - pad * 2);
    g.font = '500 ' + Math.round(u * 0.88) + 'px system-ui, sans-serif'; g.fillText(cap[1], x + pad, y + pad * 0.7 + lh, bw - pad * 2);
  }
  function kompres(file, maksKb, cap) {
    return muatGambar(file).then(function (img) {
      var mutu = 0.8, sisi = 1600, data = keJpeg(img, sisi, mutu, cap), batas = (maksKb || 1500) * 1024 * 1.37;
      while (data.length > batas && mutu > 0.45) { mutu -= 0.1; data = keJpeg(img, sisi, mutu, cap); }
      while (data.length > batas && sisi > 900) { sisi -= 300; data = keJpeg(img, sisi, 0.7, cap); }
      return { foto: data, thumb: keJpeg(img, 360, 0.7, cap), kb: Math.round(data.length / 1.37 / 1024), cap: !!cap };
    });
  }

  /* ---------- Kirim dokumentasi ---------- */
  Router.daftar('s/kirim', { peran: SANTRI, judul: 'Kirim Dokumentasi', menu: 's/kirim',
    muat: function () { return [['santri.home', {}]]; },
    render: function (ctx) {
      var st = { foto: null, tahap: 'pilih' }, d = null, tglUlang = ctx.q.tanggal || '', maksKb = (Sesi.boot && Sesi.boot.setelan && Sesi.boot.setelan.maksKb) || 1500;
      function atas() { return '<div class="bilah-atas" style="margin:0 -16px"><a class="btn ikon" href="#/s/beranda" aria-label="Kembali">' + ik('kiri') + '</a><h2>Kirim Dokumentasi</h2></div>'; }
      function gambar() {
        var k = d.kirim || {}, isi = '', tolakLalu = null;
        if (tglUlang && tglUlang !== d.hariIni.tanggal) {
          tolakLalu = (d.ditolak || []).filter(function (x) { return x.tanggal === tglUlang; })[0];
          k = tolakLalu ? { boleh: true, ulang: true, alasanTolak: tolakLalu.alasan_tolak } : { boleh: false, alasan: 'Foto tanggal ' + A.tgl(tglUlang) + ' tidak perlu dikirim ulang.' };
        }
        var tg = '<div class="baris"><span class="lencana l-teal">' + ik('kalender') + esc(A.hariTgl(tolakLalu ? tglUlang : d.hariIni.tanggal)) + (tolakLalu ? ' · kirim ulang' : ' · waktu server') + '</span></div>';
        if (!tolakLalu && d.hariIni.status === 'Libur') tg += '<div class="catatan libur">' + ik('kalender') + '<div><b>TPA libur hari ini</b> · ' + esc((d.hariIni.libur && d.hariIni.libur.alasan) || '') + '<br>Foto bersifat <b>opsional</b>. Kalau dikirim dan diterima, hari ini dihitung Hadir.</div></div>';
        if (st.tahap === 'kirim') {
          isi = '<div class="kartu unggah-stat"><div class="bul teal">' + ik('unggah') + '</div><h3 id="statJudul">Mengunggah…</h3><div class="bar-unggah"><i id="bar"></i></div><p class="redup kecil" id="statPesan" style="margin:0">Jangan tutup aplikasi sampai selesai.</p></div>';
        } else if (st.tahap === 'sukses') {
          isi = '<div class="kartu unggah-stat"><div class="bul ' + (st.hasil.menunggu ? 'emas' : 'hijau') + '">' + ik(st.hasil.menunggu ? 'jam' : 'cek') + '</div><h2>Dokumentasi terkirim</h2><p style="margin:0">' + (st.hasil.menunggu ? 'Foto <b>menunggu verifikasi</b> pembimbing. Kehadiran tercatat setelah foto diterima.' : 'Kehadiran Anda ' + (st.hasil.tanggal && st.hasil.tanggal !== d.hariIni.tanggal ? 'tanggal ' + esc(A.tgl(st.hasil.tanggal)) : 'hari ini') + ' <b>tercatat</b>.') + '</p><span class="lencana l-hadir">' + ik('jam') + 'Pukul ' + esc(st.hasil.waktu || '') + ' WIB</span>' +
            '<a class="btn besar penuh" href="#/s/beranda">' + ik('rumah') + 'Ke Beranda</a></div>';
        } else if (st.tahap === 'gagal') {
          isi = '<div class="kartu unggah-stat"><div class="bul merah">' + ik('silang') + '</div><h3>Gagal mengunggah</h3><p class="redup" style="margin:0">' + esc(st.galat) + '</p><div class="catatan merah" style="text-align:left">' + ik('info') + '<div>Kehadiran <b>belum</b> tercatat. Foto Anda masih tersimpan di layar ini.</div></div>' +
            '<button class="btn besar penuh" id="coba">' + ik('segar') + 'Coba Lagi</button><button class="btn hantu" id="batal">Pilih foto lain</button></div>';
        } else if (!k.boleh) {
          isi = tg + '<div class="kartu unggah-stat"><div class="bul ' + (k.tutup ? 'emas' : 'teal') + '">' + ik(k.tutup ? 'jam' : 'info') + '</div><h3>' + (k.tutup ? 'Pengiriman ditutup' : 'Belum bisa mengirim') + '</h3><p class="redup" style="margin:0">' + esc(k.alasan) + '</p><a class="btn garis" href="#/s/beranda">Kembali ke Beranda</a></div>';
        } else {
          isi = tg + (k.ulang ? '<div class="catatan merah">' + ik('awas') + '<div><b>Foto sebelumnya ditolak pembimbing.</b><br>Alasan: ' + esc(k.alasanTolak || '-') + '<br>Kirim foto baru yang sesuai.</div></div>' : k.ganti ? '<div class="catatan">' + ik('info') + '<div>Anda sudah mengirim hari ini. Mengirim ulang akan <b>mengganti foto sebelumnya</b>; kehadiran tetap satu.</div></div>' : '') +
            (st.foto ? '<div class="pratinjau"><img src="' + st.foto.foto + '" alt="Pratinjau foto"><button class="btn putih kecil ganti" id="gantiFoto">' + ik('segar') + 'Ganti</button></div><div class="catatan hijau" style="padding:9px 12px">' + ik('cek') + '<div>Foto dikecilkan otomatis · ' + st.foto.kb + ' KB' + (st.foto.cap ? ' · cap waktu ditambahkan' : '') + '</div></div>'
              : '<div class="tile2"><label class="tile">' + ik('kamera') + 'Ambil Foto<input type="file" accept="image/*" capture="environment" hidden data-file></label><label class="tile">' + ik('galeri') + 'Pilih dari Galeri<input type="file" accept="image/*" hidden data-file></label></div>' +
                (st.memproses ? '<div class="tengah redup"><span class="putar" style="display:inline-block;width:18px;height:18px;border:2px solid var(--p);border-right-color:transparent;border-radius:50%;animation:putar .7s linear infinite;vertical-align:middle"></span> Menyiapkan foto…</div>' : '')) +
            '<div class="isian"><label for="ket">Keterangan kegiatan <span class="redup">(opsional)</span></label><textarea class="masukan" id="ket" maxlength="200" placeholder="Contoh: Mengajar iqra jilid 3 untuk 12 santri TPQ">' + esc(st.ket || '') + '</textarea><small class="redup" id="hitung" style="text-align:right">' + (st.ket || '').length + '/200</small></div>' +
            '<button class="btn besar penuh" id="kirim"' + (st.foto ? '' : ' disabled') + '>' + ik('kirim') + 'Kirim</button>';
        }
        ctx.el.innerHTML = atas() + '<div class="tumpuk" style="padding-top:6px">' + isi + '</div>';
        var ket = $('#ket', ctx.el); if (ket) ket.oninput = function () { st.ket = ket.value; $('#hitung', ctx.el).textContent = ket.value.length + '/200'; };
      }
      function pilih(file) {
        if (!file) return;
        st.memproses = true; gambar();
        kompres(file, maksKb, (function () {
          var jam = new Date(), j = ('0' + jam.getHours()).slice(-2) + '.' + ('0' + jam.getMinutes()).slice(-2), t = tglUlang && tglUlang !== d.hariIni.tanggal ? tglUlang : d.hariIni.tanggal;
          return [A.hariTgl(t) + ' · ' + j + ' WIB', (d.me ? d.me.nama : '') + (d.lokasi ? ' · ' + d.lokasi.nama_tpa + ', ' + d.lokasi.desa : '')];
        })()).then(function (f) { st.foto = f; st.memproses = false; st.uploadId = 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); gambar(); })
          .catch(function (e) { st.memproses = false; gambar(); UI.galat(e); });
      }
      function kirim() {
        st.tahap = 'kirim'; gambar();
        var bar = $('#bar', ctx.el), p = 5, t = setInterval(function () { p = Math.min(92, p + (92 - p) * 0.08); if (bar) bar.style.width = p + '%'; }, 250);
        T('dok.upload', { foto: st.foto.foto, thumb: st.foto.thumb, keterangan: st.ket || '', upload_id: st.uploadId, tanggal: tglUlang && tglUlang !== d.hariIni.tanggal ? tglUlang : undefined }, { ulangAman: true, batasMs: 90000,
          onUlang: function (n) { var j = $('#statJudul', ctx.el), m = $('#statPesan', ctx.el); if (j) j.textContent = 'Server sibuk, mencoba lagi (' + n + '/3)…'; if (m) m.textContent = 'Tetap di layar ini. Unggahan tidak akan tercatat dua kali.'; } })
          .then(function (h) {
            clearInterval(t); if (bar) bar.style.width = '100%';
            st.hasil = h; st.tahap = 'sukses'; A.Gambar.lupakan(h.dok && h.dok.id);
            setTimeout(function () { if (!ctx.basi()) gambar(); }, 250);
          }).catch(function (e) {
            clearInterval(t);
            if (e.code === 'TUTUP') { d.kirim = { boleh: false, tutup: true, alasan: e.message }; st.tahap = 'pilih'; gambar(); return; }
            st.tahap = 'gagal'; st.galat = e.message; gambar();
          });
      }
      ctx.on('change', '[data-file]', function (e, t) { pilih(t.files && t.files[0]); });
      ctx.on('click', '#kirim', kirim);
      ctx.on('click', '#coba', kirim);
      ctx.on('click', '#batal', function () { st.foto = null; st.tahap = 'pilih'; gambar(); });
      ctx.on('click', '#gantiFoto', function () { st.foto = null; gambar(); });
      return Q('santri.home', {}).then(function (x) { d = x; if (!ctx.basi()) gambar(); });
    } });

  /* ---------- Kehadiran ---------- */
  var KODE = { 'Hadir': 'H', 'Izin': 'I', 'Libur': 'L', 'Selesai': 'S', 'Tidak Hadir': 'A', 'Belum Mengirim': 'B', 'Menunggu': 'M', 'Ditolak': 'T' };
  A.kalenderHtml = function (hari, hiIni) {
    var perBulan = {};
    hari.forEach(function (h) { (perBulan[h.tanggal.slice(0, 7)] = perBulan[h.tanggal.slice(0, 7)] || []).push(h); });
    return Object.keys(perBulan).map(function (bl) {
      var awal = new Date(bl + '-01T00:00:00'), pad = awal.getDay(), jml = new Date(awal.getFullYear(), awal.getMonth() + 1, 0).getDate(), peta = {};
      perBulan[bl].forEach(function (h) { peta[h.tanggal] = h; });
      var sel = '';
      for (var i = 0; i < pad; i++) sel += '<span></span>';
      for (var d = 1; d <= jml; d++) {
        var t = bl + '-' + String(d).padStart(2, '0'), h = peta[t];
        var cls = h ? (h.akanDatang ? 'datang' : 'prog ' + (KODE[h.status] || '')) : '';
        sel += '<button class="hr ' + cls + (t === hiIni ? ' ini' : '') + '"' + (h && !h.akanDatang ? ' data-hari="' + t + '"' : ' disabled') + ' aria-label="' + t + (h ? ' ' + h.status : '') + '">' + d + '</button>';
      }
      return '<div class="tumpuk" style="gap:8px"><b>' + A.tgl(bl + '-01', true).replace(/^1 /, '') + '</b><div class="kalender">' + ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map(function (n) { return '<span class="nh">' + n + '</span>'; }).join('') + sel + '</div></div>';
    }).join('') + '<div class="legenda"><span><i style="background:var(--hadir-bg)"></i>Hadir</span><span><i style="background:var(--emas-l)"></i>Menunggu verifikasi</span><span><i style="background:#FFE4E6"></i>Foto ditolak</span><span><i style="background:var(--libur-bg)"></i>TPA libur</span><span><i style="background:var(--selesai-bg)"></i>Sudah selesai</span><span><i style="background:var(--izin-bg)"></i>Izin</span><span><i style="background:var(--alpa-bg)"></i>Tidak Hadir</span><span><i style="background:var(--belum-bg)"></i>Belum Mengirim</span></div>';
  };
  A.detailHari = function (h, nama) {
    var m = UI.modal({ judul: A.hariTgl(h.tanggal), html: '<div class="tumpuk"><div class="baris antara">' + (nama ? '<b>' + esc(nama) + '</b>' : '<span></span>') + A.lencanaStatus(h.status) + '</div>' +
      (h.status === 'Ditolak' && h.dok ? '<div class="catatan merah">' + ik('awas') + '<div><b>Foto ditolak.</b> Alasan: ' + esc(h.dok.alasan_tolak || h.alasan || '-') + '</div></div>' + (Sesi.peran() === 'santri' ? '<a class="btn bahaya penuh" data-tutup href="#/s/kirim?tanggal=' + h.tanggal + '">' + ik('kamera') + 'Kirim Ulang Foto</a>' : '') : '') +
      (h.status === 'Selesai' ? '<div class="catatan selesai">' + ik('cek') + '<div><b>Pengabdian sudah selesai</b><br>' + esc(h.alasan || '') + '. Tidak dihitung dalam persentase.</div></div>' : '') +
      (h.status === 'Libur' ? '<div class="catatan libur">' + ik('kalender') + '<div><b>' + esc(h.alasan || 'TPA libur') + '</b><br>Hari ini tidak wajib kirim foto dan tidak dihitung dalam persentase kehadiran.</div></div>' : '') +
      (h.status === 'Menunggu' ? '<div class="catatan emas">' + ik('jam') + '<div>Foto menunggu verifikasi pembimbing.</div></div>' : '') +
      (h.dok && h.dok.apresiasi ? A.gelembungApresiasi(h.dok) : '') +
      (h.dok ? '<div class="foto" style="aspect-ratio:4/3" data-buka><img data-dok="' + h.dok.id + '" alt=""><div class="lab"><b>Ketuk untuk melihat foto asli</b>Dikirim ' + esc(h.dok.waktu) + ' WIB</div></div>' + (h.dok.keterangan ? '<p style="margin:0">' + esc(h.dok.keterangan) + '</p>' : '<p class="redup" style="margin:0">Tanpa keterangan.</p>')
        : '<div class="catatan ' + (h.status === 'Izin' ? '' : 'emas') + '">' + ik('info') + '<div>' + (h.alasan ? 'Alasan: ' + esc(h.alasan) : 'Tidak ada dokumentasi pada tanggal ini.') + '</div></div>') + '</div>' });
    A.Gambar.pasang(m.el);
    var b = $('[data-buka]', m.el); if (b) b.onclick = function () { A.lihatFoto({ id: h.dok.id, judul: (nama ? nama + ' · ' : '') + A.hariTgl(h.tanggal), sub: 'Dikirim ' + h.dok.waktu + ' WIB', ket: h.dok.keterangan }); };
  };

  Router.daftar('s/kehadiran', { peran: SANTRI, judul: 'Kehadiran', kerangka: 'kartu',
    muat: function () { return [['santri.riwayat', {}]]; },
    render: function (ctx) {
      var hs = A.HST['s/kehadiran'] = A.HST['s/kehadiran'] || { tampil: 'kalender' };
      return Q('santri.riwayat', {}).then(function (d) {
        if (ctx.basi()) return;
        var c = { Hadir: 0, Menunggu: 0, Ditolak: 0, Izin: 0, Libur: 0, Selesai: 0, 'Tidak Hadir': 0, 'Belum Mengirim': 0 };
        d.hari.forEach(function (h) { if (!h.akanDatang) c[h.status] = (c[h.status] || 0) + 1; });
        var lewat = d.hari.filter(function (h) { return !h.akanDatang; }).reverse();
        ctx.el.innerHTML = '<div class="bilah-atas" style="margin:0 -16px"><h2>Kehadiran</h2>' + (d.program ? '<span class="lencana l-teal">' + esc(d.program.nama) + '</span>' : '') + '</div>' +
          '<div class="chips">' + Object.keys(c).filter(function (k) { return c[k] || ['Hadir', 'Belum Mengirim'].indexOf(k) >= 0; }).map(function (k) { return '<span class="lencana ' + A.STATUS_CLS[k] + '" style="padding:6px 12px;font-size:13px">' + (A.STATUS_LABEL[k] || k) + ' · <b>' + c[k] + '</b></span>'; }).join('') + '</div>' +
          '<div><div class="segmen"><button data-tampil="kalender" class="' + (hs.tampil === 'kalender' ? 'on' : '') + '">Kalender</button><button data-tampil="daftar" class="' + (hs.tampil === 'daftar' ? 'on' : '') + '">Daftar</button></div></div>' +
          (hs.tampil === 'kalender' ? '<div class="kartu tumpuk lega">' + (d.hari.length ? A.kalenderHtml(d.hari, d.hariIni) : UI.kosong('kalender', 'Belum ada program')) + '</div>'
            : '<div class="kartu" style="padding:6px 12px"><div class="daftar">' + (lewat.length ? lewat.map(function (h) {
              return '<div class="item klik" data-hari="' + h.tanggal + '"><div class="isi"><b>' + esc(A.hariTgl(h.tanggal)) + '</b><small>' + (h.dok ? 'Dikirim ' + esc(h.dok.waktu) + ' WIB' + (h.dok.apresiasi ? ' · “' + esc(h.dok.apresiasi) + '” · ' + esc(h.dok.verif_oleh) : h.dok.keterangan ? ' · ' + esc(h.dok.keterangan) : '') : esc(h.alasan || '—')) + '</small></div>' + A.lencanaStatus(h.status) +
                (h.dok ? '<div class="foto" style="width:48px;flex:none;border-radius:10px"><img data-dok="' + h.dok.id + '" alt=""></div>' : '') + '</div>';
            }).join('') : UI.kosong('kalender', 'Belum ada hari berjalan')) + '</div></div>');
        ctx.on('click', '[data-tampil]', function (e, t) { hs.tampil = t.dataset.tampil; ctx.segar(); });
        ctx.on('click', '[data-hari]', function (e, t) { var h = d.hari.filter(function (x) { return x.tanggal === t.dataset.hari; })[0]; if (h) A.detailHari(h); });
      });
    } });

  /* ---------- Profil & lokasi ---------- */
  A.formLokasiBaru = function (awal, simpan) {
    UI.modal({ judul: 'Ajukan lokasi baru', html: '<form id="fLok" class="tumpuk"><div class="catatan">' + ik('info') + '<div>Isi bila TPA/TPQ Anda belum ada di daftar. Admin akan memeriksanya.</div></div>' +
      '<div class="isian"><label>Nama desa <span class="wajib">*</span></label><input class="masukan" name="desa" required value="' + esc(awal.desa || '') + '"></div>' +
      '<div class="isian"><label>Nama TPA/TPQ <span class="wajib">*</span></label><input class="masukan" name="nama_tpa" required placeholder="Contoh: TPQ Al-Hidayah" value="' + esc(awal.nama_tpa || '') + '"></div>' +
      '<div class="grid2 hp-1"><div class="isian"><label>Nama pengelola</label><input class="masukan" name="pengelola"></div><div class="isian"><label>HP pengelola</label><input class="masukan" name="hp_pengelola" inputmode="tel" placeholder="08…"></div></div><div id="mirip"></div></form>',
      kaki: '<button class="btn garis" data-tutup>Batal</button><button class="btn" id="ajukan">Ajukan</button>',
      siap: function (m) {
        var paksa = false;
        $('#ajukan', m.el).onclick = function () {
          var f = $('#fLok', m.el), data = { desa: f.desa.value, nama_tpa: f.nama_tpa.value, pengelola: f.pengelola.value, hp_pengelola: f.hp_pengelola.value, paksa: paksa };
          if (!f.reportValidity()) return;
          var b = this; UI.sibuk(b, true, 'Mengirim…');
          T('lokasi.ajukan', data).then(function (r) {
            UI.sibuk(b, false);
            if (r.mirip) {
              paksa = true; b.textContent = 'Tetap ajukan';
              $('#mirip', m.el).innerHTML = '<div class="catatan emas">' + ik('awas') + '<div style="flex:1"><b>Lokasi serupa ditemukan:</b>' + r.mirip.map(function (x) { return '<div class="baris antara" style="margin-top:6px"><span>' + esc(x.nama_tpa) + ' – ' + esc(x.desa) + '</span><button type="button" class="btn kecil" data-pakai="' + x.id + '">Pilih ini</button></div>'; }).join('') + '</div></div>';
              A.$$('[data-pakai]', m.el).forEach(function (x) { x.onclick = function () { m.tutup(); simpan({ lokasi_id: x.dataset.pakai }); }; });
              return;
            }
            m.tutup(); UI.toast('Lokasi diajukan dan dipilih untuk Anda.'); Router.muatUlang();
          }).catch(function (e) { UI.sibuk(b, false); UI.galat(e); });
        };
      } });
  };

  /* ---------- Ganti PIN santri (4 angka) ---------- */
  A.formGantiPinSantri = function () {
    var kolom = function (id, label, bantu) { return '<div class="isian"><label for="' + id + '">' + label + '</label><input class="masukan pin-4" id="' + id + '" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="' + (id === 'pLama' ? 'current-password' : 'new-password') + '" placeholder="••••"><small class="galat-kolom" data-g="' + id + '"></small>' + (bantu ? '<small class="redup">' + bantu + '</small>' : '') + '</div>'; };
    UI.modal({ judul: 'Ganti PIN', html: '<form id="fPin" class="tumpuk" autocomplete="off">' +
      kolom('pLama', 'PIN saat ini', 'Belum pernah mengganti? PIN Anda adalah 4 angka terakhir nomor HP.') + kolom('pBaru', 'PIN baru', '4 angka, bukan angka sama semua (1111) atau berurutan (1234).') + kolom('pUlang', 'Ulangi PIN baru') +
      '<label class="baris kecil" style="gap:8px;cursor:pointer"><input type="checkbox" id="lihatPin"> Tampilkan angka</label>' +
      '<div class="catatan">' + ik('info') + '<div>Ingat PIN baru Anda. Bila lupa, minta Admin mereset PIN ke 4 angka terakhir nomor HP.</div></div></form>',
      kaki: '<button class="btn garis" data-tutup>Batal</button><button class="btn" id="okPin" form="fPin" type="submit">' + ik('cek') + 'Simpan PIN</button>',
      siap: function (m) {
        var f = $('#fPin', m.el), el = function (id) { return $('#' + id, m.el); };
        var tanda = function (id, pesan) { $('[data-g="' + id + '"]', m.el).textContent = pesan || ''; el(id).classList.toggle('salah', !!pesan); };
        A.$$('.pin-4', m.el).forEach(function (i) { i.oninput = function () { i.value = i.value.replace(/\D/g, '').slice(0, 4); tanda(i.id, ''); }; });
        el('lihatPin').onchange = function () { var t = this.checked ? 'text' : 'password'; A.$$('.pin-4', m.el).forEach(function (i) { i.type = t; }); };
        f.onsubmit = function (e) {
          e.preventDefault();
          var lama = el('pLama').value, baru = el('pBaru').value, ulang = el('pUlang').value, ok = true;
          if (lama.length !== 4) { tanda('pLama', 'Isi 4 angka PIN saat ini.'); ok = false; }
          if (baru.length !== 4) { tanda('pBaru', 'PIN baru harus 4 angka.'); ok = false; }
          else if (/^(\d)\1{3}$/.test(baru)) { tanda('pBaru', 'Jangan angka yang sama semua.'); ok = false; }
          else if ('01234567890'.indexOf(baru) >= 0 || '09876543210'.indexOf(baru) >= 0) { tanda('pBaru', 'Jangan angka berurutan.'); ok = false; }
          else if (baru === lama) { tanda('pBaru', 'Harus berbeda dari PIN saat ini.'); ok = false; }
          if (ok && ulang !== baru) { tanda('pUlang', 'Tidak sama dengan PIN baru.'); ok = false; }
          if (!ok) return;
          var b = $('#okPin', m.el); UI.sibuk(b, true, 'Menyimpan…');
          T('santri.gantiPin', { lama: lama, baru: baru }).then(function () {
            m.tutup(); UI.toast('PIN berhasil diganti. Gunakan PIN baru saat masuk berikutnya.'); Router.muatUlang();
          }).catch(function (er) {
            UI.sibuk(b, false);
            if (er.code === 'PIN_SALAH') { tanda('pLama', er.message); el('pLama').value = ''; el('pLama').focus(); }
            else if (er.code === 'LOCKED') { m.tutup(); UI.galat(er); }
            else if (er.fields && er.fields.baru) tanda('pBaru', er.message);
            else UI.galat(er);
          });
        };
      } });
  };

  Router.daftar('s/profil', { peran: SANTRI, judul: 'Profil', kerangka: 'kartu',
    muat: function () { return [['santri.home', {}], ['lokasi.daftar', {}]]; },
    render: function (ctx) {
      return Promise.all([Q('santri.home', {}), Q('lokasi.daftar', {})]).then(function (h) {
        if (ctx.basi()) return;
        var d = h[0], lok = h[1], pilihLok = d.lokasi, cari = '';
        function simpan(data, btn) {
          UI.sibuk(btn, true, 'Menyimpan…');
          return T('santri.profil.simpan', data).then(function (r) {
            if (r.punyaHp) { Sesi.me.butuhProfil = false; Sesi.me.punyaHp = true; Sesi.simpan(A.API.token, Sesi.me); }
            UI.toast(r.pinDibuat ? 'Nomor HP tersimpan. PIN Anda: 4 angka terakhir nomor tersebut.' : 'Profil tersimpan.');
            Router.muatUlang();
          }).catch(function (e) { UI.sibuk(btn, false); UI.galat(e); });
        }
        function daftarLok() {
          var q = cari.toLowerCase().trim();
          if (!q) return '';
          var hasil = lok.filter(function (l) { return (l.desa + ' ' + l.nama_tpa).toLowerCase().indexOf(q) >= 0; }).slice(0, 8);
          return '<div class="kartu tipis" style="padding:4px 10px"><div class="daftar">' + (hasil.length ? hasil.map(function (l) { return '<div class="item klik" data-lok="' + l.id + '">' + ik('lokasi') + '<div class="isi"><b>' + esc(l.nama_tpa) + '</b><small>' + esc(l.desa) + (l.pengelola ? ' · ' + esc(l.pengelola) : '') + '</small></div>' + (l.status === 'diajukan' ? '<span class="lencana l-emas">Diajukan</span>' : '') + '</div>'; }).join('')
            : '<div class="item redup">Tidak ditemukan.</div>') + '</div></div>';
        }
        ctx.el.innerHTML = '<div class="bilah-atas" style="margin:0 -16px"><h2>Profil</h2><a class="btn hantu kecil" href="#/keluar">' + ik('keluar') + 'Keluar</a></div>' +
          '<div class="tengah tumpuk" style="gap:6px;padding:8px 0"><div class="avatar" style="width:72px;height:72px;font-size:24px;margin:0 auto">' + esc(A.inisial(d.me.nama)) + '</div><h2>' + esc(d.me.nama) + '</h2><div><span class="lencana l-teal">' + esc(d.kelompok ? d.kelompok.nama : '') + '</span></div></div>' +
          (!d.me.punyaHp ? '<div class="catatan emas">' + ik('awas') + '<div><b>Lengkapi nomor HP terlebih dahulu.</b> Setelah disimpan, nomor terkunci dan 4 angka terakhirnya menjadi PIN Anda.<div style="margin-top:8px">Bukan ' + esc(d.me.nama) + '? <a href="#/keluar" class="tebal">Keluar dan pilih nama lain</a></div></div></div>' : '') +
          '<div class="kartu tumpuk"><h3>Identitas</h3><div class="daftar"><div class="item"><div class="isi"><small>Nama</small><b>' + esc(d.me.nama) + '</b></div></div><div class="item"><div class="isi"><small>Kelompok</small><b>' + esc(d.kelompok ? d.kelompok.nama : '-') + '</b></div></div><div class="item"><div class="isi"><small>Pembimbing</small><b>' + esc(d.pembimbing.join(', ') || '-') + '</b></div></div></div></div>' +
          '<div class="kartu tumpuk"><h3>Kontak</h3>' + (d.me.punyaHp ? '<div class="isian"><label>Nomor HP/WhatsApp</label><div style="position:relative"><input class="masukan" readonly value="' + esc(d.me.no_hp) + '" style="padding-right:40px"><span style="position:absolute;right:12px;top:10px;color:var(--teks-2)">' + ik('gembok') + '</span></div><small class="redup">Nomor terkunci. Hubungi Admin untuk mengubahnya.</small></div>'
            : '<form id="fHp" class="tumpuk"><div class="isian"><label for="hp">Nomor HP/WhatsApp <span class="wajib">*</span></label><input class="masukan" id="hp" inputmode="tel" placeholder="08xxxxxxxxxx" required></div><small class="redup">Setelah disimpan, nomor terkunci dan 4 angka terakhirnya menjadi PIN Anda.</small><button class="btn penuh" type="submit">Simpan Nomor HP</button></form>') + '</div>' +
          (d.me.punyaHp ? '<div class="kartu tumpuk"><h3>Keamanan</h3><div class="item" style="padding:0">' + ik('kunci') + '<div class="isi"><small>PIN masuk (4 angka)</small><b>' + (d.me.pinKustom ? 'PIN buatan Anda sendiri' : '4 angka terakhir nomor HP') + '</b></div><button class="btn garis kecil" id="gantiPin">' + ik('pena') + 'Ganti PIN</button></div></div>' : '') +
          '<div id="sertWadah"></div>' +
          '<div class="kartu tumpuk"><h3>Lokasi Pengabdian</h3>' + (pilihLok ? '<div class="kartu tipis" style="background:var(--p-ll)"><div class="baris antara"><b>' + esc(pilihLok.nama_tpa) + '</b><span class="lencana ' + (pilihLok.status === 'diajukan' ? 'l-emas' : 'l-hadir') + '">' + (pilihLok.status === 'diajukan' ? 'Diajukan' : 'Disetujui') + '</span></div><div class="kecil redup">Desa ' + esc(pilihLok.desa) + '</div>' +
            (pilihLok.pengelola ? '<div class="kecil">Pengelola: ' + esc(pilihLok.pengelola) + (pilihLok.hp_pengelola ? ' · ' + esc(pilihLok.hp_pengelola) : '') + '</div>' : '') + '</div>' : '<p class="redup" style="margin:0">Belum dipilih. Cari TPA/TPQ tempat Anda mengabdi.</p>') +
          '<div class="cari">' + ik('cari') + '<input class="masukan" id="cariLok" placeholder="' + (pilihLok ? 'Ganti lokasi: cari desa atau TPA/TPQ…' : 'Cari desa atau TPA/TPQ…') + '" autocomplete="off"></div><div id="hasilLok"></div>' +
          (pilihLok ? A.statusUsulLokasi(d.usulanLokasi, pilihLok) + '<button class="btn garis kecil" id="perbaikiLok" style="justify-self:start">' + ik('pena') + 'Perbaiki penulisan data TPA/TPQ ini</button>' : '') +
          '<button class="btn hantu kecil" id="ajukanLok" style="justify-self:start">' + ik('tambah') + 'Lokasi tidak ditemukan? Ajukan lokasi baru</button></div>';
        var cl = $('#cariLok', ctx.el); cl.oninput = function () { cari = cl.value; $('#hasilLok', ctx.el).innerHTML = daftarLok(); };
        ctx.on('click', '[data-lok]', function (e, t) { simpan({ lokasi_id: t.dataset.lok }, null); });
        ctx.on('click', '#ajukanLok', function () { A.formLokasiBaru({ nama_tpa: cari }, function (data) { simpan(data, null); }); });
        ctx.on('click', '#gantiPin', function () { A.formGantiPinSantri(); });
        ctx.on('click', '#perbaikiLok', function () { A.formPerbaikiLokasi(pilihLok, d.usulanLokasi); });
        if (A.Sertifikat) A.Sertifikat.kartuSantri($('#sertWadah', ctx.el), ctx);
        var fh = $('#fHp', ctx.el);
        if (fh) fh.onsubmit = function (e) {
          e.preventDefault(); var v = $('#hp', ctx.el).value, b = $('button', fh);
          UI.konfirmasi({ judul: 'Simpan nomor HP?', pesan: 'Nomor <b>' + esc(v) + '</b> akan terkunci dan PIN Anda menjadi <b>' + esc(v.replace(/\D/g, '').slice(-4)) + '</b>. Pastikan nomor sudah benar.', ya: 'Ya, simpan' })
            .then(function (ya) { if (ya) simpan({ no_hp: v }, b); });
        };
      });
    } });
})(window);
