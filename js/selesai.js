/* AN-NUR MENGABDI — selesai.js
 * Form "Selesai lebih awal": santri yang berhenti mengabdi lebih dulu karena
 * kegiatan lain. Hari setelahnya tidak dihitung dalam persentase. */
(function (W) {
  'use strict';
  var A = W.AN, esc = A.esc, ik = A.ik, UI = A.UI, Q = A.Q, T = A.T, $ = A.$;
  var ALASAN = ['Mengikuti lomba', 'Ujian sekolah', 'Kegiatan pondok', 'Sakit', 'Keperluan keluarga'];
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  A.formSelesai = function (s) {
    var hi = (A.Sesi.boot && A.Sesi.boot.hariIni) || iso(new Date()), mulai = s.programMulai, akhir = s.programSelesai;
    var maks = akhir ? iso(new Date(new Date(akhir + 'T00:00:00').getTime() - 864e5)) : '';
    var dflt = s.selesai ? s.selesai.tanggal : (hi < mulai ? mulai : hi > maks ? maks : hi);
    Q('staf.santri', W.App.pp({ kelompok_id: s.kelompok_id })).then(function (d) {
      var teman = (d.santri || []).filter(function (x) { return x.id !== s.id; });
      UI.modal({ judul: s.selesai ? 'Ubah selesai lebih awal' : 'Selesai mengabdi lebih awal', html: '<div class="tumpuk">' +
        '<div class="isian"><label for="sTgl">Hari terakhir mengabdi</label><input type="date" class="masukan" id="sTgl" value="' + esc(dflt) + '" min="' + esc(mulai) + '" max="' + esc(maks) + '"><small class="redup">Hari setelah tanggal ini tidak dihitung. Program berakhir ' + esc(A.hariTgl(akhir)) + '.</small></div>' +
        '<div class="isian"><label for="sAl">Alasan <span class="wajib">*</span></label><input class="masukan" id="sAl" maxlength="120" placeholder="Contoh: Mengikuti lomba MTQ" value="' + esc(s.selesai ? s.selesai.alasan || '' : '') + '"><div class="chips" style="margin-top:6px">' + ALASAN.map(function (a) { return '<button type="button" class="chip" data-al="' + esc(a) + '">' + esc(a) + '</button>'; }).join('') + '</div></div>' +
        (teman.length && !s.selesai ? '<details class="isian"><summary style="cursor:pointer;font-weight:600">Terapkan juga ke santri lain di kelompok ini</summary><div class="daftar-tpa" id="sTeman" style="margin-top:8px">' + teman.map(function (x) { return '<label><input type="checkbox" value="' + x.id + '"><div class="isi"><b>' + esc(x.nama) + '</b><small>' + esc(x.tpa || 'Lokasi belum diisi') + '</small></div></label>'; }).join('') + '</div></details>' : '') +
        '<div class="catatan selesai">' + ik('info') + '<div>Santri tidak lagi diminta kirim foto, tidak masuk daftar "belum kirim", persentasenya dihitung <b>sampai hari terakhir</b>, dan sertifikat memakai masa pengabdiannya sendiri.</div></div></div>',
        kaki: (s.selesai ? '<button class="btn hantu" style="color:#DC2626" id="sBatal">Batalkan</button>' : '<button class="btn garis" data-tutup>Batal</button>') + '<button class="btn" id="sSimpan">' + ik('cek') + 'Simpan</button>',
        siap: function (m) {
          A.$$('[data-al]', m.el).forEach(function (b) { b.onclick = function () { $('#sAl', m.el).value = b.dataset.al; }; });
          $('#sSimpan', m.el).onclick = function () {
            var tgl = $('#sTgl', m.el).value, al = $('#sAl', m.el).value.trim(), b = this;
            if (!tgl) return UI.toast('Isi hari terakhir mengabdi.', 'peringatan');
            if (!al) { $('#sAl', m.el).focus(); return UI.toast('Alasan wajib diisi.', 'peringatan'); }
            var ids = [s.id].concat(A.$$('#sTeman input:checked', m.el).map(function (x) { return x.value; }));
            UI.sibuk(b, true, 'Menyimpan…');
            T('santri.selesai', { santri_ids: ids, tanggal: tgl, alasan: al }).then(function () { m.tutup(); UI.toast(ids.length > 1 ? ids.length + ' santri ditandai selesai.' : 'Disimpan.'); A.Router.muatUlang(); })
              .catch(function (e) { UI.sibuk(b, false); UI.galat(e); });
          };
          var bt = $('#sBatal', m.el);
          if (bt) bt.onclick = function () {
            UI.sibuk(bt, true);
            T('santri.selesai', { santri_ids: [s.id], batal: true }).then(function () { m.tutup(); UI.toast('Dibatalkan. Santri kembali aktif mengabdi.'); A.Router.muatUlang(); })
              .catch(function (e) { UI.sibuk(bt, false); UI.galat(e); });
          };
        } });
    }).catch(UI.galat);
  };
})(window);
