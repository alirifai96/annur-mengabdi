/* AN-NUR MENGABDI — libur.js
 * Tab "Libur TPA" di halaman Absensi (pembimbing & admin): tandai TPA libur
 * per tanggal. Santri TPA itu tidak wajib kirim foto dan hari libur tidak
 * dihitung dalam persentase kehadiran. */
(function (W) {
  'use strict';
  var A = W.AN, esc = A.esc, ik = A.ik, UI = A.UI, Q = A.Q, T = A.T, $ = A.$;
  var ALASAN_CEPAT = ['Libur nasional', 'Libur sekolah', 'Ustadz/ah TPA berhalangan', 'Kegiatan desa', 'Cuaca buruk'];

  A.formLibur = function (data, par, awal) {
    awal = awal || {};
    var hi = data.hariIni, mulai = data.mulai, selesai = data.selesai;
    var dflt = awal.tanggal || (hi < mulai ? mulai : hi > selesai ? selesai : hi);
    UI.modal({ judul: 'Tandai TPA libur', html: '<div class="tumpuk">' +
      '<div class="isian"><label>TPA yang libur <span class="wajib">*</span></label>' +
      (data.tpa.length > 5 ? '<input class="masukan" id="cariTpa" placeholder="Cari TPA / desa…" autocomplete="off" style="margin-bottom:6px">' : '') +
      '<div class="daftar-tpa" id="tpaList">' + data.tpa.map(function (t) {
        return '<label data-cari="' + esc((t.nama + ' ' + t.desa).toLowerCase()) + '"><input type="checkbox" value="' + t.id + '"' + (awal.lokasi_id === t.id ? ' checked' : '') + '><div class="isi"><b>' + esc(t.nama) + '</b><small>' + esc(t.desa ? 'Desa ' + t.desa : '') + ' · ' + t.santri + ' santri' + (t.kelompok ? ' · ' + esc(t.kelompok) : '') + '</small></div></label>';
      }).join('') + '</div></div>' +
      '<div class="grid2"><div class="isian"><label for="lDari">Dari tanggal</label><input type="date" class="masukan" id="lDari" value="' + esc(dflt) + '" min="' + esc(mulai) + '" max="' + esc(selesai) + '"></div>' +
      '<div class="isian"><label for="lSampai">Sampai tanggal</label><input type="date" class="masukan" id="lSampai" value="' + esc(dflt) + '" min="' + esc(mulai) + '" max="' + esc(selesai) + '"></div></div>' +
      '<div class="isian"><label for="lAlasan">Alasan libur <span class="wajib">*</span></label><input class="masukan" id="lAlasan" maxlength="120" placeholder="Contoh: Libur Natal" value="' + esc(awal.alasan || '') + '">' +
      '<div class="chips" style="margin-top:6px">' + ALASAN_CEPAT.map(function (a) { return '<button type="button" class="chip" data-al="' + esc(a) + '">' + esc(a) + '</button>'; }).join('') + '</div></div>' +
      '<div class="catatan libur">' + ik('info') + '<div>Santri di TPA ini <b>tidak wajib kirim foto</b> dan hari libur <b>tidak dihitung</b> dalam persentase. Foto yang tetap dikirim dihitung Hadir.</div></div></div>',
      kaki: '<button class="btn garis" data-tutup>Batal</button><button class="btn" id="simpanL">' + ik('kalender') + 'Simpan libur</button>',
      siap: function (m) {
        var cari = $('#cariTpa', m.el);
        if (cari) cari.oninput = function () { var q = cari.value.toLowerCase().trim(); A.$$('#tpaList label', m.el).forEach(function (l) { l.hidden = q && l.dataset.cari.indexOf(q) < 0; }); };
        A.$$('[data-al]', m.el).forEach(function (b) { b.onclick = function () { $('#lAlasan', m.el).value = b.dataset.al; }; });
        var dari = $('#lDari', m.el), sampai = $('#lSampai', m.el);
        dari.onchange = function () { if (!sampai.value || sampai.value < dari.value) sampai.value = dari.value; };
        $('#simpanL', m.el).onclick = function () {
          var ids = A.$$('#tpaList input:checked', m.el).map(function (x) { return x.value; }), al = $('#lAlasan', m.el).value.trim(), b = this;
          if (!ids.length) return UI.toast('Pilih minimal satu TPA.', 'peringatan');
          if (!dari.value) return UI.toast('Isi tanggal libur.', 'peringatan');
          if (!al) { $('#lAlasan', m.el).focus(); return UI.toast('Alasan libur wajib diisi.', 'peringatan'); }
          UI.sibuk(b, true, 'Menyimpan…');
          T('libur.simpan', par({ lokasi_ids: ids, dari: dari.value, sampai: sampai.value || dari.value, alasan: al })).then(function (r) {
            m.tutup(); UI.toast('Libur disimpan' + (r.santri ? ' · ' + r.santri + ' catatan santri ditandai Libur' : '') + '.'); A.Router.muatUlang();
          }).catch(function (e) { UI.sibuk(b, false); UI.galat(e); });
        };
      } });
  };

  /** Isi tab "Libur TPA" di halaman Absensi */
  A.halLibur = function (ctx, hs, peran, par, judulHal, judulPonsel) {
    return Q('libur.list', par({})).then(function (d) {
      if (ctx.basi()) return;
      var grup = {}; d.libur.forEach(function (l) { (grup[l.tanggal] = grup[l.tanggal] || []).push(l); });
      var tgl = Object.keys(grup).sort(function (a, b) { return a < b ? 1 : -1; });
      var akan = tgl.filter(function (t) { return t >= d.hariIni; }).reverse(), lalu = tgl.filter(function (t) { return t < d.hariIni; });
      var item = function (l) {
        return '<div class="libur-item' + (l.tanggal < d.hariIni ? ' lalu' : '') + '"><div class="isi"><b>' + esc(l.tpa) + (l.desa ? ' <span class="redup" style="font-weight:500">· ' + esc(l.desa) + '</span>' : '') + '</b><small>' + esc(l.alasan) + ' · ' + l.santri + ' santri' + (l.kirimFoto ? ' · ' + l.kirimFoto + ' tetap kirim foto' : '') + ' · oleh ' + esc(l.oleh || '-') + '</small></div>' +
          '<button class="btn ikon" data-hapus-libur="' + l.id + '" aria-label="Batalkan libur ' + esc(l.tpa) + ' ' + esc(l.tanggal) + '">' + ik('sampah') + '</button></div>';
      };
      var blok = function (daftar) { return daftar.map(function (t) { return '<div class="libur-tgl">' + esc(A.hariTgl(t)) + (t === d.hariIni ? ' · hari ini' : '') + '</div>' + grup[t].map(item).join(''); }).join(''); };
      ctx.el.innerHTML = (peran[0] === 'pembimbing' ? judulPonsel('Absensi', W.App.pilihKelHtml('pil-prog')) : '') +
        judulHal(peran[0] === 'pembimbing' ? 'Absensi Kelompok' : 'Monitoring Absensi', 'Libur TPA', peran[0] !== 'pembimbing' ? '<div class="baris">' + W.App.pilihKelHtml('pil-prog', true) + '</div>' : '') +
        '<div class="baris antara bungkus"><div class="segmen"><button data-tampil="harian">Harian</button><button data-tampil="rekap">Rekap</button><button data-tampil="libur" class="on">Libur TPA</button></div>' +
        '<button class="btn" id="tambahLibur"' + (d.tpa.length ? '' : ' disabled') + '>' + ik('plus') + 'Tandai TPA libur</button></div>' +
        '<div class="catatan libur">' + ik('info') + '<div>Pada hari libur, santri TPA tersebut <b>tidak wajib kirim foto</b> dan hari itu <b>tidak dihitung</b> dalam persentase kehadiran (sama seperti izin). Kalau santri tetap mengajar dan mengirim foto, dihitung <b>Hadir</b>.</div></div>' +
        (!d.tpa.length ? '<div class="kartu">' + UI.kosong('lokasi', 'Belum ada TPA', 'Santri bimbingan belum memilih lokasi TPA.') + '</div>'
          : !tgl.length ? '<div class="kartu">' + UI.kosong('kalender', 'Belum ada hari libur', 'Tandai TPA yang libur agar santrinya tidak tercatat tidak hadir.') + '</div>'
          : '<div class="kartu tumpuk">' + (akan.length ? '<h3 style="margin:0">Hari ini & akan datang</h3><div class="libur-grup">' + blok(akan) + '</div>' : '') +
            (lalu.length ? '<h3 style="margin:' + (akan.length ? '10px' : '0') + ' 0 0">Sudah lewat</h3><div class="libur-grup">' + blok(lalu) + '</div>' : '') + '</div>');
      ctx.on('click', '[data-tampil]', function (e, t) { hs.tampil = t.dataset.tampil; ctx.segar(); });
      ctx.on('click', '#tambahLibur', function () { A.formLibur(d, par); });
      ctx.on('click', '[data-hapus-libur]', function (e, b) {
        var l = d.libur.filter(function (x) { return x.id === b.dataset.hapusLibur; })[0];
        UI.konfirmasi({ judul: 'Batalkan libur?', pesan: '<b>' + esc(l.tpa) + '</b> · ' + esc(A.hariTgl(l.tanggal)) + '<br>Santri yang belum kirim foto pada tanggal itu akan kembali tercatat <b>Belum Mengirim</b>.', ya: 'Batalkan libur', bahaya: true }).then(function (ya) {
          if (!ya) return;
          T('libur.hapus', { id: l.id }).then(function () { UI.toast('Libur dibatalkan.'); A.Router.muatUlang(); }).catch(UI.galat);
        });
      });
    });
  };
})(window);
