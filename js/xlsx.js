/* AN-NUR MENGABDI — xlsx.js
 * Penulis berkas Excel (.xlsx) mini tanpa pustaka luar: beberapa lembar,
 * judul, kepala tabel berwarna, filter, baris kepala dibekukan, lebar
 * kolom otomatis, angka tetap angka, dan tautan bisa diklik. */
(function (W) {
  'use strict';
  var A = W.AN;
  var enc = new TextEncoder();
  var CRC = (function () { var t = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u) { var c = 0xFFFFFFFF; for (var i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  /** ZIP tanpa kompresi (metode "store") — cukup untuk .xlsx */
  function zip(berkas) {
    var bagian = [], pusat = [], pos = 0;
    var u16 = function (v) { return [v & 255, (v >>> 8) & 255]; }, u32 = function (v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; };
    berkas.forEach(function (f) {
      var nama = enc.encode(f.nama), isi = typeof f.isi === 'string' ? enc.encode(f.isi) : f.isi, c = crc32(isi);
      var kepala = [].concat([0x50, 0x4B, 3, 4], u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(c), u32(isi.length), u32(isi.length), u16(nama.length), u16(0));
      bagian.push(new Uint8Array(kepala), nama, isi);
      pusat.push(new Uint8Array([].concat([0x50, 0x4B, 1, 2], u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(c), u32(isi.length), u32(isi.length), u16(nama.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(pos))), nama);
      pos += kepala.length + nama.length + isi.length;
    });
    var ukPusat = pusat.reduce(function (s, x) { return s + x.length; }, 0);
    var akhir = new Uint8Array([].concat([0x50, 0x4B, 5, 6], u16(0), u16(0), u16(berkas.length), u16(berkas.length), u32(ukPusat), u32(pos), u16(0)));
    return new Blob(bagian.concat(pusat, [akhir]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  function x(s) { return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function kol(i) { var s = ''; i++; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
  function namaLembar(n) { return String(n).replace(/[\\\/\?\*\[\]:]/g, '-').slice(0, 31); }

  /* Gaya: 0 biasa · 1 judul · 2 info · 3 kepala · 4 sel · 5 angka · 6 persen · 7 tautan · 8 sel belang · 9 angka belang · 10 persen belang · 11 tautan belang */
  var GAYA = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<fonts count="5"><font><sz val="10"/><name val="Calibri"/></font><font><b/><sz val="14"/><color rgb="FF0F766E"/><name val="Calibri"/></font><font><sz val="9"/><color rgb="FF64748B"/><name val="Calibri"/></font><font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><u/><sz val="10"/><color rgb="FF0F766E"/><name val="Calibri"/></font></fonts>' +
    '<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0F766E"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF0FDFA"/></patternFill></fill></fills>' +
    '<borders count="2"><border/><border><left style="thin"><color rgb="FFD7E3E1"/></left><right style="thin"><color rgb="FFD7E3E1"/></right><top style="thin"><color rgb="FFD7E3E1"/></top><bottom style="thin"><color rgb="FFD7E3E1"/></bottom></border></borders>' +
    '<cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="12">' +
    '<xf/><xf fontId="1" applyFont="1"/><xf fontId="2" applyFont="1"/>' +
    '<xf fontId="3" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>' +
    '<xf borderId="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>' +
    '<xf borderId="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top"/></xf>' +
    '<xf numFmtId="0" borderId="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top"/></xf>' +
    '<xf fontId="4" borderId="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="top"/></xf>' +
    '<xf fillId="3" borderId="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>' +
    '<xf fillId="3" borderId="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top"/></xf>' +
    '<xf fillId="3" borderId="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top"/></xf>' +
    '<xf fontId="4" fillId="3" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="top"/></xf>' +
    '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';

  function lembar(sh, info) {
    var head = sh.head, rows = sh.rows || [], nk = head.length, angka = {}, persen = {}, tautan = {}, rel = [];
    (sh.angka || []).forEach(function (i) { angka[i] = 1; }); (sh.persen || []).forEach(function (i) { persen[i] = 1; }); (sh.tautan || []).forEach(function (i) { tautan[i] = 1; });
    var lebar = head.map(function (h) { return Math.min(40, Math.max(6, String(h).length + 2)); });
    rows.forEach(function (r) { r.forEach(function (v, i) { var n = String(v == null ? '' : v).length + 2; if (tautan[i]) n = 22; if (n > lebar[i]) lebar[i] = Math.min(i === 0 ? 6 : 48, n); }); });
    if (angka[0] !== undefined) lebar[0] = 5;
    var sel = function (r, c, v, gaya) {
      var ref = kol(c) + r;
      if (v === '' || v == null) return '<c r="' + ref + '" s="' + gaya + '"/>';
      if (typeof v === 'number' && isFinite(v)) return '<c r="' + ref + '" s="' + gaya + '"><v>' + v + '</v></c>';
      return '<c r="' + ref + '" s="' + gaya + '" t="inlineStr"><is><t xml:space="preserve">' + x(v) + '</t></is></c>';
    };
    var KP = 5, xml = [];
    xml.push('<row r="1" ht="22" customHeight="1">' + sel(1, 0, sh.judul || sh.nama, 1) + '</row>');
    xml.push('<row r="2">' + sel(2, 0, info.lembaga.nama + (info.lembaga.alamat ? ' · ' + info.lembaga.alamat : ''), 2) + '</row>');
    xml.push('<row r="3">' + sel(3, 0, info.program + ' (' + info.periode + ') · ' + info.cakupan + ' · ' + rows.length + ' baris', 2) + '</row>');
    xml.push('<row r="4">' + sel(4, 0, 'Diekspor ' + info.dicetak + ' oleh ' + info.oleh + ' dari aplikasi AN-NUR MENGABDI', 2) + '</row>');
    xml.push('<row r="' + KP + '" ht="30" customHeight="1">' + head.map(function (h, c) { return sel(KP, c, h, 3); }).join('') + '</row>');
    rows.forEach(function (r, i) {
      var rr = KP + 1 + i, b = i % 2 ? 4 : 0, cells = '';
      for (var c = 0; c < nk; c++) {
        var v = r[c], g = tautan[c] && v ? 7 : angka[c] || persen[c] ? 5 : 4; if (b) g = { 7: 11, 5: 9, 4: 8 }[g];
        if (tautan[c] && v) { rel.push(v); cells += sel(rr, c, 'Buka peta', g); }
        else cells += sel(rr, c, v, g);
      }
      xml.push('<row r="' + rr + '">' + cells + '</row>');
    });
    var akhir = KP + Math.max(1, rows.length), links = '', relXml = null, li = 0;
    if (rel.length) {
      var lk = []; rows.forEach(function (r, i) { (sh.tautan || []).forEach(function (c) { if (r[c]) { li++; lk.push('<hyperlink ref="' + kol(c) + (KP + 1 + i) + '" r:id="rId' + li + '"/>'); } }); });
      links = '<hyperlinks>' + lk.join('') + '</hyperlinks>';
      relXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + rel.map(function (u, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="' + x(u) + '" TargetMode="External"/>'; }).join('') + '</Relationships>';
    }
    var isi = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>' +
      '<sheetViews><sheetView workbookViewId="0"><pane xSplit="2" ySplit="' + KP + '" topLeftCell="C' + (KP + 1) + '" activePane="bottomRight" state="frozen"/></sheetView></sheetViews>' +
      '<cols>' + lebar.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols>' +
      '<sheetData>' + xml.join('') + '</sheetData><autoFilter ref="A' + KP + ':' + kol(nk - 1) + akhir + '"/>' + links +
      '<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup orientation="landscape" paperSize="9" fitToWidth="1" fitToHeight="0"/></worksheet>';
    return { isi: isi, rel: relXml, filter: 'A' + KP + ':' + kol(nk - 1) + akhir };
  }

  /** data: { info, nama, sheets:[{nama, judul, head, rows, angka, persen, tautan}] } */
  A.unduhXlsx = function (data, namaFile) {
    var sh = data.sheets.map(function (s) { return lembar(s, data.info); });
    var f = [
      { nama: '[Content_Types].xml', isi: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
        sh.map(function (s, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>' },
      { nama: '_rels/.rels', isi: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>' },
      { nama: 'docProps/core.xml', isi: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>' + x(namaFile) + '</dc:title><dc:creator>AN-NUR MENGABDI</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">' + new Date().toISOString().slice(0, 19) + 'Z</dcterms:created></cp:coreProperties>' },
      { nama: 'xl/workbook.xml', isi: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' +
        data.sheets.map(function (s, i) { return '<sheet name="' + x(namaLembar(s.nama)) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets><definedNames>' +
        sh.map(function (s, i) { return '<definedName name="_xlnm._FilterDatabase" localSheetId="' + i + '" hidden="1">\'' + x(namaLembar(data.sheets[i].nama)) + '\'!' + s.filter.split(':').map(function (r) { return r.replace(/([A-Z]+)(\d+)/, '$$$1$$$2'); }).join(':') + '</definedName>'; }).join('') + '</definedNames></workbook>' },
      { nama: 'xl/_rels/workbook.xml.rels', isi: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        sh.map(function (s, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') +
        '<Relationship Id="rId' + (sh.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
      { nama: 'xl/styles.xml', isi: GAYA }
    ];
    sh.forEach(function (s, i) { f.push({ nama: 'xl/worksheets/sheet' + (i + 1) + '.xml', isi: s.isi }); if (s.rel) f.push({ nama: 'xl/worksheets/_rels/sheet' + (i + 1) + '.xml.rels', isi: s.rel }); });
    var blob = zip(f), url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = namaFile + '.xlsx'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 8000);
    return blob;
  };

  /** Ambil data dari server lalu unduh Excel */
  A.eksporExcel = function (jenis, param, btn) {
    var UI = A.UI; if (btn) UI.sibuk(btn, true, 'Menyiapkan…');
    return A.API.panggil('ekspor.data', Object.assign({ jenis: jenis }, param || {})).then(function (d) {
      if (btn) UI.sibuk(btn, false);
      var tgl = String(d.info.dicetak || '').slice(0, 10), cak = String(d.info.cakupan || '').replace(/^Kelompok /, '').replace(/[^\w]+/g, '_').slice(0, 40);
      A.unduhXlsx(d, d.nama + '_' + cak + '_' + tgl);
      UI.toast('Excel diunduh · ' + d.sheets[0].rows.length + ' baris.');
    }).catch(function (e) { if (btn) UI.sibuk(btn, false); UI.galat(e); });
  };
})(window);
