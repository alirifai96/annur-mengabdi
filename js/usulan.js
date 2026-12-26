/* AN-NUR MENGABDI — usulan.js
 * Santri memperbaiki penulisan data TPA/TPQ; pembimbing (atau admin) menyetujui. */
(function (W) {
  'use strict';
  var A = W.AN, esc = A.esc, ik = A.ik, UI = A.UI, Q = A.Q, T = A.T, $ = A.$;
  var LABEL = { nama_tpa: 'Nama TPA/TPQ', desa: 'Desa', pengelola: 'Pengelola', hp_pengelola: 'HP pengelola' };
  function beda(u) { return Object.keys(u.baru || {}).map(function (k) { return '<div class="usul-baris"><small>' + LABEL[k] + '</small><span class="usul-lama">' + esc(u.lama[k] || '(kosong)') + '</span>' + ik('kanan') + '<b>' + esc(u.baru[k] || '(kosong)') + '</b></div>'; }).join(''); }

  /** Status usulan di Profil santri */
  A.statusUsulLokasi = function (u, lok) {
    if (!u) return '';
    if (u.status === 'menunggu') return '<div class="catatan emas">' + ik('jam') + '<div><b>Perbaikan menunggu persetujuan pembimbing</b>' + Object.keys(u.baru || {}).map(function (k) { return '<div class="kecil" style="margin-top:3px">' + LABEL[k] + ': <s>' + esc(u.lama[k] || '(kosong)') + '</s> → <b>' + esc(u.baru[k] || '(kosong)') + '</b></div>'; }).join('') + '</div></div>';
    if (u.status === 'ditolak') return '<div class="catatan merah">' + ik('awas') + '<div><b>Usulan perbaikan ditolak</b>' + (u.oleh ? ' oleh ' + esc(u.oleh) : '') + '<br>' + esc(u.catatan || '') + '</div></div>';
    return '';
  };

  /** Form santri */
  A.formPerbaikiLokasi = function (l, u) {
    var langsung = l.status === 'diajukan' && l.diajukan_oleh === ((A.Sesi.me || {}).id);
    UI.modal({ judul: 'Perbaiki data TPA/TPQ', html: '<form id="fUsul" class="tumpuk">' +
      '<div class="isian"><label for="uNama">Nama TPA/TPQ</label><input class="masukan" id="uNama" name="nama_tpa" value="' + esc(l.nama_tpa || '') + '" required></div>' +
      '<div class="isian"><label for="uDesa">Desa</label><input class="masukan" id="uDesa" name="desa" value="' + esc(l.desa || '') + '" required></div>' +
      '<div class="grid2"><div class="isian"><label for="uPeng">Pengelola</label><input class="masukan" id="uPeng" name="pengelola" value="' + esc(l.pengelola || '') + '"></div>' +
      '<div class="isian"><label for="uHp">HP pengelola</label><input class="masukan" id="uHp" name="hp_pengelola" inputmode="tel" value="' + esc(l.hp_pengelola || '') + '"></div></div>' +
      (langsung ? '' : '<div class="isian"><label for="uAl">Keterangan (opsional)</label><input class="masukan" id="uAl" name="alasan" maxlength="150" placeholder="Contoh: salah ketik nama"></div>') +
      '<div class="catatan ' + (langsung ? 'hijau' : 'emas') + '">' + ik('info') + '<div>' + (langsung ? 'Lokasi ini ajuan Anda dan belum diperiksa admin, jadi perbaikan <b>langsung berlaku</b>.' : 'Perbaikan akan <b>diperiksa pembimbing</b> dulu karena lokasi ini sudah disetujui dan bisa dipakai santri lain.' + (u && u.status === 'menunggu' ? ' Usulan sebelumnya yang masih menunggu akan diganti.' : '')) + '</div></div></form>',
      kaki: '<button class="btn garis" data-tutup>Batal</button><button class="btn" id="kirimUsul">' + ik('cek') + (langsung ? 'Simpan' : 'Kirim ke pembimbing') + '</button>',
      siap: function (m) {
        $('#kirimUsul', m.el).onclick = function () {
          var b = this, f = {}; A.$$('#fUsul input', m.el).forEach(function (el) { f[el.name] = el.value.trim(); }); UI.sibuk(b, true, 'Mengirim…');
          T('lokasi.usulPerbaikan', f).then(function (r) { m.tutup(); UI.toast(r.langsung ? 'Data TPA diperbaiki.' : 'Usulan terkirim ke pembimbing.'); A.Router.muatUlang(); })
            .catch(function (e) { UI.sibuk(b, false); UI.galat(e); });
        };
      } });
  };

  /** Halaman persetujuan untuk pembimbing & admin */
  function halaman(peran, id, kembali) {
    A.Router.daftar(id, { peran: [peran], judul: 'Usulan Perbaikan TPA', kerangka: 'kartu',
      render: function (ctx) {
        var hs = A.HST[id] = A.HST[id] || { semua: false };
        return Q('lokasi.usulan', hs.semua ? { semua: 1 } : {}).then(function (d) {
          if (ctx.basi()) return;
          var list = d.usulan;
          ctx.el.innerHTML = '<div class="judul-hal"><div class="baris"><a class="btn ikon" href="#/' + kembali + '" aria-label="Kembali">' + ik('kiri') + '</a><div><h2>Usulan Perbaikan Data TPA/TPQ</h2><p>Santri memperbaiki penulisan nama TPA, desa, atau pengelola</p></div></div></div>' +
            '<div class="segmen" style="margin-bottom:12px"><button data-s="0" class="' + (hs.semua ? '' : 'on') + '">Menunggu</button><button data-s="1" class="' + (hs.semua ? 'on' : '') + '">Semua</button></div>' +
            (list.length ? '<div class="tumpuk">' + list.map(function (u) {
              return '<div class="kartu tumpuk usul-kartu"><div class="baris antara"><div><b>' + esc(u.sekarang.nama_tpa || '-') + '</b><div class="kecil redup">Diusulkan ' + esc(u.santri) + ' · ' + esc(u.kelompok) + ' · ' + esc(String(u.diajukan || '').slice(0, 16)) + '</div></div>' +
                (u.status === 'menunggu' ? '<span class="lencana l-emas">Menunggu</span>' : u.status === 'disetujui' ? '<span class="lencana l-hadir">Disetujui</span>' : '<span class="lencana l-alpa">Ditolak</span>') + '</div>' +
                '<div class="usul-beda">' + beda(u) + '</div>' + (u.alasan ? '<div class="kecil">Keterangan: ' + esc(u.alasan) + '</div>' : '') +
                (u.santriLain ? '<div class="catatan emas">' + ik('info') + '<div>TPA ini juga dipilih <b>' + u.santriLain + ' santri lain</b>. Perubahan berlaku untuk semuanya.</div></div>' : '') +
                (u.status === 'menunggu' ? '<div class="baris" style="gap:8px;justify-content:flex-end"><button class="btn hantu kecil" style="color:#DC2626" data-tolak="' + u.id + '">Tolak</button><button class="btn kecil" data-setuju="' + u.id + '">' + ik('cek') + 'Setujui</button></div>'
                  : '<div class="kecil redup">' + (u.status === 'disetujui' ? 'Disetujui' : 'Ditolak') + (u.oleh ? ' oleh ' + esc(u.oleh) : '') + (u.catatan ? ' · ' + esc(u.catatan) : '') + '</div>') + '</div>';
            }).join('') + '</div>' : '<div class="kartu">' + UI.kosong('cek', hs.semua ? 'Belum ada usulan' : 'Tidak ada usulan yang menunggu', 'Usulan perbaikan dari santri akan muncul di sini.') + '</div>');
          ctx.on('click', '[data-s]', function (e, b) { hs.semua = b.dataset.s === '1'; ctx.segar(); });
          ctx.on('click', '[data-setuju]', function (e, b) {
            UI.sibuk(b, true); T('lokasi.usulan.putus', { id: b.dataset.setuju, setuju: true }).then(function () { kurangiBadge(); UI.toast('Disetujui · data TPA diperbarui.'); A.Router.muatUlang(); }).catch(function (er) { UI.sibuk(b, false); UI.galat(er); });
          });
          ctx.on('click', '[data-tolak]', function (e, b) {
            var uid = b.dataset.tolak;
            UI.modal({ judul: 'Tolak usulan?', html: '<div class="isian"><label for="cTolak">Alasan (dilihat santri)</label><input class="masukan" id="cTolak" maxlength="150" placeholder="Contoh: nama sudah benar"></div>', kaki: '<button class="btn garis" data-tutup>Batal</button><button class="btn bahaya" id="okTolak">Tolak</button>',
              siap: function (m) { $('#okTolak', m.el).onclick = function () { var c = $('#cTolak', m.el).value.trim(), bb = this; if (!c) return UI.toast('Tulis alasannya.', 'peringatan'); UI.sibuk(bb, true);
                T('lokasi.usulan.putus', { id: uid, setuju: false, catatan: c }).then(function () { m.tutup(); kurangiBadge(); UI.toast('Usulan ditolak.'); A.Router.muatUlang(); }).catch(function (er) { UI.sibuk(bb, false); UI.galat(er); }); }; } });
          });
        });
      } });
  }
  function kurangiBadge() { var bd = (A.Sesi.boot || {}).badge; if (bd && bd.usulanLokasi) bd.usulanLokasi--; }
  halaman('pembimbing', 'p/usulan-lokasi', 'p/beranda');
  halaman('admin', 'a/usulan-lokasi', 'a/lokasi');
})(window);
