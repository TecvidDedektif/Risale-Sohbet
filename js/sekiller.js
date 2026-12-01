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

   Resimli türlerde kullanılabilen simgeler: SIMGE listesine bakın (insan, gunes, bugday, inek, ari,
   yumurta, agac, su, ekmek, dil, saat, nur, kalp, hediye). Yenisi gerekirse 24x24 çizgi çizimi olarak eklenir.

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

  // ---------- merkez ----------
  function merkez(s) {
    var d = (s.dallar || []).slice(0, 4), n = d.length;
    var yerler = {
      2: [[170, 46], [170, 254]],
      3: [[170, 46], [88, 254], [252, 254]],
      4: [[88, 50], [252, 50], [88, 250], [252, 250]],
    }[n];
    if (!yerler) return '';
    var cx = 170, cy = 150, r = 46, W = 152, o = '';
    yerler.forEach(function (p) { o += '<line class="sk-cizgi" x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '"/>'; });
    o += gParca(s.merkez, '<circle class="sk-merkez" cx="' + cx + '" cy="' + cy + '" r="' + r + '"/>' + yazi(satirla(s.merkez || '', 10), cx, cy, 'sk-merkez-yazi', 16));
    yerler.forEach(function (p, i) {
      var sat = satirla(d[i], 17), h = sat.length * 17 + 18;
      o += gParca(d[i], '<rect class="sk-kutu" x="' + (p[0] - W / 2) + '" y="' + (p[1] - h / 2) + '" width="' + W + '" height="' + h + '" rx="10"/>' + yazi(sat, p[0], p[1], 'sk-yazi', 17));
    });
    return svg(340, 300, o, (s.baslik || '') + ': ' + (s.merkez || '') + ' → ' + d.join(', '));
  }

  // ---------- halka ----------
  function halka(s) {
    var h = (s.halkalar || []).slice(0, 4), n = h.length;
    if (!n) return '';
    var cx = 170, cy = 156, dis = 150, ic = 46, adim = (dis - ic) / n, o = '', i, r;
    for (i = 0; i < n; i++) {
      r = dis - i * adim;
      o += gParca(h[i], '<circle class="sk-halka" cx="' + cx + '" cy="' + cy + '" r="' + r.toFixed(1) + '" style="fill-opacity:' + (0.05 + 0.06 * i).toFixed(2) + '"/>' +
        yazi([h[i]], cx, cy - r + adim / 2, 'sk-yazi', 15));
    }
    o += gParca(s.merkez, '<circle class="sk-merkez" cx="' + cx + '" cy="' + cy + '" r="' + ic + '"/>' + yazi(satirla(s.merkez || '', 9), cx, cy, 'sk-merkez-yazi', 16));
    return svg(340, 312, o, (s.baslik || '') + ': ' + h.join(' içinde ') + ' içinde ' + (s.merkez || ''));
  }

  // ---------- akış ----------
  function akis(s) {
    var a = s.adimlar || [];
    if (!a.length) return '';
    return '<ol class="sk-akis">' + a.map(function (x) { return '<li' + hParca(x) + '>' + esc(x) + '</li>'; }).join('') + '</ol>';
  }

  // ---------- iki yan ----------
  function ikiyan(s) {
    var o = '<div class="sk-iy"><div class="sk-iy-bas"><b' + hParca(s.solBaslik) + '>' + esc(s.solBaslik || '') + '</b><b' + hParca(s.sagBaslik) + '>' + esc(s.sagBaslik || '') + '</b></div>';
    (s.satirlar || []).forEach(function (r) {
      o += '<div class="sk-iy-satir"><span' + hParca(r[0]) + '>' + esc(r[0]) + '</span><span' + hParca(r[1]) + '>' + esc(r[1]) + '</span></div>';
    });
    if (s.perde) o += '<div class="sk-iy-perde sk-parca" data-ad="' + esc(s.perde) + '">' + esc(s.perde) + '</div>';
    return o + '</div>';
  }

  // ---------- basamak ----------
  function basamak(s) {
    var b = s.basamaklar || [];
    if (!b.length) return '';
    return '<ol class="sk-bas">' + b.map(function (x, i) {
      return '<li' + hParca(x.ad + ' ' + (x.not || '')) + ' style="--h:' + (64 + i * 38) + 'px"><span class="sk-bas-ad">' + esc(x.ad) + '</span>' + (x.not ? '<small>' + esc(x.not) + '</small>' : '') + '</li>';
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
    hediye: '<rect x="4" y="10" width="16" height="10" rx="1.2"/><path d="M3 7h18v3H3zM12 7v13M12 7c-1.6-3.1-5.2-3.1-4.7-.6.3 1.3 3.2.6 4.7.6zm0 0c1.6-3.1 5.2-3.1 4.7-.6-.3 1.3-3.2.6-4.7.6z"/>'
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
    o += gParca(m.ad, '<circle class="sk-merkez" cx="' + cx + '" cy="' + cy + '" r="' + rm + '"/>' + simgeSvg(m.simge, cx, cy - 10, 1.6, 'sk-ikon-ic') +
      yazi([m.ad || ''], cx, cy + 24, 'sk-merkez-yazi', 16));
    c.forEach(function (x, i) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / n, px = cx + Math.cos(a) * R, py = cy + Math.sin(a) * R;
      o += gParca(x.ad, '<circle class="sk-dugum" cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="' + r + '"/>' + simgeSvg(x.simge, px, py, 1.45) +
        yazi([x.ad], px, py + r + 12, 'sk-yazi sk-yazi-kucuk', 15));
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
