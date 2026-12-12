/* ============================================================
   Risale Sohbet: uygulama

   Ders dosyaları (dersler/ klasörü) RISALE.dersEkle(...) ile eklenir.
   Ortak kelimeler dersler/lugat.js içinde RISALE.lugatEkle(...) ile.

   Adresler:
     #/                    ana sayfa
     #/<ders>              ders sayfası      (#/<ders>/3 = 3. bölüme git)
     #/lugat               bütün kelimeler
     #/tekrar              kelime tekrarı
     #/ara                 arama
   ============================================================ */

window.RISALE = {
  dersler: {},
  sira: [],
  ekLugat: {},
  dersEkle: function (d) { this.dersler[d.id] = d; },
  liste: function (l) { this.sira = l; },
  lugatEkle: function (o) { Object.assign(this.ekLugat, o); },
};

(function () {
  var R = window.RISALE;
  var ust = document.getElementById('ust');
  var govde = document.getElementById('govde');
  var cubuk = document.getElementById('cubuk');
  var sohbetCik = document.getElementById('sohbet-cik');
  var hatalar = [];

  // =========================================================
  // 1. Yardımcılar
  // =========================================================
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }

  // Arapça harfleri ayrı yazı tipiyle göster
  // Dersin "okunus" haritası: Arapça ibarenin hemen ardından Latin harfli okunuşu (sesli okunmaz, takipte atlanır)
  var okunusH = {};
  function arapca(html) {
    return html.replace(/([؀-ۿ][؀-ۿً-ٰٟ\s]*[؀-ۿً-ٰٟ])/g, function (_, a) {
      var o = okunusH[a.replace(/\s+/g, '')];
      return '<span class="ar" lang="ar">' + a + '</span>' + (o ? '<span class="ar-okunus">' + esc(o) + '</span>' : '');
    });
  }

  // Aramada ve lügatte harf farkları önemsiz olsun: "Şühedâ" = "suheda"
  function sade(s) {
    return String(s).toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[‑‐–-]/g, '-').replace(/[’'`]/g, "'");
  }

  // Bir anlamın hangi kelimeye ait olduğunu bulur: "… merâtib‑i hayat" -> "merâtib‑i hayat"
  // İzafetli kelimeleri (‑i, ‑ı, ‑u, ‑ü ile bağlananlar) birlikte alır.
  // "tecerrüt ile", "ihsân eder" gibi yerlerde yardımcı kelime tek başına alınmaz, önceki kelimeyle birlikte alınır.
  // Anlamda " ve " varsa "şerâit ve emârâtla" gibi iki kelime birlikte alınır.
  var YARDIMCI = /^(ile|ed(er|eriz|ip|erek|ilir|iliyor|iyor|ilmiş|en|ecek|eceği)|et(miş|mek|ti)|ol(ur|unur|an|anlar|arak|up|uyor|uyorlar|mak|muş|duğu))$/;
  function terimBul(onceki, anlam) {
    var t = onceki.replace(/\s+$/, '').split(/\s+/);
    var temizle = function (w) { return w.replace(/^[“"'(«]+|[,;:.!?”"'»)]+$/g, ''); };
    function kelimeAl() {
      var w = temizle(t.pop() || '');
      while (t.length && /[‑-](i|ı|u|ü|yi|yı|yu|yü)$/.test(temizle(t[t.length - 1]))) w = temizle(t.pop()) + ' ' + w;
      return w;
    }
    var son = kelimeAl();
    if (t.length && YARDIMCI.test(son.toLocaleLowerCase('tr'))) son = kelimeAl() + ' ' + son;
    if (t.length > 1 && temizle(t[t.length - 1]) === 've' && / ve /.test(anlam || '')) { t.pop(); son = kelimeAl() + ' ve ' + son; }
    return son;
  }

  // =========================================================
  // 2. Lügat: bütün derslerdeki (( )) anlamlarından kendiliğinden oluşur
  // =========================================================
  var lugat = {};   // sade(terim) -> { terim, anlam, yerler: [{ders, bolum}] }

  function lugatKur() {
    Object.keys(R.ekLugat).forEach(function (terim) {
      lugat[sade(terim)] = { terim: terim, anlam: R.ekLugat[terim], yerler: [] };
    });
    R.sira.forEach(function (id) {
      var d = R.dersler[id];
      if (!d) return;
      d.bolumler.forEach(function (b, bi) {
        (b.metin || []).forEach(function (p) {
          var re = /\(\((.*?)\)\)/g, m;
          while ((m = re.exec(p))) {
            var anlam = m[1].replace(/^~\s*/, '');          // ((~anlam)): sayfada gizli, lügatte var
            var terim = terimBul(p.slice(0, m.index).replace(/\(\(.*?\)\)/g, ''), anlam);
            if (!terim || /[؀-ۿ]/.test(terim)) continue;   // Arapça satırlar lügate girmez
            var k = sade(terim);
            if (!lugat[k]) lugat[k] = { terim: terim, anlam: '', yerler: [] };
            if (anlam && !lugat[k].anlam) lugat[k].anlam = anlam;
            if (!lugat[k].yerler.some(function (y) { return y.ders === id && y.bolum === bi; })) lugat[k].yerler.push({ ders: id, bolum: bi });
          }
        });
      });
    });
  }

  // "kelime ((anlamı))"  ->  kelime <span class="anlam">(anlamı)</span>
  // "kelime (())"        ->  anlamı lügatten getirir
  // "kelime ((~anlamı))" ->  sayfada görünmez, sesli okumada okunmaz; lügatte ve kartlarda yine vardır
  function metinCiz(s, yer) {
    var cikti = '', son = 0, re = /\(\((.*?)\)\)/g, m;
    while ((m = re.exec(s))) {
      if (m[1].charAt(0) === '~') { cikti += esc(s.slice(son, m.index).replace(/\s+$/, '')); son = re.lastIndex; continue; }
      cikti += esc(s.slice(son, m.index));
      var anlam = m[1];
      if (!anlam) {
        var terim = terimBul(s.slice(0, m.index).replace(/\(\(.*?\)\)/g, ''));
        var kayit = lugat[sade(terim)];
        anlam = kayit && kayit.anlam;
        var h = yer + ': "' + terim + '" lügatte yok, anlamını (( )) içine yaz.';
        if (!anlam && hatalar.indexOf(h) === -1) hatalar.push(h);
      }
      if (anlam) cikti += '<span class="anlam">(' + esc(anlam) + ')</span>';
      son = re.lastIndex;
    }
    return kaynakSatiri(arapca(cikti + esc(s.slice(son))));
  }

  // Paragraf sonundaki (Kaynak: …) küçük bir satır olur; sesli okunmaz, kelime takibine girmez
  function kaynakSatiri(html) {
    return html.replace(/\s*\((Kaynak: [^()]*)\)/g, '<span class="kaynak-satir">$1</span>');
  }

  // Paylaşım ve arama için düz metin
  function duzMetin(s) {
    s = s.replace(/\s*\(\(~.*?\)\)/g, '');
    return s.replace(/\(\((.*?)\)\)/g, function (_, a, i) {
      if (a) return '(' + a + ')';
      var k = lugat[sade(terimBul(s.slice(0, i).replace(/\(\(.*?\)\)/g, '')))];
      return k && k.anlam ? '(' + k.anlam + ')' : '';
    }).replace(/\s+\)/g, ')');
  }

  // =========================================================
  // 3. Ayarlar ve notlar: sadece bu telefonda saklanır
  // =========================================================
  function oku(anahtar, varsayilan) {
    try { return Object.assign(varsayilan, JSON.parse(localStorage.getItem(anahtar) || '{}')); } catch (e) { return varsayilan; }
  }
  function yaz(anahtar, deger) { try { localStorage.setItem(anahtar, JSON.stringify(deger)); return true; } catch (e) { return false; } }

  var ayar = oku('risale-ayar', { anlam: true, aciklama: true, ornek: true, boyut: 19 });
  var notlar = oku('risale-notlar', {});   // "ders:bölüm:paragraf" -> not

  function ayarUygula() {
    ['anlam', 'aciklama', 'ornek'].forEach(function (k) {
      document.body.classList.toggle(k + '-gizli', !ayar[k]);
      var d = cubuk.querySelector('[data-anahtar="' + k + '"]');
      if (d) d.setAttribute('aria-pressed', String(ayar[k]));
    });
    var boyut = ayar.boyut + (document.body.classList.contains('sohbet') ? 5 : 0);
    document.documentElement.style.setProperty('--boyut', boyut + 'px');
  }

  cubuk.addEventListener('click', function (e) {
    var d = e.target.closest('button');
    if (!d) return;
    if (d.dataset.anahtar) ayar[d.dataset.anahtar] = !ayar[d.dataset.anahtar];
    if (d.dataset.boyut) ayar.boyut = Math.max(15, Math.min(28, ayar.boyut + Number(d.dataset.boyut)));
    yaz('risale-ayar', ayar);
    ayarUygula();
  });

  // =========================================================
  // 4. Sohbet modu: sadece metin, büyük yazı, ekran kararmaz
  // =========================================================
  var ekranKilidi = null;
  function ekranAcikKalsin() {
    if (!document.body.classList.contains('sohbet') || !('wakeLock' in navigator)) return;
    navigator.wakeLock.request('screen').then(function (k) { ekranKilidi = k; }).catch(function () {});
  }
  function sohbetModu(acik) {
    document.body.classList.toggle('sohbet', acik);
    sohbetCik.hidden = !acik;
    if (acik) ekranAcikKalsin();
    else if (ekranKilidi) { ekranKilidi.release().catch(function () {}); ekranKilidi = null; }
    ayarUygula();
  }
  // Telefon kilitlenip açılınca ekran kilidi düşer, yeniden iste
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') ekranAcikKalsin(); });
  sohbetCik.addEventListener('click', function () { sohbetModu(false); });

  // =========================================================
  // 4b. Kilitli ders
  // Ders dosyasında  kilit: { kod: '…', not: '…' }  varsa ders, kodu bilen açana kadar kapalı durur.
  // Kod bir kez girilince o telefonda açık kalır. Dersi herkese açmak için ders dosyasındaki kilit satırını sil.
  // Yeni kod: araclar/kilit_kodu.js 1234 yirmi-sekizinci-mektup-5
  // (Site herkese açık; bu kilit meraklıya bir perdedir, kasa değildir.)
  // =========================================================
  function kilitOzeti(id, kod) {   // cyrb53
    var s = 'risale-kilit|' + id + '|' + kod, h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }
  var acikKilitler = oku('risale-kilit', {});
  function kilitVar(d) { return !!(d && d.kilit && d.kilit.kod); }
  function kilitli(d) { return kilitVar(d) && acikKilitler[d.id] !== d.kilit.kod; }
  var KILIT_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7"/><circle cx="12" cy="15.3" r="1.3"/></svg>';

  function kilitSayfasi(d) {
    document.title = d.baslik + ' · Risale Sohbet';
    ustCiz('<a class="geri" href="#/">‹ Dersler</a>');
    cubuk.hidden = true;
    govde.innerHTML = '<div class="ana kilit-sayfa"><div class="kilit-kart">' +
      '<div class="kilit-ikon">' + KILIT_SVG + '</div>' +
      '<small>' + esc(d.kitap) + '</small><h1>' + esc(d.baslik) + '</h1>' +
      '<p class="kilit-not">' + esc(d.kilit.not || 'Bu ders şimdilik kilitli.') + '</p>' +
      '<form class="kilit-form" id="kilit-form" autocomplete="off" novalidate>' +
        '<label for="kilit-kod">Kodu biliyorsan gir</label>' +
        '<div class="kilit-alan"><div class="kilit-kutular" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' +
        '<input id="kilit-kod" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" spellcheck="false" aria-describedby="kilit-durum"></div>' +
        '<p class="kilit-durum" id="kilit-durum" role="status"></p>' +
      '</form>' +
      '<a class="dugme" href="#/">Öteki derslere dön</a></div></div>';
    var kutu = document.getElementById('kilit-kod'), durum = document.getElementById('kilit-durum'),
        kutular = govde.querySelectorAll('.kilit-kutular i'), form = document.getElementById('kilit-form');
    function ciz() {
      for (var i = 0; i < 4; i++) {
        kutular[i].classList.toggle('dolu', i < kutu.value.length);
        kutular[i].classList.toggle('sirada', i === kutu.value.length && document.activeElement === kutu);
      }
    }
    kutu.addEventListener('input', function () {
      kutu.value = kutu.value.replace(/\D/g, '').slice(0, 4);
      durum.textContent = '';
      form.classList.remove('yanlis');
      ciz();
      if (kutu.value.length < 4) return;
      if (kilitOzeti(d.id, kutu.value) === d.kilit.kod) {
        acikKilitler[d.id] = d.kilit.kod;
        yaz('risale-kilit', acikKilitler);
        form.classList.add('dogru');
        durum.textContent = 'Kilit açıldı. Hayırlı çalışmalar.';
        kutu.blur();
        setTimeout(function () { acikDers = null; yonlendir(); }, 450);
      } else {
        void form.offsetWidth;
        form.classList.add('yanlis');
        durum.textContent = 'Kod tutmadı. Mecit kardeşe sor, belki söyler.';
        setTimeout(function () { kutu.value = ''; ciz(); }, 500);
      }
    });
    kutu.addEventListener('focus', ciz);
    kutu.addEventListener('blur', ciz);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    ciz();
  }

  function tekrarKilitle(d) {
    delete acikKilitler[d.id];
    yaz('risale-kilit', acikKilitler);
    acikDers = null;
    location.hash = '#/';
  }

  // =========================================================
  // 5. Sayfalar
  // =========================================================
  var SIMGE = {
    ara: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.5 15.5 20 20"/>',
    lugat: '<path d="M12 6.6C9.6 5 7 4.6 4 5.4v12.4c3-.8 5.6-.4 8 1.2 2.4-1.6 5-2 8-1.2V5.4c-3-.8-5.6-.4-8 1.2zM12 6.6V19"/>',
    tekrar: '<rect x="6.5" y="3.8" width="11" height="14.5" rx="2"/><path d="M4 7.5v10.2A2.6 2.6 0 0 0 6.6 20.3h8.9"/>',
    oyun: '<rect x="4" y="4" width="16" height="16" rx="2.2"/><path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16"/><path d="M9.3 4h5.4v5.3H9.3z" fill="currentColor" stroke="none" opacity=".35"/>'
  };
  function simge(ad) { return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + SIMGE[ad] + '</svg>'; }
  // Marka: cilt yeşili üstünde varak yıldız
  var MARKA_SVG = '<svg class="marka-isaret" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><rect width="32" height="32" rx="8"/>' +
    '<path d="M16 6.5l2.8 2.8h3.9v3.9l2.8 2.8-2.8 2.8v3.9h-3.9L16 25.5l-2.8-2.8H9.3v-3.9L6.5 16l2.8-2.8V9.3h3.9z"/><circle cx="16" cy="16" r="2.2"/></svg>';
  function ustCiz(sol) {
    var hash = location.hash;
    function bag(h, ad, yazi) {
      var simdi = hash.indexOf(h) === 0 ? ' aria-current="page"' : '';
      return '<a href="' + h + '"' + simdi + '>' + simge(ad) + '<span>' + yazi + '</span></a>';
    }
    ust.innerHTML = '<div class="kap">' + sol +
      '<nav class="ust-baglanti" aria-label="Sayfalar">' +
      bag('#/ara', 'ara', 'Ara') + bag('#/lugat', 'lugat', 'Lügat') + bag('#/tekrar', 'tekrar', 'Tekrar') + (R.oyun ? bag('#/oyun', 'oyun', 'Oyun') : '') + '</nav></div>';
  }
  function hataKutusu() {
    return hatalar.length ? '<div class="hata"><b>Ders dosyalarında düzeltilecek yerler:</b><br>' + hatalar.map(esc).join('<br>') + '</div>' : '';
  }

  // ---------- Ana sayfa ----------
  function dakika(sn) { return sn ? Math.max(1, Math.round(sn / 60)) + ' dk dinleme' : ''; }

  function anaSayfa() {
    document.title = 'Risale Sohbet';
    ustCiz('<a class="marka" href="#/">' + MARKA_SVG + '<span>Risale Sohbet</span></a>');
    cubuk.hidden = true;
    var acik = R.sira.filter(function (id) { return R.dersler[id] && !kilitli(R.dersler[id]); });
    var son = oku('risale-son', {}), sonD = son.id && R.dersler[son.id] && !kilitli(R.dersler[son.id]) ? R.dersler[son.id] : null;
    var hedef = sonD || R.dersler[acik[0]];
    var kapak = '<section class="kapak" aria-labelledby="kapak-bas"><div class="kapak-ic">' +
      '<h1 id="kapak-bas">Risale Sohbet</h1>' +
      '<p>Her Cuma birlikte okuduğumuz dersler. Metni oku, sesli dinle, kelimeleri pekiştir.</p>' +
      (hedef ? '<a class="kapak-dugme" href="#/' + esc(hedef.id) + '"><b>' + (sonD ? 'Kaldığın dersten devam et' : 'Okumaya başla') + '</b><span>' + esc(hedef.baslik) + '</span></a>' : '') +
      '</div></section>';
    function kart(id) {
      var d = R.dersler[id];
      if (!d) return '';
      if (kilitli(d)) {
        return '<a class="ders-kart kilitli" href="#/' + esc(d.id) + '"><span class="kart-ust"><small>' + esc(d.kitap) + '</small>' +
          '<span class="kilit-rozet">' + KILIT_SVG + 'Kilitli</span></span>' +
          '<h3>' + esc(d.baslik) + '</h3><p class="kilit-not">' + esc(d.kilit.not || 'Bu ders şimdilik kilitli.') + '</p></a>';
      }
      var sure = R.ses && R.ses.sure ? dakika(R.ses.sure(d.id)) : '';
      return '<a class="ders-kart" href="#/' + esc(d.id) + '"><span class="kart-ust"><small>' + esc(d.kitap) + '</small>' +
        (kilitVar(d) ? '<span class="kilit-rozet acik">Sadece sende açık</span>' : sure ? '<small class="kart-sure">' + sure + '</small>' : '') + '</span>' +
        '<h3>' + esc(d.baslik) + '</h3><p>' + esc(d.ozet) + '</p>' + (R.pekistir ? R.pekistir.kartIlerleme(d) : '') + '</a>';
    }
    // Ders dosyasında grup alanı olanlar (sohbet hazırlıkları gibi) ayrı başlık altında durur
    var anaDersler = R.sira.filter(function (id) { return R.dersler[id] && !R.dersler[id].grup; });
    var kartlar = anaDersler.map(kart).join('');
    var gruplar = [];
    R.sira.forEach(function (id) { var g = R.dersler[id] && R.dersler[id].grup; if (g && gruplar.indexOf(g) === -1) gruplar.push(g); });
    var grupHtml = gruplar.map(function (g, gi) {
      var ids = R.sira.filter(function (id) { return R.dersler[id] && R.dersler[id].grup === g; });
      return '<section class="dersler grup" aria-labelledby="grup-bas-' + gi + '"><h2 id="grup-bas-' + gi + '">' + esc(g) + ' <small>' + ids.length + '</small></h2>' +
        '<div class="ders-liste">' + ids.map(kart).join('') + '</div></section>';
    }).join('');
    var bugun = (R.pekistir ? R.pekistir.anaKutu() : '') + (R.oyun ? R.oyun.anaKutu() : '');
    var notSayisi = Object.keys(notlar).length;
    govde.innerHTML = '<div class="ana ana-sayfa">' + kapak + hataKutusu() +
      (bugun ? '<div class="bugun">' + bugun + '</div>' : '') +
      '<section class="dersler" aria-labelledby="dersler-bas"><h2 id="dersler-bas">Dersler <small>' + anaDersler.length + '</small></h2>' +
      '<div class="ders-liste">' + kartlar + '</div></section>' + grupHtml +
      '<section class="yedek"><h2>Notlarım</h2>' +
      '<p>' + (notSayisi ? notSayisi + ' notun var.' : 'Henüz notun yok.') + ' Notlar sadece bu telefonda durur. Telefon değiştirmeden ya da tarayıcıyı temizlemeden önce yedek al.</p>' +
      '<div class="yedek-dugmeler"><button type="button" class="dugme" id="yedek-al"' + (notSayisi ? '' : ' disabled') + '>Yedek al</button>' +
      '<label class="dugme">Yedekten yükle<input type="file" id="yedek-yukle" accept=".json,application/json" hidden></label></div>' +
      '<p class="durum" id="yedek-durum" role="status"></p></section></div>';

    document.getElementById('yedek-al').addEventListener('click', function () {
      var blob = new Blob([JSON.stringify(notlar, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'risale-notlarim.json';
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    });
    document.getElementById('yedek-yukle').addEventListener('change', function (e) {
      var dosya = e.target.files[0];
      if (!dosya) return;
      dosya.text().then(function (t) {
        var gelen = JSON.parse(t);
        if (typeof gelen !== 'object' || Array.isArray(gelen)) throw new Error();
        Object.assign(notlar, gelen);
        yaz('risale-notlar', notlar);
        anaSayfa();
        document.getElementById('yedek-durum').textContent = Object.keys(gelen).length + ' not yüklendi.';
      }).catch(function () {
        document.getElementById('yedek-durum').textContent = 'Bu dosya okunamadı. "Yedek al" ile indirdiğin dosyayı seç.';
      });
    });
  }

  // ---------- Ders sayfası ----------
  function notAnahtari(d, bi, pi) { return d.id + ':' + bi + ':' + pi; }

  function notCiz(anahtar) {
    var n = notlar[anahtar];
    return '<div class="not' + (n ? '' : ' bos') + '" data-not="' + esc(anahtar) + '">' +
      (n ? '<span class="etiket">Notum</span><p>' + esc(n).replace(/\n/g, '<br>') + '</p>' : '') + '</div>';
  }

  function dersSayfasi(d) {
    document.title = d.baslik + ' · Risale Sohbet';
    ustCiz('<a class="geri" href="#/">‹ Dersler</a>');
    cubuk.hidden = false;
    yaz('risale-son', { id: d.id });

    var icindekiler = d.bolumler.map(function (b, i) {
      return (b.alt || b.parca) ? '' : '<li><a href="#/' + esc(d.id) + '/' + i + '">' + esc(b.baslik) + '</a></li>';
    }).join('');

    okunusH = {};
    Object.keys(d.okunus || {}).forEach(function (k) { okunusH[k.replace(/\s+/g, '')] = d.okunus[k]; });
    var bolumler = d.bolumler.map(function (b, bi) {
      var yer = 'dersler/' + d.id + '.js, "' + b.baslik + '"';
      var metin = (b.metin || []).map(function (p, pi) {
        var k = notAnahtari(d, bi, pi);
        return '<div class="paragraf"><p>' + metinCiz(p, yer) + '</p>' + notCiz(k) + '</div>';
      }).join('');
      return (b.sayfa ? '<div class="sayfa-cizgi" aria-label="Sayfa ' + esc(b.sayfa) + '">' + esc(b.sayfa) + '</div>' : '') +
        '<section class="bolum' + (b.alt ? ' alt' : '') + (b.giris ? ' giris' : '') + (b.parca ? ' parca' : '') + '" id="b' + bi + '">' +
        (b.parca ? '' : '<h2>' + esc(b.baslik) + '</h2>') +
        (metin ? '<div class="metin">' + metin + '</div>' : '') +
        (b.aciklama ? '<div class="aciklama' + (b.giris ? ' giris-ozet' : '') + '"><span class="etiket">' + (b.giris ? 'Önce kısaca' : 'Açıklama') + '</span>' + b.aciklama.map(function (p) { return '<p>' + kaynakSatiri(arapca(esc(p))) + '</p>'; }).join('') + '</div>' : '') +
        (R.sekil && b.sekil ? R.sekil.ciz(b.sekil) : '') +
        (b.ornek ? '<div class="ornek"><span class="etiket">Günlük hayattan</span>' + b.ornek.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>' : '') +
        (R.pekistir ? R.pekistir.bolumKutusu(d, b, bi) : '') +
        '<div class="bolum-araclar">' +
          '<button type="button" class="kucuk" data-not-yaz="' + bi + '">Not yaz</button>' +
          '<button type="button" class="kucuk" data-paylas="' + bi + '">Paylaş</button>' +
        '</div>' +
        '</section>';
    }).join('');

    // Sohbet planı: açılış sorusu, ana noktalar (mesaj + hikâye), kapanış
    var plan = '';
    if (d.plan) {
      var pl = d.plan;
      plan = '<details class="plan" open><summary>' + esc(pl.baslik || 'Sohbet planı') + '</summary>' +
        (pl.acilis ? '<p class="plan-acilis"><span class="etiket">Açılış sorusu</span>' + esc(pl.acilis) + '</p>' : '') +
        '<ol class="plan-noktalar">' + (pl.noktalar || []).map(function (n) {
          return '<li><b>' + esc(n.mesaj) + '</b>' +
            (n.hikaye ? '<span class="plan-hikaye">' + esc(n.hikaye) + '</span>' : '') +
            (typeof n.bolum === 'number' && d.bolumler[n.bolum] ? '<a class="plan-git" href="#/' + esc(d.id) + '/' + n.bolum + '">Metne git: ' + esc(d.bolumler[n.bolum].baslik) + ' ›</a>' : '') +
            '</li>';
        }).join('') + '</ol>' +
        (pl.kapanis ? '<p class="plan-kapanis"><span class="etiket">Kapanış</span>' + esc(pl.kapanis) + '</p>' : '') +
        '</details>';
    }

    // Gençler için kart: Türkçe / Felemenkçe özet, sorular, haftanın görevi (sesli okunmaz)
    var gencler = '';
    if (d.gencler) {
      var gd = ['tr', 'nl'].filter(function (k) { return d.gencler[k]; });
      var secili = null;
      try { secili = localStorage.getItem('risale-genc-dil'); } catch (e) {}
      if (gd.indexOf(secili) < 0) secili = gd[0];
      var GY = { tr: { ad: 'Türkçe', soru: 'Konuşmak için sorular', gorev: 'Haftanın görevi' },
                 nl: { ad: 'Nederlands', soru: 'Vragen om over te praten', gorev: 'Opdracht van de week' } };
      gencler = '<details class="plan gencler" open><summary>Gençler için</summary>' +
        '<div class="genc-dil" role="group" aria-label="Dil">' + gd.map(function (k) {
          return '<button type="button" class="kucuk" data-genc-dil="' + k + '" aria-pressed="' + (k === secili) + '">' + GY[k].ad + '</button>';
        }).join('') + '</div>' +
        gd.map(function (k) {
          var g = d.gencler[k];
          return '<div class="genc-icerik" data-dil="' + k + '" lang="' + k + '"' + (k === secili ? '' : ' hidden') + '>' +
            (g.ozet || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
            (g.sorular && g.sorular.length ? '<span class="etiket">' + GY[k].soru + '</span><ol>' + g.sorular.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ol>' : '') +
            (g.gorev ? '<p class="genc-gorev"><span class="etiket">' + GY[k].gorev + '</span>' + esc(g.gorev) + '</p>' : '') +
            '</div>';
        }).join('') + '</details>';
    }

    // Faydalanılan sohbetler (hocaların adı, başlık); sesli okunmaz
    var kaynaklar = d.kaynaklar && d.kaynaklar.length
      ? '<aside class="kaynaklar"><b>Bu derste faydalanılan sohbetler</b>' + d.kaynaklar.map(function (k) { return '<div>' + esc(k) + '</div>'; }).join('') + '</aside>'
      : '';
    var sorular = d.sorular && d.sorular.length
      ? '<section class="sorular"><h2>Sohbet için sorular</h2><ol>' + d.sorular.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></section>'
      : '';

    var sohbetDugme = '<button type="button" class="dugme" id="sohbet-ac">Sohbet modu</button>';
    var islem = R.pekistir ? R.pekistir.islemSatiri(d, sohbetDugme) : '<div class="ders-islem">' + sohbetDugme + '</div>';
    govde.innerHTML = '<header class="ders-bas"><div class="ders-bant"><small>' + esc(d.kitap) + (d.baski ? '<span>' + esc(d.baski) + '</span>' : '') + '</small><h1>' + esc(d.baslik) + '</h1>' +
      islem + '</div>' +
      '<nav class="icindekiler-kap" aria-label="Bölümler"><ul class="icindekiler">' + icindekiler + '</ul></nav></header>' +
      (kilitVar(d) ? '<div class="kilit-serit">' + KILIT_SVG + '<span>Bu ders arkadaşlara kilitli, bu telefonda açık.</span><button type="button" class="kucuk" id="tekrar-kilitle">Tekrar kilitle</button></div>' : '') +
      hataKutusu() + plan + gencler + bolumler + sorular + kaynaklar +
      '<p class="alt-not">Kelime anlamları ve açıklamalar sohbet hazırlığı içindir; asıl metin esastır.</p>';

    if (R.pekistir) R.pekistir.bagla(govde, d);
    govde.querySelectorAll('[data-genc-dil]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.dataset.gencDil;
        govde.querySelectorAll('[data-genc-dil]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        govde.querySelectorAll('.genc-icerik').forEach(function (x) { x.hidden = x.dataset.dil !== k; });
        try { localStorage.setItem('risale-genc-dil', k); } catch (e) {}
      });
    });
    document.getElementById('sohbet-ac').addEventListener('click', function () { sohbetModu(true); });
    var tk = document.getElementById('tekrar-kilitle');
    if (tk) tk.addEventListener('click', function () { tekrarKilitle(d); });
    govde.querySelectorAll('[data-not-yaz]').forEach(function (b) {
      b.addEventListener('click', function () { notDuzenle(d, Number(b.dataset.notYaz)); });
    });
    govde.querySelectorAll('[data-paylas]').forEach(function (b) {
      b.addEventListener('click', function () { paylas(d, Number(b.dataset.paylas), b); });
    });
  }

  // Not yazma: bölümdeki her paragraf için bir kutu açılır
  function notDuzenle(d, bi) {
    var bolum = document.getElementById('b' + bi);
    bolum.querySelectorAll('.paragraf').forEach(function (p, pi) {
      var k = notAnahtari(d, bi, pi);
      var kutu = p.querySelector('.not');
      kutu.className = 'not duzenle';
      kutu.innerHTML = '<label class="etiket" for="n-' + bi + '-' + pi + '">Notum' + (d.bolumler[bi].metin.length > 1 ? ' (' + (pi + 1) + '. paragraf)' : '') + '</label>' +
        '<textarea id="n-' + bi + '-' + pi + '" rows="3" placeholder="Bu paragraf için notun">' + esc(notlar[k] || '') + '</textarea>';
    });
    var araclar = bolum.querySelector('.bolum-araclar');
    araclar.innerHTML = '<button type="button" class="kucuk ana-dugme" data-kaydet>Notu kaydet</button><button type="button" class="kucuk" data-vazgec>Vazgeç</button>';
    bolum.querySelector('textarea').focus();
    function bitir(kaydet) {
      if (kaydet) {
        bolum.querySelectorAll('.paragraf').forEach(function (p, pi) {
          var k = notAnahtari(d, bi, pi), v = p.querySelector('textarea').value.trim();
          if (v) notlar[k] = v; else delete notlar[k];
        });
        if (!yaz('risale-notlar', notlar)) alert('Not kaydedilemedi: bu tarayıcı kayıt yapmaya izin vermiyor.');
      }
      var y = window.scrollY;
      dersSayfasi(d);
      window.scrollTo(0, y);
    }
    araclar.querySelector('[data-kaydet]').addEventListener('click', function () { bitir(true); });
    araclar.querySelector('[data-vazgec]').addEventListener('click', function () { bitir(false); });
  }

  // Paylaş: telefonun paylaşım menüsü, yoksa WhatsApp
  function paylas(d, bi, dugme) {
    var b = d.bolumler[bi];
    var adres = location.href.split('#')[0] + '#/' + d.id + '/' + bi;
    var metin = d.baslik + ' · ' + b.baslik + '\n\n' + (b.metin || []).map(duzMetin).join('\n\n') +
      (b.aciklama ? '\n\nAçıklama: ' + b.aciklama.join('\n\n') : '') + '\n\n' + adres;
    if (navigator.share) {
      navigator.share({ text: metin }).catch(function () {});
    } else {
      window.open('https://wa.me/?text=' + encodeURIComponent(metin), '_blank', 'noopener');
    }
    dugme.blur();
  }

  // ---------- Lügat sayfası ----------
  function lugatListesi() {
    return Object.keys(lugat).map(function (k) { return lugat[k]; }).filter(function (x) { return x.anlam; })
      .sort(function (a, b) { return a.terim.localeCompare(b.terim, 'tr'); });
  }

  function lugatSayfasi() {
    document.title = 'Lügat · Risale Sohbet';
    ustCiz('<a class="geri" href="#/">‹ Dersler</a>');
    cubuk.hidden = true;
    var liste = lugatListesi();
    govde.innerHTML = '<div class="ana"><h1>Lügat</h1><p>' + liste.length + ' kelime. Derslerdeki anlamlardan kendiliğinden oluşur.</p>' +
      '<input type="search" class="arama-kutu" id="lugat-suz" placeholder="Kelime ya da anlam yaz" aria-label="Lügatte ara">' +
      '<dl class="lugat" id="lugat-liste"></dl></div>';
    var dl = document.getElementById('lugat-liste');
    function ciz(suz) {
      var s = sade(suz || '');
      dl.innerHTML = liste.filter(function (x) { return !s || sade(x.terim + ' ' + x.anlam).indexOf(s) !== -1; }).map(function (x) {
        var yerler = x.yerler.map(function (y) {
          var dr = R.dersler[y.ders];
          return '<a href="#/' + esc(y.ders) + '/' + y.bolum + '">' + esc(dr.bolumler[y.bolum].baslik) + '</a>';
        }).join(', ');
        return '<div><dt>' + esc(x.terim) + '</dt><dd>' + esc(x.anlam) + (yerler ? '<small>' + yerler + '</small>' : '') + '</dd></div>';
      }).join('') || '<p class="bos-sonuc">Bulunamadı.</p>';
    }
    document.getElementById('lugat-suz').addEventListener('input', function (e) { ciz(e.target.value); });
    ciz('');
  }

  // ---------- Kelime tekrarı ----------
  function tekrarSayfasi() {
    document.title = 'Kelime tekrarı · Risale Sohbet';
    ustCiz('<a class="geri" href="#/">‹ Dersler</a>');
    cubuk.hidden = true;
    var deste = lugatListesi().sort(function () { return Math.random() - 0.5; });
    var toplam = deste.length, bilinen = 0;
    govde.innerHTML = '<div class="ana"><h1>Kelime tekrarı</h1><p>Kelimeyi gör, anlamını hatırlamaya çalış, sonra kartı çevir.</p><div id="tekrar"></div></div>';
    var alan = document.getElementById('tekrar');
    function kart() {
      if (!deste.length) {
        alan.innerHTML = '<div class="kart bitti"><p class="kart-terim">Bitti!</p><p>' + toplam + ' kelimenin hepsini bildin.</p>' +
          '<button type="button" class="dugme ana-dugme" id="bastan">Baştan başla</button></div>';
        document.getElementById('bastan').addEventListener('click', tekrarSayfasi);
        return;
      }
      var x = deste[0];
      alan.innerHTML = '<p class="sayac">' + bilinen + ' / ' + toplam + ' biliniyor</p>' +
        '<div class="kart"><p class="kart-terim">' + esc(x.terim) + '</p><p class="kart-anlam" hidden>' + esc(x.anlam) + '</p>' +
        '<div class="kart-dugmeler"><button type="button" class="dugme ana-dugme" id="cevir">Anlamı göster</button></div></div>';
      document.getElementById('cevir').addEventListener('click', function () {
        alan.querySelector('.kart-anlam').hidden = false;
        alan.querySelector('.kart-dugmeler').innerHTML =
          '<button type="button" class="dugme" id="tekrar-sor">Tekrar sor</button><button type="button" class="dugme ana-dugme" id="bildim">Bildim</button>';
        document.getElementById('bildim').addEventListener('click', function () { deste.shift(); bilinen++; kart(); });
        document.getElementById('tekrar-sor').addEventListener('click', function () { deste.push(deste.shift()); kart(); });
        document.getElementById('bildim').focus();
      });
    }
    kart();
  }

  // ---------- Arama ----------
  function araSayfasi() {
    document.title = 'Ara · Risale Sohbet';
    ustCiz('<a class="geri" href="#/">‹ Dersler</a>');
    cubuk.hidden = true;
    govde.innerHTML = '<div class="ana"><h1>Ara</h1><p>Bütün derslerin metninde, açıklamasında ve örneklerinde arar. Şapka ve Türkçe harf farkı önemli değil.</p>' +
      '<input type="search" class="arama-kutu" id="ara-kutu" placeholder="Örneğin: berzah" aria-label="Ara">' +
      '<div id="ara-sonuc" role="status"></div></div>';
    var kutu = document.getElementById('ara-kutu'), sonuc = document.getElementById('ara-sonuc');
    kutu.addEventListener('input', function () {
      var s = sade(kutu.value.trim());
      if (s.length < 2) { sonuc.innerHTML = ''; return; }
      var bulunan = [];
      R.sira.forEach(function (id) {
        var d = R.dersler[id];
        if (!d || kilitli(d)) return;
        d.bolumler.forEach(function (b, bi) {
          var parcalar = (b.metin || []).map(duzMetin).concat(b.aciklama || [], b.ornek || []);
          parcalar.forEach(function (p) {
            var i = sade(p).indexOf(s);
            if (i === -1) return;
            var bas = Math.max(0, i - 50), parca = p.slice(bas, i + s.length + 70);
            bulunan.push('<a class="sonuc" href="#/' + esc(id) + '/' + bi + '"><small>' + esc(d.baslik) + ' · ' + esc(b.baslik) + '</small>' +
              '<p>' + (bas ? '… ' : '') + esc(parca.slice(0, i - bas)) + '<mark>' + esc(parca.slice(i - bas, i - bas + s.length)) + '</mark>' +
              esc(parca.slice(i - bas + s.length)) + ' …</p></a>');
          });
        });
      });
      sonuc.innerHTML = bulunan.length ? '<p class="sayac">' + bulunan.length + ' yerde geçiyor</p>' + bulunan.join('') : '<p class="bos-sonuc">Bulunamadı.</p>';
    });
    kutu.focus();
  }

  // Yeni modüller (js/pekistir.js, js/sekiller.js) bunları kullanır
  R.ic = { esc: esc, sade: sade, oku: oku, yaz: yaz, lugatListesi: lugatListesi, ustCiz: ustCiz, govde: govde, cubuk: cubuk, kilitli: kilitli, KILIT_SVG: KILIT_SVG };

  // =========================================================
  // 6. Gezinme
  // =========================================================
  var acikDers = null;
  // Üst çubuk (geri ve sayfa bağlantıları) hep el altında: aşağı okurken çekilir,
  // biraz yukarı kaydırınca ya da sayfanın başında hemen görünür.
  (function () {
    var sonY = window.pageYOffset, birikim = 0;
    window.addEventListener('scroll', function () {
      var y = window.pageYOffset, fark = y - sonY;
      sonY = y;
      if (y < 80) { ust.classList.remove('gizli'); birikim = 0; }
      else {
        birikim = (fark > 0) === (birikim > 0) ? birikim + fark : fark;
        if (birikim > 30) ust.classList.add('gizli');
        else if (birikim < -10) ust.classList.remove('gizli');
      }
      ust.classList.toggle('golge', y > 4);
    }, { passive: true });
    ust.addEventListener('focusin', function () { ust.classList.remove('gizli'); });
  })();

  function yonlendir() {
    ust.classList.remove('gizli');
    var p = location.hash.split('/');           // '#/ders/3' -> ['#','ders','3']
    var d = R.dersler[p[1]];
    if (R.pekistir) R.pekistir.birak();
    if (R.oyun) R.oyun.birak();
    if (kilitli(d)) {
      acikDers = null;
      if (document.body.classList.contains('sohbet')) sohbetModu(false);
      kilitSayfasi(d);
      window.scrollTo(0, 0);
      return;
    }
    if (d && R.oyun && p[2] === 'bulmaca') {
      acikDers = null;
      if (document.body.classList.contains('sohbet')) sohbetModu(false);
      R.oyun.bulmaca(d, parseInt(p[3], 10) || 1);
      window.scrollTo(0, 0);
      return;
    }
    if (d && R.pekistir && (p[2] === 'pekistir' || p[2] === 'kart')) {
      acikDers = null;
      if (document.body.classList.contains('sohbet')) sohbetModu(false);
      cubuk.hidden = true;
      if (p[2] === 'pekistir') R.pekistir.oturum(d); else R.pekistir.kart(d);
      window.scrollTo(0, 0);
      return;
    }
    if (!d) {
      acikDers = null;
      if (document.body.classList.contains('sohbet')) sohbetModu(false);
      if (p[1] === 'lugat') lugatSayfasi();
      else if (p[1] === 'tekrar') { cubuk.hidden = true; if (R.pekistir) R.pekistir.tekrar(); else tekrarSayfasi(); }
      else if (p[1] === 'ara') araSayfasi();
      else if (p[1] === 'oyun' && R.oyun) R.oyun.sayfa();
      else if (p[1] === 'kelime' && R.oyun) R.oyun.kelime();
      else anaSayfa();
      window.scrollTo(0, 0);
      return;
    }
    if (acikDers !== d.id) { dersSayfasi(d); acikDers = d.id; window.scrollTo(0, 0); }
    if (p[2] !== undefined) {
      var hedef = document.getElementById('b' + p[2]);
      if (hedef) hedef.scrollIntoView({ block: 'start' });
    }
  }
  window.addEventListener('hashchange', yonlendir);

  // =========================================================
  // 7. Başlat: ders dosyalarını yükle (liste.js okunduktan sonra)
  // =========================================================
  window.addEventListener('error', function (e) {
    var f = e.filename || '';
    if (f.indexOf('/dersler/') !== -1) hatalar.push(f.split('/dersler/')[1] + ', ' + e.lineno + '. satır: yazım hatası (' + e.message + '). Çoğu zaman bir önceki satırın sonunda virgül ya da tırnak eksiktir.');
  });

  document.addEventListener('DOMContentLoaded', function () {
    var dosyalar = ['lugat'].concat(R.sira);
    Promise.all(dosyalar.map(function (id) {
      return new Promise(function (bitti) {
        var s = document.createElement('script');
        s.src = 'dersler/' + id + '.js';
        s.onload = function () { if (id !== 'lugat' && !R.dersler[id]) hatalar.push('dersler/' + id + '.js içinde id, dosya adıyla aynı olmalı.'); bitti(); };
        s.onerror = function () { hatalar.push('dersler/' + id + '.js bulunamadı.'); bitti(); };
        document.head.appendChild(s);
      });
    })).then(function () {
      lugatKur();
      ayarUygula();
      yonlendir();
      // İnternetsiz çalışma: ders dosyalarını da telefona kaydet
      if ('serviceWorker' in navigator && window.isSecureContext) {
        navigator.serviceWorker.register('sw.js').then(function () { return navigator.serviceWorker.ready; }).then(function (reg) {
          if (reg.active) reg.active.postMessage({ kaydet: dosyalar.map(function (id) { return 'dersler/' + id + '.js'; }) });
        }).catch(function () {});
      }
    });
  });
})();
