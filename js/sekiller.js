/* ============================================================
   Şekiller: bir bölümün altına konan küçük çizimler.

   Ders dosyasında bölüme şöyle eklenir:
     sekil: { tur: 'merkez', baslik: '...', ... }

   Türler:
     merkez   bir fikir ortada, 2-4 dal etrafında
              { merkez: 'Bir âyet', dallar: ['Keşif', 'Delil', 'Meşrep'] }
     halka    iç içe halkalar (dıştan içe), ortada bir kelime
              { halkalar: ['Gökler', 'Canlılar', 'İnsan'], merkez: 'Rab' }
              Halka yazıları kısa olsun (içe doğru daha da kısa).
     akis     yukarıdan aşağıya adım adım zincir
              { adimlar: ['Önce', 'Sonra', 'En son'] }
     ikiyan   iki sütun, ortada isteğe bağlı perde
              { solBaslik: 'A', sagBaslik: 'B', satirlar: [['a1', 'b1'], ...], perde: 'Berzah' }
     basamak  yukarı çıkan basamaklar
              { basamaklar: [{ ad: 'Birinci', not: 'kısa not' }, ...] }
     cevre    resimli: ortada bir şey, etrafında 3-8 şey, oklar ortaya doğru
              { merkez: { simge: 'insan', ad: 'İnsan' }, cevre: [{ simge: 'gunes', ad: 'Güneş' }, ...] }
     yol      resimli: adımlar yan yana, sonra iki yola ayrılır
              { adimlar: [{ simge: 'ekmek', ad: 'Lokma' }, ...],
                dallar: [{ simge: 'saat', ad: 'Sadece tat', not: '...', ton: 'soluk' }, { ..., ton: 'parlak' }] }

   Her türde öğeler yazı yerine { ad, simge } olabilir (merkez, dallar, halkalar, adimlar, satır hücreleri;
   ikiyan'da solSimge/sagSimge; basamakta simge). Simgeler: SIMGE listesi (insan, gunes, bugday, inek, ari,
   yumurta, agac, su, ekmek, dil, saat, nur, kalp, hediye, soru, ruzgar, bulut, yagmur, toprak, fidan, kedi,
   kus, karinca, kiraz, koku, kamyon, dukkan, elma, asagi, yukari, bardak, evren, buyutec, kapi, kirik,
   seccade, elmas, komur, eller, kase, alev,
   konum, pencere, ayna, lamba, kalabalik, ev, kitap, ay, ucak, kep, tohum, cicek, bina, yaprak, kar, kirikdal). Yenisi gerekirse 24x24 çizgi çizimi olarak eklenir.
   Anlatımda (sekil.anlatim) bir öğenin adı geçince o öğe parlar.

   Her şekilde isteğe bağlı: baslik (üstte küçük başlık), alt (altta kısa not).
   Renkler stil.css'ten gelir, koyu temada kendiliğinden uyar.
   ============================================================ */

