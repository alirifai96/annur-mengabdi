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
          '<div class="grid4"><div class="stat"><div class="ik">' + ik('orang2') + '</div><b class="angka">' + d.jumlah + '</b><span>Jumlah santri</span></div><div class="stat"><div class="ik">' + ik('cekBul') + '</div><b class="angka">' + d.sudah + '</b><span>Sudah kirim hari ini</span></div>' +
          '<div class="stat merah"><div class="ik">' + ik('jam') + '</div><b class="angka">' + d.belum + '</b><span>Belum kirim</span></div><div class="stat emas"><div class="ik">' + ik('grafik') + '</div><b class="angka">' + d.persen + '%</b><span>Persentase hari ini</span></div></div>' +
          '<div class="grid2 hp-satu" style="align-items:start">' +
          '<div class="kartu"><div class="kartu-h"><h3>Belum Mengirim Hari Ini</h3><span class="lencana l-alpa">' + d.belum + '</span></div>' + (d.belumList.length ? '<div class="daftar">' + d.belumList.map(function (s) {
            return '<div class="item"><div class="avatar kecil">' + esc(A.inisial(s.nama)) + '</div><a class="isi" href="#/' + pre() + 'santri-detail?id=' + s.id + '" style="color:inherit"><b>' + esc(s.nama) + '</b><small>' + esc(s.tpa || 'Lokasi belum diisi') + '</small></a>' +
              (s.no_hp ? '<a class="btn ikon" style="color:#16A34A" href="' + A.waLink(s.no_hp) + '" target="_blank" rel="noopener" aria-label="WhatsApp ' + esc(s.nama) + '">' + ik('wa') + '</a>' : '') + '</div>'; }).join('') + '</div>' : UI.kosong('cekBul', 'Semua sudah mengirim', 'Alhamdulillah, tidak ada yang tertinggal hari ini.')) + '</div>' +
          '<div class="kartu"><div class="kartu-h"><h3>Persentase Kehadiran Harian</h3><span class="kecil redup">target 80%</span></div>' + (hari.length ? A.Grafik.batang(hari, { target: 80, label: 'Persentase kehadiran harian' }) : UI.kosong('grafik', 'Program belum berjalan')) + '</div></div>' +
          '<div class="kartu"><div class="kartu-h"><h3>Dokumentasi Terbaru</h3><a class="kecil tebal" href="#/p/dokumentasi">Lihat semua</a></div>' + (d.terbaru.length ? '<div class="galeri">' + d.terbaru.map(function (x) {
            return '<div class="foto" data-dok-buka="' + x.id + '"><img data-dok="' + x.id + '" alt=""><div class="lab"><b>' + esc(x.santri) + '</b>' + esc(A.tgl(x.tanggal, 'tanpaTahun')) + ' · ' + esc(x.waktu) + '</div></div>'; }).join('') + '</div>' : UI.kosong('galeri', 'Belum ada dokumentasi')) + '</div></div>';
        ctx.on('click', '[data-dok-buka]', function (e, t) { var x = d.terbaru.filter(function (z) { return z.id === t.dataset.dokBuka; })[0]; A.lihatFoto({ id: x.id, judul: x.santri, sub: A.hariTgl(x.tanggal) + ' · ' + x.waktu + ' WIB', ket: x.keterangan }); });
      });
    } });

  /* ================= Data santri ================= */
  function halSantri(peran, id) {
    Router.daftar(id, { peran: peran, judul: peran === AD ? 'Santri' : 'Data Santri', kerangka: 'tabel',
      muat: function () { return [['staf.santri', par({})]]; },
      render: function (ctx) {
        var hs = A.HST[id] = A.HST[id] || { q: '', f: 'semua' };
        return Q('staf.santri', par({})).then(function (d) {
          if (ctx.basi()) return;
          function daftar() {
            var q = hs.q.toLowerCase(), list = d.santri.filter(function (s) { return (!q || (s.nama + s.tpa + s.desa).toLowerCase().indexOf(q) >= 0) && (hs.f === 'semua' || (hs.f === 'lengkap') === s.profilLengkap); });
            return list.length ? list.map(function (s) {
              var p = d.hariBerjalan ? Math.round(s.hadir / d.hariBerjalan * 100) : 0;
              return '<a class="item klik" href="#/' + pre() + 'santri-detail?id=' + s.id + '" style="color:inherit"><div class="avatar">' + esc(A.inisial(s.nama)) + '</div><div class="isi"><b>' + esc(s.nama) + '</b><small>' + esc(s.tpa ? s.tpa + ' · ' + s.desa : 'Lokasi belum diisi') + (s.no_hp ? ' · ' + esc(s.no_hp) : '') + '</small></div>' +
                (s.profilLengkap ? '' : '<span class="lencana l-emas sembunyi-hp">Profil belum lengkap</span>') + '<div class="baris kecil redup"><div class="mini-cincin" style="--v:' + p + '"><span>' + p + '%</span></div><span class="sembunyi-hp angka">' + s.hadir + '/' + d.hariBerjalan + '</span></div>' + ik('kanan', 'chevron') + '</a>';
            }).join('') : UI.kosong('cari', 'Tidak ada santri', 'Ubah kata kunci atau filter.');
          }
          var lengkap = d.santri.filter(function (s) { return s.profilLengkap; }).length;
          ctx.el.innerHTML = (peran === PB ? judulPonsel('Santri', App().pilihKelHtml('pil-prog')) : '') + judulHal('Data Santri', d.santri.length + ' santri · ' + lengkap + ' profil lengkap', '') +
            '<div class="cari">' + ik('cari') + '<input class="masukan" id="q" placeholder="Cari nama, desa, atau TPA/TPQ…" value="' + esc(hs.q) + '"></div>' +
            '<div class="chips">' + [['semua', 'Semua'], ['lengkap', 'Profil Lengkap'], ['belum', 'Belum Lengkap']].map(function (c) { return '<button class="chip ' + (hs.f === c[0] ? 'on' : '') + '" data-f="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' +
            '<div class="kartu" style="padding:6px 12px"><div class="daftar" id="ls">' + daftar() + '</div></div>';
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
          var s = d.santri, l = s.lokasi || {}, lewat = d.hari.filter(function (h) { return !h.akanDatang; }), c = { Hadir: 0, Izin: 0, 'Tidak Hadir': 0, 'Belum Mengirim': 0 };
          lewat.forEach(function (h) { c[h.status]++; });
          var dok = d.hari.filter(function (h) { return h.dok; }).reverse();
          ctx.el.innerHTML = '<div class="judul-hal"><div class="baris"><a class="btn ikon" href="#/' + menu + '" aria-label="Kembali">' + ik('kiri') + '</a><div class="avatar">' + esc(A.inisial(s.nama)) + '</div><div><h2>' + esc(s.nama) + '</h2><p>' + esc(s.kelompok) + '</p></div></div>' +
            '<button class="btn garis kecil" id="pdfSantri">' + ik('laporan') + 'Rekap PDF</button></div>' +
            (s.terkunci ? '<div class="catatan merah">' + ik('gembok') + '<div>Akun santri ini sedang terkunci karena salah PIN berkali-kali.' + (adm() ? ' <button class="btn kecil bahaya" id="buka">Buka kunci</button>' : ' Hubungi Admin.') + '</div></div>' : '') +
            '<div class="grid2 hp-satu"><div class="kartu"><div class="daftar"><div class="item">' + ik('hp') + '<div class="isi"><small>Nomor HP/WhatsApp</small><b>' + esc(s.no_hp || 'Belum diisi') + '</b></div>' + (s.no_hp ? '<a class="btn ikon" style="color:#16A34A" target="_blank" rel="noopener" href="' + A.waLink(s.no_hp) + '">' + ik('wa') + '</a>' : '') + (adm() && s.no_hp ? '<button class="btn kecil hantu" style="color:#DC2626" data-kosong="hp">' + ik('sampah') + 'Kosongkan</button>' : '') + '</div>' +
            '<div class="item">' + ik('lokasi') + '<div class="isi"><small>Lokasi pengabdian</small><b>' + esc(l.nama_tpa ? l.nama_tpa + ', ' + l.desa : 'Belum diisi') + '</b></div>' + (adm() && l.nama_tpa ? '<button class="btn kecil hantu" style="color:#DC2626" data-kosong="lokasi">' + ik('sampah') + 'Kosongkan</button>' : '') + '</div>' +
            '<div class="item">' + ik('orang') + '<div class="isi"><small>Pengelola TPA/TPQ</small><b>' + esc(l.pengelola || '-') + '</b></div>' + (l.hp_pengelola ? '<a class="btn ikon" style="color:#16A34A" target="_blank" rel="noopener" href="' + A.waLink(l.hp_pengelola) + '">' + ik('wa') + '</a>' : '') + '</div></div></div>' +
            '<div class="grid2">' + Object.keys(c).map(function (k) { return '<div class="stat"><span>' + k + '</span><b class="angka" style="color:var(--' + { Hadir: 'hadir', Izin: 'izin', 'Tidak Hadir': 'alpa', 'Belum Mengirim': 'belum' }[k] + ')">' + c[k] + '</b></div>'; }).join('') + '</div></div>' +
            '<div class="tab-garis"><button data-tab="hadir" class="' + (hs.tab === 'hadir' ? 'on' : '') + '">Kehadiran</button><button data-tab="dok" class="' + (hs.tab === 'dok' ? 'on' : '') + '">Dokumentasi (' + dok.length + ')</button></div>' +
            (hs.tab === 'hadir' ? '<div class="kartu tumpuk lega">' + (d.hari.length ? A.kalenderHtml(d.hari, Sesi.boot && Sesi.boot.hariIni) : UI.kosong('kalender', 'Belum ada program')) + '</div>'
              : (dok.length ? '<div class="galeri">' + dok.map(function (h) { return '<div class="foto" data-hari="' + h.tanggal + '"><img data-dok="' + h.dok.id + '" alt=""><div class="lab"><b>' + esc(A.tgl(h.tanggal, 'tanpaTahun')) + '</b>' + esc(h.dok.waktu) + '</div></div>'; }).join('') + '</div>' : '<div class="kartu">' + UI.kosong('galeri', 'Belum ada dokumentasi') + '</div>'));
          ctx.on('click', '[data-tab]', function (e, t) { hs.tab = t.dataset.tab; ctx.segar(); });
          ctx.on('click', '[data-hari]', function (e, t) {
            var h = d.hari.filter(function (x) { return x.tanggal === t.dataset.hari; })[0];
            if (h.dok && hs.tab === 'dok') return A.lihatFoto({ id: h.dok.id, judul: s.nama, sub: A.hariTgl(h.tanggal) + ' · ' + h.dok.waktu + ' WIB', ket: h.dok.keterangan }, adm() ? A.aksiHapusFoto(h.dok.id, s.nama + ' · ' + A.hariTgl(h.tanggal)) : null);
            if (adm()) return A.hariAdmin(h, s);
            A.koreksiAtauDetail(h, s, ctx);
          });
          ctx.on('click', '[data-kosong]', function (e, t) { A.kosongkanSantri(s, t.dataset.kosong); });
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
        var aksi = hs.tampil === 'harian' ? Q('absen.harian', par({ tanggal: hs.tgl })) : Q('absen.matriks', par({}));
        return aksi.then(function (d) {
          if (ctx.basi()) return;
          var isi;
          if (hs.tampil === 'harian') {
            var c = { Hadir: 0, 'Belum Mengirim': 0, Izin: 0, 'Tidak Hadir': 0 }; d.baris.forEach(function (b) { c[b.status]++; });
            var baris = d.baris.filter(function (b) { return !hs.f || b.status === hs.f; });
            isi = '<div class="chips"><button class="chip ' + (!hs.f ? 'on' : '') + '" data-f="">Semua · ' + d.baris.length + '</button>' + Object.keys(c).map(function (k) { return '<button class="chip ' + (hs.f === k ? 'on' : '') + '" data-f="' + k + '">' + k + ' · ' + c[k] + '</button>'; }).join('') + '</div>' +
              (W.innerWidth > 720 ? '<div class="tabel-w"><table class="tabel"><thead><tr><th>Nama</th>' + (adm() ? '<th>Kelompok</th>' : '') + '<th>Status</th><th>Jam kirim</th><th>Sumber / alasan</th><th></th></tr></thead><tbody>' + (baris.length ? baris.map(function (b) {
                return '<tr><td><b>' + esc(b.nama) + '</b></td>' + (adm() ? '<td class="nw">' + esc(b.kelompok) + '</td>' : '') + '<td>' + A.lencanaStatus(b.status) + '</td><td class="angka">' + esc(b.waktu || '-') + '</td><td class="redup">' + esc(b.sumber === 'manual' ? 'Manual: ' + b.alasan : b.sumber === 'otomatis' ? 'Otomatis (foto)' : '-') + '</td><td class="aksi">' +
                  (b.dok_id ? '<button class="btn ikon" data-foto="' + b.dok_id + '" data-nama="' + esc(b.nama) + '" aria-label="Lihat foto">' + ik('mata') + '</button>' : '') + (bolehKoreksi() && b.status !== 'Hadir' ? '<button class="btn kecil hantu" data-koreksi="' + b.santri_id + '">Ubah</button>' : '') + (adm() && (b.status !== 'Belum Mengirim' || b.dok_id) ? '<button class="btn ikon" style="color:#DC2626" data-hapus-abs="' + b.santri_id + '" title="Hapus absensi" aria-label="Hapus absensi">' + ik('sampah') + '</button>' : '') + '</td></tr>'; }).join('') : '<tr><td colspan="6">' + UI.kosong('kalender', 'Tidak ada data') + '</td></tr>') + '</tbody></table></div>'
                : '<div class="kartu" style="padding:6px 12px"><div class="daftar">' + (baris.length ? baris.map(function (b) {
                  return '<div class="item"><div class="isi"><b>' + esc(b.nama) + '</b><small>' + (b.waktu ? 'Kirim ' + esc(b.waktu) + ' WIB' : b.alasan ? esc(b.alasan) : '—') + (adm() ? ' · ' + esc(b.kelompok) : '') + '</small></div>' + A.lencanaStatus(b.status) +
                    (b.dok_id ? '<button class="btn ikon" data-foto="' + b.dok_id + '" data-nama="' + esc(b.nama) + '">' + ik('mata') + '</button>' : bolehKoreksi() ? '<button class="btn ikon" data-koreksi="' + b.santri_id + '" aria-label="Ubah status">' + ik('titik3') + '</button>' : '') + (adm() && (b.status !== 'Belum Mengirim' || b.dok_id) ? '<button class="btn ikon" style="color:#DC2626" data-hapus-abs="' + b.santri_id + '" aria-label="Hapus absensi">' + ik('sampah') + '</button>' : '') + '</div>'; }).join('') : UI.kosong('kalender', 'Tidak ada data')) + '</div></div>');
          } else {
            isi = d.tanggal.length ? '<div class="tabel-w" style="max-height:70vh"><table class="tabel matriks"><thead><tr><th class="nm">Nama</th>' + d.tanggal.map(function (t, i) { return '<th title="' + t + '">' + (i + 1) + '<div style="font-weight:400;text-transform:none;letter-spacing:0">' + t.slice(8) + '/' + t.slice(5, 7) + '</div></th>'; }).join('') + '<th>H</th><th>I</th><th>A</th><th>%</th></tr></thead><tbody>' +
              d.baris.map(function (b) { return '<tr><td class="nm"><b>' + esc(b.nama) + '</b>' + (adm() ? '<div class="kecil redup">' + esc(b.kelompok) + '</div>' : '') + '</td>' + b.sel.map(function (k, i) { return '<td>' + (k ? '<span class="sel ' + k + '" data-sel="' + b.santri_id + '|' + d.tanggal[i] + '" style="cursor:pointer">' + { H: '✓', I: 'I', A: 'A', B: '–' }[k] + '</span>' : '') + '</td>'; }).join('') +
                '<td class="angka">' + b.hadir + '</td><td class="angka">' + b.izin + '</td><td class="angka">' + b.alpa + '</td><td class="angka tebal" style="color:' + (b.persen >= 80 ? 'var(--hadir)' : b.persen >= 60 ? 'var(--emas-d)' : 'var(--alpa)') + '">' + b.persen + '%</td></tr>'; }).join('') + '</tbody></table></div>' +
              '<div class="legenda"><span><span class="sel H">✓</span>Hadir</span><span><span class="sel I">I</span>Izin</span><span><span class="sel A">A</span>Tidak Hadir</span><span><span class="sel B">–</span>Belum Mengirim</span></div>' : '<div class="kartu">' + UI.kosong('kalender', 'Program belum berjalan') + '</div>';
          }
          ctx.el.innerHTML = (peran === PB ? judulPonsel('Absensi', App().pilihKelHtml('pil-prog')) : '') + judulHal(peran === AD ? 'Monitoring Absensi' : 'Absensi Kelompok', hs.tampil === 'harian' ? esc(A.hariTgl(hs.tgl)) : 'Rekap periode program',
            peran === AD ? '<div class="baris">' + W.App.pilihKelHtml('pil-prog', true) + '</div>' : '') +
            '<div class="baris antara bungkus"><div class="segmen"><button data-tampil="harian" class="' + (hs.tampil === 'harian' ? 'on' : '') + '">Harian</button><button data-tampil="rekap" class="' + (hs.tampil === 'rekap' ? 'on' : '') + '">Rekap</button></div>' +
            (hs.tampil === 'harian' ? '<div class="baris"><button class="btn ikon" data-geser="-1" aria-label="Hari sebelumnya">' + ik('kiri') + '</button><input type="date" class="masukan" id="tgl" value="' + esc(hs.tgl) + '" min="' + esc(prog.tgl_mulai || '') + '" max="' + esc(prog.tgl_selesai || '') + '" style="width:auto"><button class="btn ikon" data-geser="1" aria-label="Hari berikutnya">' + ik('kanan') + '</button></div>' : '') + '</div>' + isi;
          ctx.on('click', '[data-tampil]', function (e, t) { hs.tampil = t.dataset.tampil; ctx.segar(); });
          ctx.on('click', '[data-f]', function (e, t) { hs.f = t.dataset.f; ctx.segar(); });
          ctx.on('click', '[data-geser]', function (e, t) { hs.tgl = A.geserTgl(hs.tgl, +t.dataset.geser); ctx.segar(); });
          var ti = $('#tgl', ctx.el); if (ti) ti.onchange = function () { if (ti.value) { hs.tgl = ti.value; ctx.segar(); } };
          ctx.on('click', '[data-foto]', function (e, t) { A.lihatFoto({ id: t.dataset.foto, judul: t.dataset.nama, sub: A.hariTgl(hs.tgl) }, adm() ? A.aksiHapusFoto(t.dataset.foto, t.dataset.nama + ' · ' + A.hariTgl(hs.tgl)) : null); });
          ctx.on('click', '[data-hapus-abs]', function (e, t) { var b = d.baris.filter(function (x) { return x.santri_id === t.dataset.hapusAbs; })[0]; A.hapusAbsen({ santri_id: b.santri_id, nama: b.nama, tanggal: hs.tgl, status: b.status, adaFoto: !!b.dok_id }); });
          ctx.on('click', '[data-koreksi]', function (e, t) { var b = d.baris.filter(function (x) { return x.santri_id === t.dataset.koreksi; })[0]; A.formKoreksi({ santri_id: b.santri_id, nama: b.nama, tanggal: hs.tgl, status: b.status }); });
          ctx.on('click', '[data-sel]', function (e, t) {
            var p = t.dataset.sel.split('|'), b = d.baris.filter(function (x) { return x.santri_id === p[0]; })[0], k = t.className.split(' ')[1];
            if (k === 'H') { hs.tgl = p[1]; hs.tampil = 'harian'; ctx.segar(); return; }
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
            sel('lokasi_id', 'TPA/TPQ', lok.filter(function (l) { return !f.desa || l.desa === f.desa; }).map(function (l) { return [l.id, l.nama_tpa]; })) + (admin ? sel('status_pub', 'Status publikasi', ['Baru Diunggah', 'Layak Publikasi', 'Tidak untuk Publikasi', 'Sudah Dipublikasikan'].map(function (x) { return [x, x]; })) : '') +
            (Object.keys(f).some(function (k) { return f[k]; }) ? '<button class="chip" data-reset>' + ik('silang') + 'Reset</button>' : '') + '</div>';
          var halaman = Math.ceil(d.total / d.per);
          ctx.el.innerHTML = (peran === PB ? judulPonsel('Dokumentasi', App().pilihKelHtml('pil-prog')) : '') +
            judulHal(admin ? 'Bank Dokumentasi' : 'Dokumentasi Kelompok', d.total + ' foto · ' + (d.ukuran >= 1048576 ? (d.ukuran / 1048576).toFixed(1) + ' MB' : Math.round(d.ukuran / 1024) + ' KB'), '<div class="baris">' + (admin ? W.App.pilihKelHtml('pil-prog', true) : '') + '<button class="btn garis kecil" data-mode>' + ik('cek') + (hs.pilih ? 'Selesai memilih' : 'Pilih') + '</button></div>') +
            (admin ? '<div class="catatan">' + ik('info') + '<div>Foto bukti kegiatan <b>tidak otomatis boleh dipublikasikan</b>. Perhatikan izin, terutama foto anak-anak TPQ.</div></div>' : '') + filterHtml +
            (hs.pilih ? '<div class="baris antara kartu tipis" style="padding:10px 14px"><b>' + jmlPilih + ' dipilih</b><div class="baris bungkus"><button class="btn hantu kecil" data-semua>Pilih semua di halaman ini</button>' + (admin ? '<button class="btn garis kecil" data-status-massal ' + (jmlPilih ? '' : 'disabled') + '>Ubah status</button><button class="btn bahaya kecil" data-hapus-massal ' + (jmlPilih ? '' : 'disabled') + '>' + ik('sampah') + 'Hapus</button>' : '') + '<button class="btn kecil" data-unduh-pilih ' + (jmlPilih ? '' : 'disabled') + '>' + ik('unduh') + 'Unduh ZIP</button></div></div>' : '') +
            (d.baris.length ? '<div class="galeri ' + (hs.pilih ? 'pilih-mode' : '') + '">' + d.baris.map(function (x) {
              return '<div class="foto ' + (hs.dipilih[x.id] ? 'dipilih' : '') + '" data-id="' + x.id + '"><img data-dok="' + x.id + '" alt="Foto ' + esc(x.santri) + '"><span class="cek">' + ik('cek') + '</span>' + (admin ? '<span class="pub lencana ' + (A.PUB_CLS[x.status_pub] || '') + '" style="font-size:10px">' + esc(x.status_pub) + '</span>' : '') +
                '<div class="lab"><b>' + esc(x.santri) + '</b>' + esc(A.tgl(x.tanggal, 'tanpaTahun')) + ' · ' + esc(x.waktu) + (admin ? ' · ' + esc(x.kelompok) : '') + '</div></div>'; }).join('') + '</div>'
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
          ctx.on('click', '[data-status-massal]', function () { A.formStatusPub(Object.keys(hs.dipilih), function () { hs.dipilih = {}; hs.pilih = false; }); });
          ctx.on('click', '[data-zip]', function () { A.menuZip(filt, d, santri); });
          ctx.on('click', '.foto[data-id]', function (e, t) {
            var x = d.baris.filter(function (z) { return z.id === t.dataset.id; })[0];
            if (hs.pilih) { if (hs.dipilih[x.id]) delete hs.dipilih[x.id]; else hs.dipilih[x.id] = 1; t.classList.toggle('dipilih'); var b = $('.kartu.tipis b', ctx.el); if (b) b.textContent = Object.keys(hs.dipilih).length + ' dipilih'; A.$$('[data-unduh-pilih],[data-status-massal],[data-hapus-massal]', ctx.el).forEach(function (bb) { bb.disabled = !Object.keys(hs.dipilih).length; }); return; }
            A.lihatFoto({ id: x.id, judul: x.santri + ' · ' + x.kelompok, sub: A.hariTgl(x.tanggal) + ' · ' + x.waktu + ' WIB · ' + (x.tpa ? x.tpa + ', ' + x.desa : ''), ket: x.keterangan },
              admin ? { aksi: '<button class="btn garis kecil" style="color:#fff;border-color:#fff" data-pub>' + ik('pena') + esc(x.status_pub) + '</button><button class="btn kecil bahaya" data-hapus-foto>' + ik('sampah') + 'Hapus</button>', siap: function (m) { $('[data-pub]', m.el).onclick = function () { A.formStatusPub([x.id], null, x); }; $('[data-hapus-foto]', m.el).onclick = function () { m.tutup(); A.hapusFoto([x.id], x.santri + ' · ' + A.hariTgl(x.tanggal)); }; } } : null);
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
            (admin ? '<div class="kartu tumpuk"><h3>Ekspor data (CSV / Excel)</h3><div class="grid2">' + [['santri', 'Data santri'], ['pengguna', 'Data pembimbing'], ['lokasi', 'Data lokasi'], ['rekap', 'Rekap absensi'], ['dokumentasi', 'Rekap dokumentasi']].map(function (x) { return '<button class="btn garis kecil" data-ekspor="' + x[0] + '">' + ik('unduh') + x[1] + '</button>'; }).join('') + '</div><small class="redup">Berkas CSV bisa dibuka di Excel atau Google Sheets.</small></div>' : '') + '</div></div>';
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
          ctx.on('click', '[data-ekspor]', function (e, b) { UI.sibuk(b, true, 'Menyiapkan…'); A.API.panggil('adm.ekspor', App().pp({ jenis: b.dataset.ekspor })).then(function (r) { UI.sibuk(b, false); A.unduhCsv(r.nama + '_' + (Sesi.boot.hariIni || ''), r.head, r.rows); }).catch(function (er) { UI.sibuk(b, false); UI.galat(er); }); });
        });
      } });
  }
  halLaporan(PB, 'p/laporan');
  halLaporan(AD, 'a/laporan');
})(window);
