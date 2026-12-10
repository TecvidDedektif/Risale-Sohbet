/* ============================================================
   Sesli dinleme: ders sayfasında "Dinle" düğmesiyle açılan oynatıcı.

   - Kayıtlar ses/ klasöründedir; liste ve zaman çizelgesi ses/liste.js içindedir
     (araclar/ses_uret.py yazar). Ders için kayıt yoksa "Dinle" düğmesi görünmez.
   - İki kip: "Tam" (metin + açıklama + örnek), "Özet" (açıklama + örnek).
   - Ekran kilitliyken de çalar; kilit ekranında oynat/duraklat, ileri/geri, bölüm atlama.
   - Kaldığın yer, hız ve kip bu telefonda hatırlanır.
   - Yazıyı takip: çalan kelime sayfada işaretlenir, ekran onunla kayar (ses/<ders>.json içindeki kelime
     zamanlarından). Sayfadaki kelimeler, seslendirilen kelimelerle sırayla eşleştirilir; Arapça ve okunmayan
     anlamlar atlanır. Eşleşmeyen paragrafta sadece paragraf işaretlenir.
   ============================================================ */

(function () {
  var R = window.RISALE, K = R.ic;
  var veri = {};
  R.sesEkle = function (o) { Object.assign(veri, o); };
  if (!K) return;
  var esc = K.esc;

  var HIZLAR = [0.85, 1, 1.15, 1.3, 1.5, 1.75];
  var UYKU = [0, 10, 20, 30];
  var ETIKET = { baslik: 'Giriş', metin: 'Risale metni', aciklama: 'Açıklama', sekil: 'Şekil', ornek: 'Günlük hayattan örnek' };
  // tam: Risale metni + açıklama + örnek;  ozet: sadece açıklama + örnek (metin okunmaz)
  var KIP_AD = { tam: 'Risale + açıklama', ozet: 'Sadece açıklama' };

  var kayit = K.oku('risale-ses', { kip: 'tam', hiz: 1, konum: {}, takip: true, ekran: true, kucuk: true });
  // Eski düğme ("Tam"/"Özet") yanlışlıkla Özet'te bırakılmış olabilir: bir kere Risale + açıklama'ya dön
  if (kayit.surum !== 2) { kayit.kip = 'tam'; kayit.surum = 2; K.yaz('risale-ses', kayit); }
  var ses = new Audio();
  ses.preload = 'metadata';
  var id = null, kip = 'tam', surukleme = false, sonKayit = 0, uykuIndeks = 0, uykuZamani = null, sonBolum = null, degisiyor = false;
  var ayrinti = {}, harita = null, cur = { p: -1, w: -2 }, takipDurakla = 0, bekleZamani = 0, anim = 0, kaydirmaKilidi = 0, sonKurma = 0, kare = 0;
  var BEKLE = 5000;                    // elle kaydırdıktan kaç ms sonra takip kendiliğinden geri döner
  var el = {};

  var IKON = {
    oynat: '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
    duraklat: '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z" fill="currentColor"/></svg>',
    onceki: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6h2v12H6zM9.5 12l8.5 6V6z" fill="currentColor"/></svg>',
    sonraki: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z" fill="currentColor"/></svg>',
  };

  function sure(sn) {
    sn = Math.max(0, Math.floor(sn || 0));
    var s = sn % 60, d = Math.floor(sn / 60) % 60, sa = Math.floor(sn / 3600);
    return (sa ? sa + ':' + ('0' + d).slice(-2) : d) + ':' + ('0' + s).slice(-2);
  }
  function ders() { return R.dersler[id]; }
  function kipVeri() { return veri[id] && veri[id].kipler[kip]; }
  function sureToplam() { return (ses.duration && isFinite(ses.duration)) ? ses.duration : (kipVeri() ? kipVeri().sure : 0); }

  // ---------- Zaman çizelgesi ----------
  function kisimBul(t) {
    var l = kipVeri().kisimlar, i = 0;
    for (var j = 0; j < l.length; j++) { if (l[j].bas <= t + 0.05) i = j; else break; }
    return l[i];
  }
  // Bölüm başlangıçları: her bölümün ilk kısmı
  function bolumler() {
    var gorulen = {}, sonuc = [];
    var d = ders();
    kipVeri().kisimlar.forEach(function (k) {
      var bo = k.b >= 0 && d.bolumler[k.b];
      if (bo && bo.parca) return;                 // satır satır parçaları kendi başlığının altında sayılır
      if (!gorulen[k.b]) { gorulen[k.b] = 1; sonuc.push({ b: k.b, bas: k.bas }); }
    });
    return sonuc;
  }
  function bolumAdi(b) {
    var d = ders();
    return b < 0 ? 'Giriş: ' + d.baslik : (d.bolumler[b] ? d.bolumler[b].baslik : 'Bölüm ' + (b + 1));
  }

  // ---------- Arayüz ----------
  function kur() {
    if (el.kok) return;
    var kok = document.createElement('section');
    kok.className = 'oyn'; kok.hidden = true; kok.setAttribute('aria-label', 'Sesli dinleme');
    kok.innerHTML = '<div class="kap">' +
      '<div class="oyn-liste" id="oyn-liste" hidden></div>' +
      '<div class="oyn-ust"><div class="oyn-bilgi"><b id="oyn-bolum"></b><small id="oyn-parca"></small></div>' +
      '<button type="button" class="kucuk oyn-takip" id="oyn-takip"></button>' +
      '<button type="button" class="oyn-kapat oyn-kucult" id="oyn-kucult" aria-label="Oynatıcıyı küçült"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      '<button type="button" class="oyn-kapat" id="oyn-kapat" aria-label="Dinlemeyi kapat">✕</button></div>' +
      '<div class="oyn-zaman"><span id="oyn-t">0:00</span><input type="range" id="oyn-ara" min="0" max="1000" value="0" aria-label="Konum"><span id="oyn-s">0:00</span></div>' +
      '<div class="oyn-dugmeler">' +
      '<button type="button" class="oyn-d" id="oyn-onceki" aria-label="Önceki bölüm">' + IKON.onceki + '</button>' +
      '<button type="button" class="oyn-d" id="oyn-geri" aria-label="15 saniye geri">−15</button>' +
      '<button type="button" class="oyn-d ana" id="oyn-oynat" aria-label="Oynat">' + IKON.oynat + '</button>' +
      '<button type="button" class="oyn-d" id="oyn-ileri" aria-label="15 saniye ileri">+15</button>' +
      '<button type="button" class="oyn-d" id="oyn-sonraki" aria-label="Sonraki bölüm">' + IKON.sonraki + '</button></div>' +
      '<div class="oyn-kipler" id="oyn-kipler" role="radiogroup" aria-label="Ne dinlemek istersin?">' +
      '<button type="button" role="radio" data-kip="tam">' + KIP_AD.tam + '</button><button type="button" role="radio" data-kip="ozet">' + KIP_AD.ozet + '</button></div>' +
      '<div class="oyn-alt"><button type="button" class="kucuk" id="oyn-bolumler" aria-expanded="false">Bölümler</button>' +
      '<button type="button" class="kucuk" id="oyn-hiz"></button><button type="button" class="kucuk" id="oyn-uyku"></button>' +
      '<button type="button" class="kucuk oyn-ekran" id="oyn-ekran"></button></div></div>';
    document.body.appendChild(kok);
    el.kok = kok;
    ['liste', 'bolum', 'parca', 'takip', 'kipler', 'bolumler', 'kucult', 'kapat', 't', 's', 'ara', 'onceki', 'geri', 'oynat', 'ileri', 'sonraki', 'hiz', 'uyku', 'ekran'].forEach(function (a) { el[a] = document.getElementById('oyn-' + a); });

    el.oynat.addEventListener('click', function () { if (ses.paused) calis(); else ses.pause(); });
    el.geri.addEventListener('click', function () { git(ses.currentTime - 15); });
    el.ileri.addEventListener('click', function () { git(ses.currentTime + 15); });
    el.onceki.addEventListener('click', function () { oncekiBolum(); });
    el.sonraki.addEventListener('click', function () { sonrakiBolum(); });
    el.kapat.addEventListener('click', kapat);
    el.kucult.addEventListener('click', function () { kucukYap(true); });
    el.kipler.addEventListener('click', function (e) { var b = e.target.closest('[data-kip]'); if (b) kipSec(b.dataset.kip); });
    el.takip.addEventListener('click', function () {
      if (kayit.takip && bekliyor()) { takibeDon(); }
      else {
        kayit.takip = !kayit.takip; K.yaz('risale-ses', kayit);
        if (kayit.takip) takibeDon(); else takipTemizle();
      }
      durumYaz();
    });
    el.hiz.addEventListener('click', function () {
      var i = HIZLAR.indexOf(kayit.hiz); kayit.hiz = HIZLAR[(i + 1) % HIZLAR.length];
      ses.playbackRate = kayit.hiz; K.yaz('risale-ses', kayit); durumYaz();
    });
    el.uyku.addEventListener('click', function () {
      uykuIndeks = (uykuIndeks + 1) % UYKU.length;
      if (uykuZamani) { clearTimeout(uykuZamani); uykuZamani = null; }
      if (UYKU[uykuIndeks]) uykuZamani = setTimeout(function () { ses.pause(); uykuIndeks = 0; uykuZamani = null; durumYaz(); }, UYKU[uykuIndeks] * 60000);
      durumYaz();
    });
    el.ekran.addEventListener('click', function () {
      kayit.ekran = !kayit.ekran; K.yaz('risale-ses', kayit);
      if (kayit.ekran) ekranIste(); else ekranBirak();
      durumYaz();
    });
    el.bolumler.addEventListener('click', function () {
      var acik = el.liste.hidden; el.liste.hidden = !acik; el.bolumler.setAttribute('aria-expanded', String(acik));
      if (acik) listeCiz();
    });
    el.liste.addEventListener('click', function (e) {
      var b = e.target.closest('[data-bas]'); if (!b) return;
      git(Number(b.dataset.bas)); calis(); el.liste.hidden = true; el.bolumler.setAttribute('aria-expanded', 'false'); sayfadaGoster();
    });
    el.ara.addEventListener('input', function () { surukleme = true; el.t.textContent = sure(el.ara.value / 1000 * sureToplam()); });
    el.ara.addEventListener('change', function () { git(el.ara.value / 1000 * sureToplam()); surukleme = false; });

    ses.addEventListener('timeupdate', guncelle);
    ses.addEventListener('play', function () { durumYaz(); kareBaslat(); ekranIste(); });
    ses.addEventListener('pause', function () { durumYaz(); if (!ses.ended) konumKaydet(true); takipGuncelle(); ekranBirak(); });
    ses.addEventListener('ended', function () { if (id) { kayit.konum[id + ':' + kip] = 0; K.yaz('risale-ses', kayit); } durumYaz(); ekranBirak(); });
    ses.addEventListener('seeked', function () { takipGuncelle(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { kareBaslat(); ekranIste(); } });
    // Sayfayı kendin kaydırırsan takip, son dokunuştan BEKLE ms sonra kendiliğinden geri döner
    // ("Takibe dön" düğmesi hemen döndürür)
    var elle = function (e) {
      if (!id || !kayit.takip || ses.paused) return;
      if (e && e.target && e.target.closest && e.target.closest('.oyn')) return;
      if (anim) { cancelAnimationFrame(anim); anim = 0; }
      var yeni = !bekliyor();
      takipDurakla = Date.now() + BEKLE;
      clearTimeout(bekleZamani);
      bekleZamani = setTimeout(takibeDon, BEKLE + 50);
      if (yeni) durumYaz();
    };
    window.addEventListener('wheel', elle, { passive: true });
    window.addEventListener('touchstart', function (e) { if (anim && !(e.target.closest && e.target.closest('.oyn'))) { cancelAnimationFrame(anim); anim = 0; } }, { passive: true });
    window.addEventListener('touchmove', elle, { passive: true });
    window.addEventListener('touchend', function (e) { if (bekliyor()) elle(e); }, { passive: true });
    window.addEventListener('keydown', function (e) {
      if (/^(PageUp|PageDown|Home|End|ArrowUp|ArrowDown| )$/.test(e.key) && !/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test((e.target.tagName || ''))) elle(e);
    });
    ses.addEventListener('loadedmetadata', guncelle);
    window.addEventListener('resize', yukseklik);
    ses.addEventListener('error', function () { el.bolum.textContent = 'Ses dosyası açılamadı'; el.parca.textContent = 'İnternet bağlantını kontrol et.'; durumYaz(); });

    // Okuma sırasında dinleme: sohbet ya da kart moduna girince durdur
    new MutationObserver(function () {
      var c = document.body.classList;
      if ((c.contains('sohbet') || c.contains('kartlar') || c.contains('oyun')) && !ses.paused) ses.pause();
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

    medyaOturumu();
  }

  function listeCiz() {
    var sn = ses.currentTime || 0, simdi = kisimBul(sn).b;
    el.liste.innerHTML = bolumler().map(function (x) {
      return '<button type="button" class="oyn-oge' + (x.b === simdi ? ' simdi' : '') + '" data-bas="' + x.bas + '"><span>' + esc(bolumAdi(x.b)) + '</span><small>' + sure(x.bas) + '</small></button>';
    }).join('');
  }

  function durumYaz() {
    if (!el.kok) return;
    el.oynat.innerHTML = ses.paused ? IKON.oynat : IKON.duraklat;
    el.oynat.setAttribute('aria-label', ses.paused ? 'Oynat' : 'Duraklat');
    el.hiz.textContent = 'Hız ' + String(kayit.hiz).replace('.', ',') + '×';
    el.uyku.textContent = UYKU[uykuIndeks] ? 'Uyku ' + UYKU[uykuIndeks] + ' dk' : 'Uyku';
    el.uyku.setAttribute('aria-label', UYKU[uykuIndeks] ? 'Uyku zamanlayıcısı: ' + UYKU[uykuIndeks] + ' dakika sonra durdur' : 'Uyku zamanlayıcısı kapalı');
    el.kipler.querySelectorAll('[data-kip]').forEach(function (b) {
      var var_ = !!(veri[id] && veri[id].kipler[b.dataset.kip]);
      b.hidden = !var_;
      b.setAttribute('aria-checked', String(b.dataset.kip === kip));
    });
    var kesin = ayrinti[id] !== false;
    el.takip.hidden = !kesin;
    el.takip.textContent = !kayit.takip ? 'Takip kapalı' : (bekliyor() ? 'Takibe dön' : 'Takip');
    el.takip.className = 'kucuk oyn-takip' + (kayit.takip ? (bekliyor() ? ' bekle' : ' acik') : '');
    el.takip.setAttribute('aria-pressed', String(kayit.takip && !bekliyor()));
    el.ekran.textContent = kayit.ekran ? 'Ekran açık' : 'Ekran kapanır';
    el.ekran.setAttribute('aria-pressed', String(!!kayit.ekran));
    el.ekran.setAttribute('aria-label', kayit.ekran ? 'Dinlerken ekran açık kalır. Kapatmak için dokun.' : 'Ekran telefonun ayarına göre kararır. Açık tutmak için dokun.');
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = ses.paused ? 'paused' : 'playing';
    miniDurum();
  }

  function guncelle() {
    if (!id || !el.kok) return;
    var t = ses.currentTime || 0, top = sureToplam(), k = kisimBul(t);
    if (!surukleme) { el.ara.value = top ? Math.round(t / top * 1000) : 0; el.t.textContent = sure(t); }
    el.s.textContent = sure(top);
    el.bolum.textContent = bolumAdi(k.b);
    el.parca.textContent = ETIKET[k.p] + ' · ' + sure(t) + ' / ' + sure(top);
    if (sonBolum !== k.b) { sonBolum = k.b; vurgula(k.b); medyaBilgi(k); if (!el.liste.hidden) listeCiz(); }
    if ('mediaSession' in navigator && navigator.mediaSession.setPositionState && top) {
      try { navigator.mediaSession.setPositionState({ duration: top, playbackRate: ses.playbackRate, position: Math.min(t, top) }); } catch (e) {}
    }
    konumKaydet(false);
    takipGuncelle();
    miniDurum();
  }

  function yukseklik() {
    if (el.kok && !el.kok.hidden) document.documentElement.style.setProperty('--oyn-h', el.kok.offsetHeight + 'px');
  }

  function konumKaydet(zorla) {
    var simdi = Date.now();
    if (!id || degisiyor || (!zorla && simdi - sonKayit < 5000)) return;
    sonKayit = simdi;
    kayit.konum[id + ':' + kip] = Math.floor(ses.currentTime || 0);
    K.yaz('risale-ses', kayit);
  }

  // Sayfadaki bölümü işaretle ("Dinleniyor")
  function vurgula(b) {
    document.querySelectorAll('.bolum.dinleniyor').forEach(function (x) { x.classList.remove('dinleniyor'); });
    if (location.hash.split('/')[1] !== id) return;
    var h = document.getElementById('b' + b);
    if (h) h.classList.add('dinleniyor');
  }
  function sayfadaGoster() {
    if (location.hash.split('/')[1] !== id || sonBolum === null || sonBolum < 0) return;
    var h = document.getElementById('b' + sonBolum);
    var u = document.getElementById('ust');
    if (h) { kaydirmaKilidi = Date.now() + 900; kaydirGit(h.getBoundingClientRect().top - 12 - (u ? u.offsetHeight : 0)); }
  }

  // ---------- Yazıyı takip ----------
  var KELIME;
  try { KELIME = new RegExp("[\\p{L}\\p{N}]+(?:['’‘\\-‐‑][\\p{L}\\p{N}]+)*", 'gu'); }
  catch (e) { KELIME = /[A-Za-zÀ-ɏ0-9]+(?:['’‘\-‐‑][A-Za-zÀ-ɏ0-9]+)*/g; }

  // Karşılaştırma biçimi: küçük harf, şapkasız, ASCII. araclar/ses_uret.py'deki norm() ile aynı kural.
  function norm(w) {
    return String(w).replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase().replace(/ı/g, 'i')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
  }
  function esit(a, b) { return a === b || (a === 'hz' && b === 'hazreti'); }

  var ayrintiBekleyen = {};
  function ayrintiYukle(dersId, sonra) {
    if (sonra) {
      if (ayrinti[dersId]) { sonra(); return; }
      if (ayrinti[dersId] === false) { sonra(); return; }
      (ayrintiBekleyen[dersId] = ayrintiBekleyen[dersId] || []).push(sonra);
    }
    if (ayrinti[dersId] !== undefined) return;
    ayrinti[dersId] = null;
    function bitti() { var l = ayrintiBekleyen[dersId] || []; ayrintiBekleyen[dersId] = []; l.forEach(function (f) { f(); }); }
    fetch('ses/' + dersId + '.json' + (veri[dersId] && veri[dersId].ver ? '?v=' + veri[dersId].ver : '')).then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { ayrinti[dersId] = j; harita = null; durumYaz(); takipGuncelle(); bitti(); })
      .catch(function () { ayrinti[dersId] = false; durumYaz(); bitti(); });
  }

  // Ders dosyasındaki (tür, sıra) paragrafının sayfadaki <p> öğesi
  function parEl(b, tur, i) {
    var s = document.getElementById('b' + b);
    if (!s) return null;
    if (tur === 'metin') { var m = s.querySelector('.metin'), pr = m && m.children[i]; return pr ? pr.querySelector('p') : null; }
    if (tur === 'sekil') return s.querySelector('figure.sekil');
    var kap = s.querySelector(tur === 'aciklama' ? '.aciklama' : '.ornek');
    return kap ? (kap.querySelectorAll(':scope > p')[i] || null) : null;
  }

  // Paragraftaki okunabilir kelimeler (Arapça atlanır) ve metin düğümündeki yerleri
  // Arapçanın hemen ardındaki anlam (âyet meali) okunur; öteki anlamlar okunmaz
  function mealMi(el) {
    var s = el.previousSibling;
    // boşlukları ve Arapçanın Latin okunuşunu atla; önünde Arapça varsa bu anlam âyet/ibare mealidir (okunur)
    while (s && ((s.nodeType === 3 && !/\S/.test(s.nodeValue)) || (s.nodeType === 1 && s.classList.contains('ar-okunus')))) s = s.previousSibling;
    return !!(s && s.nodeType === 1 && s.classList.contains('ar'));
  }

  // Sayfadaki okunan kelimeler. Arapça, kelime anlamları ve tek parantez içleri okunmadığı için atlanır.
  function ekranKelimeleri(p) {
    var w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, null), n, out = [], derin = 0;
    while ((n = w.nextNode())) {
      var ust = n.parentElement;
      if (ust && ust.closest('.ar, .ar-okunus, .kaynak-satir')) continue;
      var an = ust && ust.closest('.anlam');
      if (an && !mealMi(an)) continue;
      var t = n.nodeValue, m, son = 0;
      KELIME.lastIndex = 0;
      while ((m = KELIME.exec(t))) {
        if (!an) {
          for (; son < m.index; son++) {
            if (t.charAt(son) === '(') derin++;
            else if (t.charAt(son) === ')' && derin > 0) derin--;
          }
          if (derin > 0) continue;
        }
        var k = norm(m[0]);
        if (k) out.push({ n: n, s: m.index, e: m.index + m[0].length, k: k });
      }
      if (!an) {
        for (; son < t.length; son++) {
          if (t.charAt(son) === '(') derin++;
          else if (t.charAt(son) === ')' && derin > 0) derin--;
        }
      }
    }
    return out;
  }

  // İki kelime dizisini sırayla eşleştirir (en uzun ortak dizi). Dönüş: ekran kelimesi -> seslendirilen kelime ya da -1
  function hizala(D, S) {
    var n = D.length, m = S.length, w = m + 1, T = new Uint16Array((n + 1) * w), i, j, sonuc = [];
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) {
      T[i * w + j] = esit(D[i], S[j]) ? T[(i + 1) * w + j + 1] + 1 : Math.max(T[(i + 1) * w + j], T[i * w + j + 1]);
    }
    for (i = 0; i < n; i++) sonuc.push(-1);
    i = 0; j = 0;
    while (i < n && j < m) {
      if (esit(D[i], S[j]) && T[i * w + j] === T[(i + 1) * w + j + 1] + 1) { sonuc[i] = j; i++; j++; }
      else if (T[(i + 1) * w + j] >= T[i * w + j + 1]) i++;
      else j++;
    }
    return sonuc;
  }

  // Şekil anlatımında adı geçen parça (güneş, buğday...) o an öne çıkar.
  // Parçalar sekiller.js'te .sk-parca[data-ad]; anlatımdaki kelime parçanın adındaki bir kelimeyle eşleşince olay olur.
  var DURAK = { bir: 1, ile: 1, icin: 1, gibi: 1, olan: 1, daha: 1, cok: 1, her: 1, ama: 1, sonra: 1, once: 1, var: 1, yok: 1, bu: 1, ise: 1, onun: 1, icinde: 1, sekle: 1, bakalim: 1 };
  function parcaOlaylari(fig, x) {
    var parcalar = Array.prototype.map.call(fig.querySelectorAll('.sk-parca'), function (e) {
      var k = (e.getAttribute('data-ad') || '').split(/[\s:,.;]+/).map(norm).filter(Boolean);
      // tek kelimelik kısa adlar ("Su") de sayılır
      return { el: e, k: k.length === 1 ? k : k.filter(function (w) { return w.length >= 3 && !DURAK[w]; }) };
    });
    var ol = [];
    x.k.forEach(function (w, j) {
      if (w.length < 2 || DURAK[w]) return;
      for (var i = 0; i < parcalar.length; i++) {
        var uy = parcalar[i].k.some(function (a) { return w === a || (a.length >= 4 && w.indexOf(a) === 0 && w.length - a.length <= 3); });
        if (uy) { ol.push({ t: x.t[j] / 100, el: parcalar[i].el }); return; }
      }
    });
    return ol;
  }

  function haritaKur() {
    var ay = ayrinti[id], kv = ay && ay.kipler && ay.kipler[kip];
    if (!kv || !kv.par) return null;
    var par = [], ilk = null;
    kv.par.forEach(function (x) {
      var p = parEl(x.b, x.p, x.i);
      if (!p || !x.t.length) return;
      ilk = ilk || p;
      // şekil anlatımında kelime işaretlenmez, şeklin tamamı işaretlenir
      var D = x.p === 'sekil' ? [] : ekranKelimeleri(p), esl = hizala(D.map(function (d) { return d.k; }), x.k), kel = [];
      for (var d = 0; d < D.length; d++) if (esl[d] >= 0) kel.push({ t: x.t[esl[d]] / 100, n: D[d].n, s: D[d].s, e: D[d].e });
      // seslendirilen kelimelerin en az %40'ı sayfada bulunamadıysa kelime işareti güvenilmez; sadece paragraf işaretlenir
      par.push({ el: p, bas: x.t[0] / 100, bit: x.e / 100, kel: kel.length >= Math.max(1, Math.ceil(x.k.length * 0.4)) ? kel : [],
                 olay: x.p === 'sekil' ? parcaOlaylari(p, x) : null });
    });
    return par.length ? { id: id, kip: kip, ilk: ilk, par: par } : null;
  }

  function haritaAl() {
    if (!id || location.hash.split('/')[1] !== id) return null;            // ders sayfası açık değil
    if (harita && harita.id === id && harita.kip === kip && harita.ilk.isConnected) return harita;
    if (Date.now() - sonKurma < 400) return null;
    sonKurma = Date.now();
    harita = haritaKur(); cur = { p: -1, w: -2 };
    return harita;
  }

  function takipTemizle() {
    if (harita && cur.p >= 0 && harita.par[cur.p]) harita.par[cur.p].el.classList.remove('okunan-par');
    document.querySelectorAll('.okunan-par').forEach(function (x) { x.classList.remove('okunan-par'); });
    parcaYak(null);
    if (window.CSS && CSS.highlights) CSS.highlights.delete('okunan');
    cur = { p: -1, w: -2 };
  }

  function ikili(dizi, olcut) {          // olcut(x) doğru olan son öğenin sırası
    var lo = 0, hi = dizi.length - 1, bulunan = -1;
    while (lo <= hi) { var o = (lo + hi) >> 1; if (olcut(dizi[o])) { bulunan = o; lo = o + 1; } else hi = o - 1; }
    return bulunan;
  }

  function takipGuncelle() {
    if (!id || !el.kok || el.kok.hidden || !kayit.takip) { sekilModuAyarla(false); if (cur.p >= 0 || cur.w !== -2) takipTemizle(); return; }
    var h = haritaAl();
    if (!h) { sekilModuAyarla(false); if (cur.p >= 0) takipTemizle(); return; }
    var t = ses.currentTime || 0, P = h.par;
    var pi = ikili(P, function (x) { return x.bas <= t + 0.06; });
    if (pi >= 0 && t > P[pi].bit + 0.4) pi = -1;
    var wi = pi >= 0 ? ikili(P[pi].kel, function (x) { return x.t <= t + 0.04; }) : -1;
    if (pi !== cur.p) {
      if (cur.p >= 0 && P[cur.p]) P[cur.p].el.classList.remove('okunan-par');
      if (pi >= 0) P[pi].el.classList.add('okunan-par');
      cur.p = pi; cur.w = -2;
    }
    // şekil anlatılırken oynatıcı aşağı çekilir (isaretle'den önce: şekil, oynatıcısız ekrana göre yerleşir)
    sekilModuAyarla(pi >= 0 && !!P[pi].olay && !ses.paused && !document.body.classList.contains('sohbet'));
    if (wi !== cur.w) { cur.w = wi; isaretle(pi >= 0 ? P[pi] : null, wi); }
    // şekil anlatımı: adı geçen parça öne çıkar
    var parca = null;
    if (pi >= 0 && P[pi].olay && P[pi].olay.length) {
      var oi = ikili(P[pi].olay, function (o) { return o.t <= t + 0.08; });
      if (oi >= 0) parca = P[pi].olay[oi].el;
    }
    parcaYak(parca);
  }
  var yanan = null;
  function parcaYak(e) {
    if (e === yanan) return;
    if (yanan) { yanan.classList.remove('sk-parla'); var f0 = yanan.closest('figure'); if (f0) f0.classList.remove('sk-odak'); }
    yanan = e && e.isConnected ? e : null;
    if (yanan) { yanan.classList.add('sk-parla'); var f1 = yanan.closest('figure'); if (f1) f1.classList.add('sk-odak'); }
  }

  function isaretle(par, wi) {
    var rect = null, desteli = window.CSS && CSS.highlights && window.Highlight;
    if (desteli) CSS.highlights.delete('okunan');
    if (!par) return;
    if (par.olay) { sekilKaydir(par.el); return; }
    if (desteli && wi >= 0) {
      var w = par.kel[wi], r = document.createRange();
      if (!w.n.isConnected) { harita = null; return; }
      try { r.setStart(w.n, w.s); r.setEnd(w.n, w.e); } catch (e) { return; }
      CSS.highlights.set('okunan', new Highlight(r));
      rect = r.getBoundingClientRect();
    } else if (!desteli || !par.kel.length) {
      rect = par.el.getBoundingClientRect();
    }
    takipKaydir(rect);
  }

  function bekliyor() { return Date.now() < takipDurakla; }
  function takibeDon() {
    clearTimeout(bekleZamani); takipDurakla = 0; kaydirmaKilidi = 0; cur.w = -2;
    durumYaz(); takipGuncelle();
  }

  // Sayfayı fark kadar kaydırır. Tarayıcının kendi "smooth" kaydırmasına güvenmeyiz (iPhone'da güvenilmez); kendi animasyonumuz.
  function kaydirGit(fark) {
    var y0 = window.pageYOffset, y1 = Math.max(0, y0 + fark), t0 = null;
    if (anim) { cancelAnimationFrame(anim); anim = 0; }
    if (Math.abs(y1 - y0) < 1) return;
    var az = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (az || Math.abs(fark) > window.innerHeight * 2) { window.scrollTo(0, y1); return; }
    var adim = function (t) {
      if (t0 === null) t0 = t;
      var k = Math.min(1, (t - t0) / 450), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      window.scrollTo(0, y0 + (y1 - y0) * e);
      anim = k < 1 ? requestAnimationFrame(adim) : 0;
    };
    anim = requestAnimationFrame(adim);
  }

  // Okunan yer ekranın üst yarısından çıkınca sayfa kayar; okunan yer yukarıdan dörtte birde durur.
  // Böylece okunan kelime hep ekranın üstünde ve oynatıcıdan uzakta kalır; kaymalar sık ve küçüktür.
  function takipKaydir(r) {
    if (!r || (!r.width && !r.height) || bekliyor() || Date.now() < kaydirmaKilidi) return;
    var u = document.getElementById('ust'), ust = Math.max(16, u ? u.getBoundingClientRect().bottom + 8 : 16), alt = window.innerHeight - (kucukMu() ? 92 : ((el.kok && el.kok.offsetHeight) || 190)) - 16, H = alt - ust;
    if (r.top >= ust + H * 0.05 && r.bottom <= ust + H * 0.55) return;
    kaydirmaKilidi = Date.now() + 600;
    kaydirGit(r.top - (ust + H * 0.25));
  }

  // ---------- Küçük oynatıcı: kenarda yuvarlak bir düğme ----------
  // Oynatıcı istenince küçülür (seçim hatırlanır); şekil anlatılırken de kendiliğinden küçülür ki şekil tam görünsün.
  // Yuvarlak düğme oynat/duraklat düğmesidir, çevresinde ilerleme halkası var; yanındaki küçük düğme oynatıcıyı açar.
  var sekilModu = false, sekilBastir = false, mini = null;
  function miniKur() {
    if (mini) return;
    mini = document.createElement('div');
    mini.className = 'oyn-mini'; mini.hidden = true;
    mini.innerHTML = '<button type="button" class="oyn-mini-ac" aria-label="Oynatıcıyı aç"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      '<button type="button" class="oyn-mini-dugme"><svg class="oyn-mini-halka" viewBox="0 0 64 64" aria-hidden="true"><circle class="iz" cx="32" cy="32" r="29"/><circle class="ilerle" cx="32" cy="32" r="29"/></svg>' +
      '<span class="oyn-mini-ic" aria-hidden="true"></span></button>';
    mini.querySelector('.oyn-mini-ac').addEventListener('click', function () { kucukYap(false); });
    mini.querySelector('.oyn-mini-dugme').addEventListener('click', function () { if (ses.paused) calis(); else ses.pause(); });
    document.body.appendChild(mini);
  }
  function kucukMu() { return !!(id && el.kok && !el.kok.hidden && (kayit.kucuk || (sekilModu && !sekilBastir))); }
  function gorunumUygula() {
    if (!el.kok) return;
    miniKur();
    var k = kucukMu(), sk = !!(id && sekilModu && !sekilBastir);
    document.body.classList.toggle('oyn-kucuk', k);
    document.body.classList.toggle('sekil-anlatiliyor', sk);
    mini.hidden = !k;
    if (k) {
      var c = document.querySelector('.cubuk'), ch = c && !c.hidden && !sk ? c.offsetHeight : 0;
      mini.style.bottom = ch ? (ch + 12) + 'px' : 'calc(16px + env(safe-area-inset-bottom, 0px))';
      miniDurum();
    }
  }
  function miniDurum() {
    if (!mini || mini.hidden) return;
    var calar = !ses.paused, ic = mini.querySelector('.oyn-mini-ic'), yeni = calar ? 'c' : 'd';
    mini.classList.toggle('caliyor', calar);
    mini.querySelector('.oyn-mini-dugme').setAttribute('aria-label', calar ? 'Duraklat' : 'Oynat');
    if (ic.getAttribute('data-d') !== yeni) { ic.setAttribute('data-d', yeni); ic.innerHTML = calar ? IKON.duraklat : IKON.oynat; }
    var top = sureToplam(), t = ses.currentTime || 0, cevre = 2 * Math.PI * 29, h = mini.querySelector('.ilerle');
    h.style.strokeDasharray = cevre.toFixed(1);
    h.style.strokeDashoffset = (cevre * (1 - (top ? Math.min(1, t / top) : 0))).toFixed(1);
  }
  function kucukYap(evet) {
    kayit.kucuk = evet; K.yaz('risale-ses', kayit);
    if (!evet && sekilModu) sekilBastir = true;     // şekil sırasında elle açıldıysa bu şekil boyunca açık kalır
    gorunumUygula(); yukseklik();
  }
  function sekilModuAyarla(acik) {
    if (acik === sekilModu) return;
    sekilModu = acik;
    if (!acik) sekilBastir = false;
    gorunumUygula();
  }
  // Şekli üst çubukla ekranın altı arasına ortalar; sığmıyorsa üstüne hizalar
  function sekilKaydir(e) {
    if (!e || bekliyor()) return;
    var r = e.getBoundingClientRect(), u = document.getElementById('ust');
    var ust = Math.max(8, u ? u.getBoundingClientRect().bottom + 8 : 8), alt = window.innerHeight - 78, H = alt - ust;
    var hedef = r.height <= H ? ust + (H - r.height) / 2 : ust;
    if (Math.abs(r.top - hedef) < 12) return;
    kaydirmaKilidi = Date.now() + 900;
    kaydirGit(r.top - hedef);
  }

  // Çalarken kelime geçişi saniyede 4 kez gelen timeupdate'e bırakılmaz; her karede bakılır
  function kareBaslat() { if (!kare) kare = requestAnimationFrame(kareDon); }
  function kareDon() {
    kare = 0;
    takipGuncelle();
    if (!ses.paused && !ses.ended && !document.hidden && id) kare = requestAnimationFrame(kareDon);
  }

  // ---------- Kontroller ----------
  function git(sn) {
    var top = sureToplam();
    if (bekliyor()) { clearTimeout(bekleZamani); takipDurakla = 0; durumYaz(); }
    ses.currentTime = Math.max(0, top ? Math.min(sn, top - 0.5) : sn);
    guncelle();
  }
  function calis() { var p = ses.play(); if (p && p.catch) p.catch(function () { durumYaz(); }); }
  function oncekiBolum() {
    var l = bolumler(), t = ses.currentTime, i = 0;
    for (var j = 0; j < l.length; j++) { if (l[j].bas <= t + 0.05) i = j; }
    git(t - l[i].bas > 3 || i === 0 ? l[i].bas : l[i - 1].bas); sayfadaGoster();
  }
  function sonrakiBolum() {
    var l = bolumler(), t = ses.currentTime;
    for (var j = 0; j < l.length; j++) { if (l[j].bas > t + 0.05) { git(l[j].bas); sayfadaGoster(); return; } }
  }

  // Kaydı yükler. baslangic verilmezse bu telefonda kalınan yerden başlar.
  function yukle(yeniKip, baslangic) {
    kip = yeniKip; kayit.kip = kip; K.yaz('risale-ses', kayit);
    var k = kipVeri(), konum = baslangic != null ? baslangic : (kayit.konum[id + ':' + kip] || 0);
    if (baslangic == null && (konum <= 5 || konum >= k.sure - 5)) konum = 0;
    degisiyor = true; sonBolum = null;
    ses.src = k.dosya;
    ses.playbackRate = kayit.hiz;
    var hazir = function () {
      ses.removeEventListener('loadedmetadata', hazir);
      degisiyor = false;
      if (konum > 0) ses.currentTime = konum;
      guncelle();
    };
    ses.addEventListener('loadedmetadata', hazir);
    durumYaz();
  }

  function kipSec(yeni) {
    if (!id || yeni === kip || !veri[id].kipler[yeni]) return;
    var b = kisimBul(ses.currentTime || 0).b, caliyor = !ses.paused;
    konumKaydet(true);
    ses.pause();
    // aynı bölümden devam: yeni kayıtta bu bölümün (yoksa sonraki bölümün) başı
    var hedef = veri[id].kipler[yeni].kisimlar.filter(function (x) { return x.b >= b; })[0];
    yukle(yeni, hedef ? hedef.bas : 0);
    if (caliyor) calis();
    if (!el.liste.hidden) listeCiz();
  }

  function medyaBilgi(k) {
    if (!('mediaSession' in navigator) || !window.MediaMetadata) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: bolumAdi(k.b) + ' · ' + ETIKET[k.p],
      artist: 'Risale Sohbet',
      album: ders().baslik,
      artwork: [{ src: 'ikon/ikon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'ikon/ikon-512.png', sizes: '512x512', type: 'image/png' }],
    });
  }
  function medyaOturumu() {
    if (!('mediaSession' in navigator)) return;
    var m = navigator.mediaSession;
    function ayarla(ad, f) { try { m.setActionHandler(ad, f); } catch (e) {} }
    ayarla('play', calis);
    ayarla('pause', function () { ses.pause(); });
    ayarla('seekbackward', function () { git(ses.currentTime - 15); });
    ayarla('seekforward', function () { git(ses.currentTime + 15); });
    ayarla('previoustrack', oncekiBolum);
    ayarla('nexttrack', sonrakiBolum);
    ayarla('seekto', function (d) { if (d && d.seekTime != null) git(d.seekTime); });
  }

  function ac(dersId, istenenKip, baslangic) {
    if (!veri[dersId] || !R.dersler[dersId]) return;
    kur();
    if (id === dersId && !el.kok.hidden) {                                     // zaten açık
      if (istenenKip && istenenKip !== kip) { konumKaydet(true); ses.pause(); yukle(istenenKip, baslangic || 0); if (!el.liste.hidden) listeCiz(); }
      else if (baslangic != null) git(baslangic);
      if (ses.paused) calis();
      return;
    }
    if (id) { konumKaydet(true); ses.pause(); }          // başka bir ders dinleniyorduysa yerini sakla
    id = dersId;
    clearTimeout(bekleZamani); takipDurakla = 0; harita = null; cur = { p: -1, w: -2 };
    ayrintiYukle(dersId);
    var kipler = Object.keys(veri[id].kipler);
    yukle(istenenKip && veri[id].kipler[istenenKip] ? istenenKip : kipler.indexOf(kayit.kip) >= 0 ? kayit.kip : kipler[0], baslangic);
    el.kok.hidden = false;
    document.body.classList.add('ses-acik');
    el.liste.hidden = true; el.bolumler.setAttribute('aria-expanded', 'false');
    yukseklik();
    gorunumUygula();
    guncelle();
    calis();
  }

  // ---------- Dinlerken ekran kararmasın ----------
  // Ekran kilidi (Wake Lock): Android Chrome ve iPhone (iOS 16.4 ve sonrası). iPhone'da ana ekrana eklenmiş
  // uygulamada eski iOS sürümleri bunu yok sayabildiği için ayrıca sessiz, görünmez, kısa bir video döngüsü çalar.
  // Duraklatınca, kapatınca ya da "Ekran açık" kapatılınca ikisi de bırakılır; ekran telefonun kendi ayarına döner.
  var ekranKilit = null, uyanik = null;
  var IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function ekranIste() {
    if (!kayit.ekran || !id || ses.paused || document.hidden) return;
    if ('wakeLock' in navigator && !ekranKilit) {
      ekranKilit = 'bekle';
      navigator.wakeLock.request('screen').then(function (k) {
        ekranKilit = k;
        k.addEventListener('release', function () { if (ekranKilit === k) ekranKilit = null; });
        if (ses.paused || !kayit.ekran) ekranBirak();
      }).catch(function () { ekranKilit = null; videoIleUyanik(); });
    }
    if (IOS || !('wakeLock' in navigator)) videoIleUyanik();
  }
  function videoIleUyanik() {
    if (!kayit.ekran || ses.paused) return;
    if (!uyanik) {
      uyanik = document.createElement('video');
      uyanik.setAttribute('playsinline', ''); uyanik.setAttribute('muted', ''); uyanik.setAttribute('aria-hidden', 'true');
      uyanik.muted = true; uyanik.loop = true; uyanik.preload = 'auto'; uyanik.disableRemotePlayback = true;
      uyanik.className = 'oyn-uyanik';
      uyanik.src = 'ses/uyanik.mp4';
      document.body.appendChild(uyanik);
    }
    var s = uyanik.play(); if (s && s.catch) s.catch(function () {});
  }
  function ekranBirak() {
    if (ekranKilit && ekranKilit !== 'bekle') ekranKilit.release().catch(function () {});
    ekranKilit = null;
    if (uyanik) uyanik.pause();
  }

  function kapat() {
    if (!el.kok) return;
    konumKaydet(true); ses.pause(); ekranBirak();
    takipTemizle();
    el.kok.hidden = true;
    sekilModu = false; sekilBastir = false;
    document.body.classList.remove('ses-acik', 'oyn-kucuk', 'sekil-anlatiliyor');
    if (mini) mini.hidden = true;
    document.documentElement.style.removeProperty('--oyn-h');
    document.querySelectorAll('.bolum.dinleniyor').forEach(function (x) { x.classList.remove('dinleniyor'); });
    if (uykuZamani) { clearTimeout(uykuZamani); uykuZamani = null; uykuIndeks = 0; }
    if ('mediaSession' in navigator) navigator.mediaSession.metadata = null;
    id = null; harita = null;
  }

  // Başka sayfaya gidip dönünce işaret yeniden konsun
  // ---------- Dokun, buradan dinle ----------
  // Ders sayfasında okunan bir paragrafa (ya da şekle) dokununca küçük bir "Buradan dinle" düğmesi çıkar.
  // Basınca kayıt o kelimeden başlar. Risale metnine dokunulduysa "Risale + açıklama" kaydına geçilir.
  var cip = null, cipHedef = null, cipZamani = 0;
  function cipGizle() { if (cip && !cip.hidden) cip.hidden = true; cipHedef = null; clearTimeout(cipZamani); }
  function dokunulan(e) {
    var m = location.hash.match(/^#\/([^/]+)(?:\/\d+)?$/), dersId = m && m[1];
    if (!dersId || !veri[dersId] || !R.dersler[dersId] || !e.target.closest) return null;
    if (e.target.closest('a, button, input, textarea, select, label, summary, .not, .not-kutu, .pekistir, .bolum-araclar')) return null;
    var sel = window.getSelection && window.getSelection();
    if (sel && !sel.isCollapsed && String(sel).trim()) return null;
    var bolum = e.target.closest('section.bolum[id^="b"]');
    if (!bolum) return null;
    var b = Number(bolum.id.slice(1)), p = e.target.closest('figure.sekil, .metin p, .aciklama > p, .ornek > p, .bolum > h2');
    if (!p || !bolum.contains(p)) return null;
    var tur, i = 0;
    if (p.matches('h2')) tur = 'baslik';                       // bölüm başlığı: bölümün başından, Risale metniyle
    else if (p.matches('figure.sekil')) tur = 'sekil';
    else if (p.closest('.metin')) { tur = 'metin'; var kap = p.closest('.metin'); i = Array.prototype.indexOf.call(kap.children, p.closest('.metin > *')); }
    else { tur = p.parentElement.classList.contains('ornek') ? 'ornek' : 'aciklama'; i = Array.prototype.indexOf.call(p.parentElement.querySelectorAll(':scope > p'), p); }
    var node = null, off = 0;
    if (document.caretPositionFromPoint) { var cp = document.caretPositionFromPoint(e.clientX, e.clientY); if (cp) { node = cp.offsetNode; off = cp.offset; } }
    else if (document.caretRangeFromPoint) { var cr = document.caretRangeFromPoint(e.clientX, e.clientY); if (cr) { node = cr.startContainer; off = cr.startOffset; } }
    if (node && !p.contains(node)) node = null;
    return { ders: dersId, b: b, tur: tur, i: i, el: p, node: node, off: off };
  }
  function cipGoster(h, x, y) {
    if (!cip) {
      cip = document.createElement('button');
      cip.type = 'button'; cip.className = 'buradan'; cip.hidden = true;
      cip.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>Buradan dinle';
      cip.addEventListener('click', function (e) { e.stopPropagation(); var h2 = cipHedef; cipGizle(); if (h2) buradan(h2); });
      document.body.appendChild(cip);
    }
    cipHedef = h; cip.hidden = false;
    var w = cip.offsetWidth, hh = cip.offsetHeight, ust = document.getElementById('ust'), ustAlt = ust ? Math.max(0, ust.getBoundingClientRect().bottom) : 0;
    var top = y - hh - 18; if (top < ustAlt + 8) top = y + 22;
    cip.style.left = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2)) + 'px';
    cip.style.top = top + 'px';
    clearTimeout(cipZamani); cipZamani = setTimeout(cipGizle, 5000);
  }
  // dokunulan yerdeki kelimenin kayıttaki zamanı (bulunamazsa paragrafın ya da bölümün başı)
  function buradan(h) {
    var v = veri[h.ders];
    if (!v) return;
    var istenen = h.tur === 'metin' || h.tur === 'baslik' || !v.kipler[kip] ? 'tam' : (id === h.ders && !(el.kok && el.kok.hidden) ? kip : kayit.kip);
    if (!v.kipler[istenen]) istenen = v.kipler.tam ? 'tam' : Object.keys(v.kipler)[0];
    ayrintiYukle(h.ders, function () {
      var ay = ayrinti[h.ders], kv = ay && ay.kipler && ay.kipler[istenen], t = null;
      var x = kv && kv.par && kv.par.filter(function (p) { return p.b === h.b && p.p === h.tur && p.i === h.i; })[0];
      if (x && x.t.length) {
        t = x.t[0] / 100;
        if (h.tur !== 'sekil' && h.tur !== 'baslik' && h.node) {
          var D = ekranKelimeleri(h.el), esl = hizala(D.map(function (d) { return d.k; }), x.k), sec = -1;
          for (var d = 0; d < D.length; d++) {
            if (esl[d] < 0) continue;
            var once = D[d].n === h.node ? D[d].s <= h.off : !!(D[d].n.compareDocumentPosition(h.node) & Node.DOCUMENT_POSITION_FOLLOWING);
            if (once || sec < 0) sec = d;
            if (!once) break;
          }
          if (sec >= 0) t = x.t[esl[sec]] / 100;
        }
      } else {
        var k = v.kipler[istenen].kisimlar.filter(function (k) { return k.b >= h.b; })[0];
        t = k ? k.bas : 0;
      }
      ac(h.ders, istenen, Math.max(0, t - 0.2));
      takibeDon();
    });
  }
  (K.govde || document.body).addEventListener('click', function (e) {
    var h = dokunulan(e);
    if (!h) { cipGizle(); return; }
    cipGoster(h, e.clientX, e.clientY);
  });
  document.addEventListener('click', function (e) {
    var g = K.govde || document.body;
    if (cip && !cip.hidden && !g.contains(e.target) && !cip.contains(e.target)) cipGizle();
  });
  // kullanıcı kaydırınca kaybolur (takibin kendi kaydırması kapatmaz)
  ['touchmove', 'wheel'].forEach(function (ad) { window.addEventListener(ad, function () { if (cip && !cip.hidden) cipGizle(); }, { passive: true }); });

  // İçindekilerden bir bölüme gidilince başlığın yanında "Buradan dinle" çıkar
  function baslikCipi(dersId, b) {
    var h2 = document.querySelector('#b' + b + ' > h2');
    if (!h2 || location.hash.split('/')[1] !== dersId) return;
    var r = h2.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    cipGoster({ ders: dersId, b: b, tur: 'baslik', i: 0, el: h2, node: null, off: 0 }, r.left + Math.min(r.width / 2, 110), r.top + r.height / 2);
  }

  window.addEventListener('hashchange', function () {
    cipGizle();
    var m = location.hash.match(/^#\/([^/]+)\/(\d+)$/);
    if (m && veri[m[1]] && R.dersler[m[1]]) setTimeout(function () { baslikCipi(m[1], Number(m[2])); }, 300);
    if (!id) return;
    setTimeout(function () { if (sonBolum !== null) vurgula(sonBolum); takipGuncelle(); }, 0);
  });

  R.ses = {
    var: function (dersId) { return !!veri[dersId]; },
    sure: function (dersId) { return veri[dersId] ? veri[dersId].kipler.tam ? veri[dersId].kipler.tam.sure : 0 : 0; },
    ac: ac,
    duraklat: function () { if (!ses.paused) ses.pause(); },
  };
})();