(function () {
  var R = window.RISALE;

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }

  // Yazıyı en çok n karakterlik satırlara böler
  function satirla(t, n) {
    var kelimeler = String(t).split(/\s+/), satirlar = [], k = '';
    kelimeler.forEach(function (w) {
      if (k && (k + ' ' + w).length > n) { satirlar.push(k); k = w; }
      else k = k ? k + ' ' + w : w;
    });
    if (k) satirlar.push(k);
    return satirlar;
  }

  // Ortalanmış çok satırlı SVG yazısı
  function yazi(satirlar, x, y, sinif, lh) {
    var ilk = y - (satirlar.length - 1) * lh / 2;
    return satirlar.map(function (s, i) {
      return '<text class="' + sinif + '" x="' + x + '" y="' + (ilk + i * lh).toFixed(1) + '">' + esc(s) + '</text>';
    }).join('');
  }

  // Anlatımda adı geçince öne çıkan parça (ses.js "sk-parla" sınıfını koyar)
  function gParca(ad, ic) { return '<g class="sk-parca" data-ad="' + esc(ad) + '">' + ic + '</g>'; }
  function hParca(ad) { return ' class="sk-parca" data-ad="' + esc(ad) + '"'; }

  function svg(w, h, ic, etiket) {
    return '<svg class="sk-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(etiket) + '" focusable="false">' + ic + '</svg>';
  }

  // Öğe yazı ya da { ad, simge } olabilir
  function ad(x) { return x && typeof x === 'object' ? (x.ad || '') : (x || ''); }
  function sim(x) { return x && typeof x === 'object' ? x.simge : null; }

  // ---------- merkez ----------
  function merkez(s) {
    var d = (s.dallar || []).slice(0, 4), n = d.length, m = s.merkez, simgeli = d.some(sim);
    var yerler = {
      2: [[170, 50], [170, 254]],
      3: [[170, 50], [88, 254], [252, 254]],
      4: [[88, 54], [252, 54], [88, 250], [252, 250]],
    }[n];
    if (!yerler) return '';
    var cx = 170, cy = 152, r = 48, W = 152, o = '';
    yerler.forEach(function (p) { o += '<line class="sk-cizgi" x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '"/>'; });
    o += gParca(ad(m), '<circle class="sk-merkez" cx="' + cx + '" cy="' + cy + '" r="' + r + '"/>' +
      (sim(m) ? simgeSvg(sim(m), cx, cy - 14, 1.4, 'sk-ikon-ic') + yazi(satirla(ad(m), 10), cx, cy + 18, 'sk-merkez-yazi', 15)
              : yazi(satirla(ad(m), 10), cx, cy, 'sk-merkez-yazi', 16)));
    yerler.forEach(function (p, i) {
      var sat = satirla(ad(d[i]), 17), ust = simgeli ? 30 : 0, h = sat.length * 17 + 18 + ust;
      o += gParca(ad(d[i]), '<rect class="sk-kutu" x="' + (p[0] - W / 2) + '" y="' + (p[1] - h / 2) + '" width="' + W + '" height="' + h + '" rx="10"/>' +
        (sim(d[i]) ? simgeSvg(sim(d[i]), p[0], p[1] - h / 2 + 22, 1.05) : '') + yazi(sat, p[0], p[1] + ust / 2, 'sk-yazi', 17));
    });
    return svg(340, 304, o, (s.baslik || '') + ': ' + ad(m) + ' → ' + d.map(ad).join(', '));
  }

  // ---------- halka ----------
  function halka(s) {
    var h = (s.halkalar || []).slice(0, 4), n = h.length, m = s.merkez;
    if (!n) return '';
    var cx = 170, cy = 156, dis = 150, ic = 46, adim = (dis - ic) / n, o = '', i, r;
    for (i = 0; i < n; i++) {
      r = dis - i * adim;
      var yy = cy - r + adim / 2, metin = ad(h[i]), gen = metin.length * 7.3, ik = sim(h[i]);
      o += gParca(metin, '<circle class="sk-halka" cx="' + cx + '" cy="' + cy + '" r="' + r.toFixed(1) + '" style="fill-opacity:' + (0.05 + 0.06 * i).toFixed(2) + '"/>' +
        (ik ? simgeSvg(ik, cx - gen / 2 - 4, yy, 0.72) + yazi([metin], cx + 10, yy, 'sk-yazi', 15) : yazi([metin], cx, yy, 'sk-yazi', 15)));
    }
    o += gParca(ad(m), '<circle class="sk-merkez" cx="' + cx + '" cy="' + cy + '" r="' + ic + '"/>' +
      (sim(m) ? simgeSvg(sim(m), cx, cy - 12, 1.25, 'sk-ikon-ic') + yazi(satirla(ad(m), 9), cx, cy + 17, 'sk-merkez-yazi', 15)
              : yazi(satirla(ad(m), 9), cx, cy, 'sk-merkez-yazi', 16)));
    return svg(340, 312, o, (s.baslik || '') + ': ' + h.map(ad).join(' içinde ') + ' içinde ' + ad(m));
  }

  // ---------- akış ----------
  function akis(s) {
    var a = s.adimlar || [];
    if (!a.length) return '';
    return '<ol class="sk-akis' + (a.some(sim) ? ' simgeli' : '') + '">' + a.map(function (x) {
      return '<li' + hParca(ad(x)) + '>' + (sim(x) ? simgeHtml(sim(x)) : '') + '<span>' + esc(ad(x)) + '</span></li>';
    }).join('') + '</ol>';
  }

  // ---------- iki yan ----------
  function hucre(x, etiket) {
    return '<' + etiket + hParca(ad(x)) + '>' + (sim(x) ? simgeHtml(sim(x)) : '') + '<span>' + esc(ad(x)) + '</span></' + etiket + '>';
  }
  function ikiyan(s) {
    var o = '<div class="sk-iy"><div class="sk-iy-bas">' +
      hucre(s.solSimge ? { ad: s.solBaslik, simge: s.solSimge } : s.solBaslik, 'b') +
      hucre(s.sagSimge ? { ad: s.sagBaslik, simge: s.sagSimge } : s.sagBaslik, 'b') + '</div>';
    (s.satirlar || []).forEach(function (r) {
      o += '<div class="sk-iy-satir">' + hucre(r[0], 'div') + hucre(r[1], 'div') + '</div>';
    });
    if (s.perde) o += '<div class="sk-iy-perde sk-parca" data-ad="' + esc(s.perde) + '">' + esc(s.perde) + '</div>';
    return o + '</div>';
  }

  // ---------- basamak ----------
  function basamak(s) {
    var b = s.basamaklar || [];
    if (!b.length) return '';
    return '<ol class="sk-bas">' + b.map(function (x, i) {
      return '<li' + hParca(x.ad + ' ' + (x.not || '')) + ' style="--h:' + (64 + i * 38 + (x.simge ? 34 : 0)) + 'px">' + (x.simge ? simgeHtml(x.simge) : '') +
        '<span class="sk-bas-ad">' + esc(x.ad) + '</span>' + (x.not ? '<small>' + esc(x.not) + '</small>' : '') + '</li>';
    }).join('') + '</ol>';
  }

  // ---------- resimli türler için simgeler (24x24, çizgi) ----------
  var SIMGE = {
    insan: '<circle cx="12" cy="7" r="3.3"/><path d="M5.5 20.5c.7-4.3 3.2-6.6 6.5-6.6s5.8 2.3 6.5 6.6"/>',
    gunes: '<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>',
    bugday: '<path d="M12 21V7"/><path d="M12 9c-2.2-.2-3.3-1.6-3.3-3.6 2.1.2 3.3 1.5 3.3 3.6zm0 0c2.2-.2 3.3-1.6 3.3-3.6-2.1.2-3.3 1.5-3.3 3.6zM12 13.2c-2.2-.2-3.3-1.6-3.3-3.6 2.1.2 3.3 1.5 3.3 3.6zm0 0c2.2-.2 3.3-1.6 3.3-3.6-2.1.2-3.3 1.5-3.3 3.6zM12 17.4c-2.2-.2-3.3-1.6-3.3-3.6 2.1.2 3.3 1.5 3.3 3.6zm0 0c2.2-.2 3.3-1.6 3.3-3.6-2.1.2-3.3 1.5-3.3 3.6zM12 7c0-1.6.4-2.8 1-3.8"/>',
    inek: '<path d="M7.2 8.6C7.6 6.6 9.5 5.4 12 5.4s4.4 1.2 4.8 3.2l.4 5.4c.2 2.9-2.2 5.4-5.2 5.4s-5.4-2.5-5.2-5.4z"/><path d="M7.4 8.8 3.6 8c.3 1.7 1.7 2.7 3.6 2.6M16.6 8.8l3.8-.8c-.3 1.7-1.7 2.7-3.6 2.6M9 5.8c-.7-1.3-.6-2.4.2-3.2M15 5.8c.7-1.3.6-2.4-.2-3.2"/><ellipse cx="12" cy="15.6" rx="3.1" ry="2.1"/><path d="M10.8 15.4h.01M13.2 15.4h.01M9.8 10.6h.01M14.2 10.6h.01"/>',
    ari: '<ellipse cx="12" cy="14.5" rx="3.6" ry="4.8"/><path d="M8.6 13.2h6.8M8.9 16.2h6.2M12 9.7V8.4"/><ellipse cx="8.4" cy="8.2" rx="3" ry="2" transform="rotate(-25 8.4 8.2)"/><ellipse cx="15.6" cy="8.2" rx="3" ry="2" transform="rotate(25 15.6 8.2)"/><path d="M12 19.3v1.6"/>',
    yumurta: '<path d="M12 3.4c3.1 0 5.6 4.6 5.6 9.1a5.6 5.6 0 0 1-11.2 0c0-4.5 2.5-9.1 5.6-9.1z"/><path d="M9.6 13.6c.2 1.4 1 2.4 2.2 2.8"/>',
    agac: '<path d="M12 21v-6.5"/><path d="M12 3c-3.4 0-6 2.5-6 5.6 0 3.2 2.6 5.6 6 5.6s6-2.4 6-5.6C18 5.5 15.4 3 12 3z"/><path d="M12 14.5 9.6 12M12 13l2.4-2"/><path d="M9 21h6"/>',
    su: '<path d="M12 3.5c3.1 3.9 5.6 7.2 5.6 10.2a5.6 5.6 0 0 1-11.2 0c0-3 2.5-6.3 5.6-10.2z"/><path d="M9.4 14.2c.2 1.5 1.1 2.5 2.4 2.8"/>',
    ekmek: '<path d="M4 11.4C4 8.2 7.6 6 12 6s8 2.2 8 5.4V17a1.8 1.8 0 0 1-1.8 1.8H5.8A1.8 1.8 0 0 1 4 17z"/><path d="M8.4 10.2l-.9 2.2M12.2 9.6l-.9 2.4M16 10.2l-.9 2.2"/>',
    dil: '<path d="M3.8 10.2c2.6-1.6 13.8-1.6 16.4 0-1.5 4.3-4.6 6.6-8.2 6.6s-6.7-2.3-8.2-6.6z"/><path d="M9.2 12.4c0 2.4 1.2 4.1 2.8 4.1s2.8-1.7 2.8-4.1c-1.8-.5-3.8-.5-5.6 0zM12 12.4v2.2"/>',
    saat: '<circle cx="12" cy="12" r="8.2"/><path d="M12 7.4V12l3 2"/>',
    nur: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3.4M12 17.8v3.4M2.8 12h3.4M17.8 12h3.4M5.6 5.6l2.4 2.4M16 16l2.4 2.4M5.6 18.4 8 16M16 8l2.4-2.4"/>',
    kalp: '<path d="M12 20s-7.2-4.5-7.2-10.1A4.1 4.1 0 0 1 12 7.3a4.1 4.1 0 0 1 7.2 2.6C19.2 15.5 12 20 12 20z"/>',
    hediye: '<rect x="4" y="10" width="16" height="10" rx="1.2"/><path d="M3 7h18v3H3zM12 7v13M12 7c-1.6-3.1-5.2-3.1-4.7-.6.3 1.3 3.2.6 4.7.6zm0 0c1.6-3.1 5.2-3.1 4.7-.6-.3 1.3-3.2.6-4.7.6z"/>',
    soru: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 0 1 4.9.7c0 1.7-2.5 2.1-2.5 3.7M12 16.6v.01"/>',
    ruzgar: '<path d="M3 9h11a2.5 2.5 0 1 0-2.5-2.5M3 13h15a2.5 2.5 0 1 1-2.5 2.5M3 17h8"/>',
    bulut: '<path d="M7 16.5h9.6a3.6 3.6 0 0 0 .4-7.2A5.2 5.2 0 0 0 7 10.6a3 3 0 0 0 0 5.9z"/>',
    yagmur: '<path d="M7 13.5h9.6a3.6 3.6 0 0 0 .4-7.2A5.2 5.2 0 0 0 7 7.6a3 3 0 0 0 0 5.9z"/><path d="M8.5 16.5l-1 2.4M12.5 16.5l-1 2.4M16.5 16.5l-1 2.4"/>',
    toprak: '<path d="M3 18.5c2.5-5 5.5-7.5 9-7.5s6.5 2.5 9 7.5z"/><path d="M8 16h.01M12 14.3h.01M15.6 16.2h.01M2.5 21h19"/>',
    fidan: '<path d="M12 21v-8"/><path d="M12 13c-.3-3.2-2.6-5.2-6-5.2.2 3.2 2.6 5.2 6 5.2zm0-2c.3-3.6 2.8-5.8 6.6-5.8-.2 3.6-2.8 5.8-6.6 5.8z"/><path d="M8 21h8"/>',
    kedi: '<path d="M5 9.5V4.5l4 3.2c1.9-.6 4.1-.6 6 0l4-3.2v5c1 1.3 1.5 2.8 1.5 4.3 0 3.9-3.8 6.7-8.5 6.7s-8.5-2.8-8.5-6.7c0-1.5.5-3 1.5-4.3z"/><path d="M9 12.5h.01M15 12.5h.01M12 14.6v1.1M10.5 16.2c.9.6 2.1.6 3 0"/>',
    kus: '<path d="M4 14c2.2 0 3.3-1.4 4-3.2C9 8 11 6.5 13.7 6.5c2.1 0 3.6 1 4.3 2.5l2.5.9-2.3 1c-.2 4.5-3.6 7.6-8 7.6-2.4 0-4.6-1.3-6.2-4.5z"/><path d="M15.6 9.2h.01M9.5 18.5l-.8 2.5M12.5 18.4v2.6"/>',
    karinca: '<circle cx="5.8" cy="12" r="2.2"/><ellipse cx="11" cy="12" rx="2.3" ry="1.7"/><ellipse cx="17.2" cy="12" rx="3.4" ry="2.5"/><path d="M4.6 10.1 3.2 7.2M6.9 10l.9-2.8M9.6 13.4l-1.8 3.6M11 13.7v3.8M12.4 13.4l1.8 3.6M9.6 10.6 7.8 7M12.4 10.6l1.8-3.6"/>',
    kiraz: '<circle cx="7.8" cy="16.5" r="3.4"/><circle cx="16.2" cy="17" r="3.4"/><path d="M8.6 13.2C9.5 9 11.5 6 15 4M15.6 13.6C15.3 9.5 15.2 7 15 4M15 4c1.8-.6 3.6-.2 5 1-1.8 1-3.6 1.2-5-1z"/>',
    koku: '<path d="M3.5 12h17a8.5 8.5 0 0 1-17 0z"/><path d="M8 20.4h8M9 3.5c-1 1.2-1 2.4 0 3.6s1 2.4 0 3.4M12.5 3c-1 1.2-1 2.4 0 3.6s1 2.4 0 3.4M16 3.5c-1 1.2-1 2.4 0 3.6s1 2.4 0 3.4"/>',
    kamyon: '<path d="M2.5 6.5h11v9.5h-11zM13.5 9.5h4l3.5 3.5v3h-7.5z"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    dukkan: '<path d="M4 10v10h16V10M3 5.5h18l-1.5 4.5H4.5z"/><path d="M3 10c1.5 1.4 3 1.4 4.5 0 1.5 1.4 3 1.4 4.5 0 1.5 1.4 3 1.4 4.5 0 1.5 1.4 3 1.4 4.5 0M10 20v-5h4v5"/>',
    elma: '<path d="M12 7.5c-1.4-1-3.8-1.4-5.5 0C4.4 9.2 4.6 13 6 15.8c1.2 2.4 3 4.4 4.6 4.4.7 0 1-.4 1.4-.4s.7.4 1.4.4c1.6 0 3.4-2 4.6-4.4 1.4-2.8 1.6-6.6-.5-8.3-1.7-1.4-4.1-1-5.5 0z"/><path d="M12 7.5c0-1.8.6-3 1.8-4M12.8 5.5c1.4-1.5 3.2-1.6 4.4-.8-1 1.4-2.9 1.6-4.4.8z"/>',
    asagi: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v8.5M8.3 12.6 12 16.3l3.7-3.7"/>',
    yukari: '<circle cx="12" cy="12" r="8.5"/><path d="M12 16.5V8M8.3 11.4 12 7.7l3.7 3.7"/>',
    bardak: '<path d="M6 4h12l-1.6 15.2a1.8 1.8 0 0 1-1.8 1.6H9.4a1.8 1.8 0 0 1-1.8-1.6z"/><path d="M6.7 10.5c1.8-.9 3.6-.9 5.3 0s3.5.9 5.3 0"/>',
    evren: '<circle cx="12" cy="12" r="5.2"/><ellipse cx="12" cy="12" rx="10" ry="3.4" transform="rotate(-20 12 12)"/><path d="M4 4.5h.01M19.5 5h.01M18 19.5h.01"/>',
    buyutec: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M8 10.5a2.5 2.5 0 0 1 2.5-2.5"/>',
    kapi: '<path d="M6 21V4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21M4 21h16"/><path d="M14.5 12.5h.01"/>',
    kirik: '<path d="M12 20s-7.2-4.5-7.2-10.1A4.1 4.1 0 0 1 12 7.3a4.1 4.1 0 0 1 7.2 2.6C19.2 15.5 12 20 12 20z"/><path d="M12 7.3 10.6 11l2.6 2-1.6 3.4"/>',
    seccade: '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M8.5 17.5v-7a3.5 3.5 0 0 1 7 0v7zM5 5.5h14"/>',
    elmas: '<path d="M6.5 4h11L21 9l-9 11L3 9z"/><path d="M3 9h18M9.5 4 8 9l4 11 4-11-1.5-5"/>',
    komur: '<path d="M5 16.5 7 9.5l5-3.5 5.5 2.5 2 6.5-3.5 4.5H8.5z"/><path d="M7 9.5l5 3 5.5-4.5M12 12.5l-3.5 7.5M12 12.5l7.5 2"/>',
    eller: '<path d="M4 13.5V8.8a1.3 1.3 0 0 1 2.6 0v3.4M6.6 12.2V7.5a1.3 1.3 0 0 1 2.6 0v4.7M9.2 12V8.5a1.3 1.3 0 0 1 2.6.1V16c0 2.6-2 4.5-4.4 4.5h-.6A4.3 4.3 0 0 1 4 16.4v-2.9"/><path d="M20 13.5V8.8a1.3 1.3 0 0 0-2.6 0v3.4M17.4 12.2V7.5a1.3 1.3 0 0 0-2.6 0v4.7M14.8 12V8.5a1.3 1.3 0 0 0-2.6.1V16c0 2.6 2 4.5 4.4 4.5h.6a4.3 4.3 0 0 0 2.8-4.1v-2.9"/>',
    kase: '<path d="M3.5 11h17a8.5 8.5 0 0 1-17 0z"/><path d="M8.5 20.5h7"/>',
    alev: '<path d="M12 21c-3.9 0-6.5-2.6-6.5-6 0-3.8 3.3-5.5 3.8-9.5 2.3 1.4 3.4 3.6 3.2 6 .9-.4 1.6-1.4 1.8-2.8 1.9 1.5 4.2 3.7 4.2 6.5 0 3.3-2.6 5.8-6.5 5.8z"/><path d="M12 21c-1.5 0-2.6-1-2.6-2.5 0-1.6 1.3-2.4 1.8-3.8 1.2.9 3.2 2.1 3.2 3.9 0 1.4-1.1 2.4-2.4 2.4z"/>',
    konum: '<path d="M12 21s-6-5.6-6-10.6a6 6 0 0 1 12 0C18 15.4 12 21 12 21z"/><circle cx="12" cy="10.4" r="2.2"/>',
    pencere: '<rect x="4.5" y="3.5" width="15" height="17" rx="1.2"/><path d="M12 3.5v17M4.5 12h15"/>',
    ayna: '<ellipse cx="12" cy="9.5" rx="5.6" ry="6.5"/><path d="M12 16v4.5M9.4 20.5h5.2M9.4 8.4l2.6-2.4M9.8 11.6l4.6-4.2"/>',
    lamba: '<path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V17h5.2v-1.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/><path d="M9.4 20h5.2M10.6 13.4 12 10.8l1.4 2.6"/>',
    kalabalik: '<circle cx="12" cy="7" r="2.6"/><path d="M7.6 19.5c.5-3.6 2.2-5.6 4.4-5.6s3.9 2 4.4 5.6"/><circle cx="5.4" cy="9.6" r="2"/><path d="M2.4 18.6c.3-2.6 1.4-4.2 3.2-4.4"/><circle cx="18.6" cy="9.6" r="2"/><path d="M21.6 18.6c-.3-2.6-1.4-4.2-3.2-4.4"/>',
    ev: '<path d="M3.5 11.2 12 4l8.5 7.2"/><path d="M5.6 9.6V20h12.8V9.6"/><path d="M10 20v-5.4h4V20"/>',
    kitap: '<path d="M12 6.6C10 5.1 7 4.6 3.5 5.1v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5v-13c-3.5-.5-6.5 0-8.5 1.5z"/><path d="M12 6.6v13"/>',
    ay: '<path d="M19 14.6A7.6 7.6 0 1 1 9.4 5a6.2 6.2 0 0 0 9.6 9.6z"/><path d="M17 3.6v2.6M15.7 4.9h2.6"/>',
    ucak: '<path d="M21.5 12c0-.8-.7-1.4-1.5-1.4h-5.6L10 3.5H8l2.1 7.1H5.4L3.6 8.2H2.2l.9 3.8-.9 3.8h1.4l1.8-2.4h4.7L8 20.5h2l4.4-7.1H20c.8 0 1.5-.6 1.5-1.4z"/>',
    kep: '<path d="M2.5 9.6 12 5.2l9.5 4.4L12 14z"/><path d="M6.6 11.7v4.2c1.4 1.5 3.4 2.3 5.4 2.3s4-.8 5.4-2.3v-4.2M21.5 9.6v5.2"/>',
    tohum: '<path d="M8.6 4.8c3.2-1.2 6.8.6 8 4.2.7 2 .2 3.4 1.1 5.2 1 2.1-.4 4.7-3.2 5.3-3.5.7-7.4-1.6-8.6-5.6C4.7 10.2 5.8 5.8 8.6 4.8z"/><path d="M10.2 7.6c-1.7 2.2-1.5 5.6.7 7.8"/>',
    cicek: '<path d="M12 21v-8.2"/><path d="M12 12.8c-3.2 0-5.4-2.4-5.4-5.7V4.4l2.8 2L12 3.4l2.6 3 2.8-2v2.7c0 3.3-2.2 5.7-5.4 5.7z"/><path d="M12 18.2c-1.5-2.1-3.4-2.9-5.4-2.7.4 2 2.6 3.2 5.4 2.7zm0 0c1.5-2.1 3.4-2.9 5.4-2.7-.4 2-2.6 3.2-5.4 2.7z"/>',
    bina: '<path d="M5 21V4.5h9V21M14 9h5v12M3 21h18"/><path d="M8 8h3M8 11.5h3M8 15h3M16.5 12.5h.01M16.5 16h.01"/>',
    yaprak: '<path d="M5 19C5 10.6 10.6 5 19.5 4.5 19 13.4 13.4 19 5 19z"/><path d="M5 19c3.4-4.4 7-8 11-11"/>',
    kar: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M9.8 4.6 12 6.4l2.2-1.8M9.8 19.4 12 17.6l2.2 1.8M4.4 10.2l2.7.6.6-2.7M19.6 13.8l-2.7-.6-.6 2.7M4.4 13.8l2.7-.6.6 2.7M19.6 10.2l-2.7.6-.6-2.7"/>',
    kirikdal: '<path d="M5 21V3"/><path d="M5 12.6 11 9.4"/><path d="M12.6 8.8l1.4 1.8-1.1 1.1 5.8 5.6"/><path d="M6.8 10.4c.6-1.4 2-2.1 3.4-1.7M15.2 13.4c.6-1.1 1.8-1.5 2.9-1"/><path d="M14.5 4.5h.01M18.5 6.5h.01M9.5 4.6h.01M19.6 3h.01"/>'
  };
  function simgeSvg(ad, x, y, olcek, sinif) {
    var ic = SIMGE[ad];
    if (!ic) return '';
    return '<g class="' + (sinif || 'sk-ikon') + '" transform="translate(' + (x - 12 * olcek).toFixed(1) + ' ' + (y - 12 * olcek).toFixed(1) + ') scale(' + olcek + ')">' + ic + '</g>';
  }
  function simgeHtml(ad) {
    return SIMGE[ad] ? '<svg class="sk-simge" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + SIMGE[ad] + '</svg>' : '';
  }

  // ---------- çevre: ortada bir şey, etrafındakiler ona hizmet eder ----------
  var okSayac = 0;
  function cevre(s) {
    var c = (s.cevre || []).slice(0, 8), n = c.length, m = s.merkez || {};
    if (n < 3) return '';
    var cx = 170, cy = 172, R = 120, r = 30, rm = 48, id = 'sk-ok-' + (++okSayac), o = '';
    o += '<defs><marker id="' + id + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" class="sk-ok-uc"/></marker></defs>';
    c.forEach(function (x, i) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / n, ca = Math.cos(a), sa = Math.sin(a);
      o += '<line class="sk-ok" x1="' + (cx + ca * (R - r - 6)).toFixed(1) + '" y1="' + (cy + sa * (R - r - 6)).toFixed(1) +
        '" x2="' + (cx + ca * (rm + 8)).toFixed(1) + '" y2="' + (cy + sa * (rm + 8)).toFixed(1) + '" marker-end="url(#' + id + ')"/>';
    });
    // uzun ad iki satıra bölünür, simge biraz yukarı ve küçük olur
    var ms = satirla(m.ad || '', 10);
    o += gParca(m.ad, '<circle class="sk-merkez" cx="' + cx + '" cy="' + cy + '" r="' + rm + '"/>' +
      (ms.length > 1 ? simgeSvg(m.simge, cx, cy - 17, 1.3, 'sk-ikon-ic') + yazi(ms, cx, cy + 16, 'sk-merkez-yazi', 15)
                     : simgeSvg(m.simge, cx, cy - 10, 1.6, 'sk-ikon-ic') + yazi(ms, cx, cy + 24, 'sk-merkez-yazi', 16)));
    c.forEach(function (x, i) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / n, px = cx + Math.cos(a) * R, py = cy + Math.sin(a) * R;
      o += gParca(x.ad, '<circle class="sk-dugum" cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="' + r + '"/>' + simgeSvg(x.simge, px, py, 1.45) +
        yazi([x.ad], px, Math.sin(a) < -0.7 ? py - r - 9 : py + r + 12, 'sk-yazi sk-yazi-kucuk', 15));   // üstteki düğümün adı üstte: ok yazının üstünden geçmesin
    });
    return svg(340, 344, o, (s.baslik || '') + ': ' + c.map(function (x) { return x.ad; }).join(', ') + ' → ' + (m.ad || ''));
  }

  // ---------- yol: adımlar, sonra iki yol ----------
  function yol(s) {
    var a = s.adimlar || [], d = (s.dallar || []).slice(0, 2);
    if (!a.length || d.length < 2) return '';
    return '<div class="sk-yol">' +
      '<ol class="sk-yol-adim">' + a.map(function (x) { return '<li' + hParca(x.ad) + '>' + simgeHtml(x.simge) + '<b>' + esc(x.ad) + '</b></li>'; }).join('') + '</ol>' +
      '<div class="sk-yol-catal" aria-hidden="true"></div>' +
      '<div class="sk-yol-dallar">' + d.map(function (x) {
        return '<div class="sk-dal sk-parca ' + (x.ton === 'parlak' ? 'parlak' : 'soluk') + '" data-ad="' + esc(x.ad + ' ' + (x.not || '')) + '">' + simgeHtml(x.simge) + '<b>' + esc(x.ad) + '</b>' + (x.not ? '<small>' + esc(x.not) + '</small>' : '') + '</div>';
      }).join('') + '</div></div>';
  }

  var turler = { merkez: merkez, halka: halka, akis: akis, ikiyan: ikiyan, basamak: basamak, cevre: cevre, yol: yol };

  R.sekil = {
    ciz: function (s) {
      var f = s && turler[s.tur];
      if (!f) return '';
      var ic = f(s);
      if (!ic) return '';
      return '<figure class="sekil sekil-' + esc(s.tur) + '">' +
        (s.baslik ? '<figcaption><span class="etiket">Şekil</span>' + esc(s.baslik) + '</figcaption>' : '') +
        ic + (s.alt ? '<p class="sk-alt">' + esc(s.alt) + '</p>' : '') + '</figure>';
    },
  };
})();
