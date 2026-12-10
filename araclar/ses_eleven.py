#!/usr/bin/env python3
"""
Derslerin sesli anlatımını ElevenLabs ile üretir (ses_uret.py'nin Piper yerine ElevenLabs kullanan eşi).

GitHub Actions'ta çalışır (.github/workflows/ses-eleven.yml); anahtar depo sırrından gelir: ELEVENLABS_API_KEY.
  İstek:  araclar/eleven-istek.json   {"ses": "<voice id>", "ses_adi": "Celil", "dersler": ["ders-id", ...]}
  Çıktı:  ses/<ders>-tam.mp3, ses/<ders>-ozet.mp3, ses/<ders>.json, ses/liste.js (ses_uret.py ile aynı biçim)

- Okuma kuralları ses_uret.py ile aynı (parantez içleri okunmaz...); sadece â, î, û korunur.
- "Sadece açıklama" kaydı, "Risale + açıklama" kaydının aynı paragraflarından kurulur; her paragraf bir kez
  ücretlendirilir.
- Kelime zamanları ElevenLabs'in harf hizalamasından gelir (kesin).
- Üretilen her paragraf .onbellek/ klasöründe saklanır; iş yarıda kalırsa ikinci denemede yeniden ödenmez.
- Krediler yetmeyecekse hiç başlamaz.
"""
import base64
import concurrent.futures as cf
import hashlib
import json
import os
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
import wave

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(KOK, 'araclar'))
import ses_uret as S  # noqa: E402

API = 'https://api.elevenlabs.io/v1'
SR = 24000
ONBELLEK = os.path.join(KOK, '.onbellek')
SAHTE = os.environ.get('ELEVEN_SAHTE') == '1'     # deneme: API'ye gitmeden sahte ses üretir


def istek(yol, govde=None, deneme=5):
    anahtar = os.environ.get('ELEVENLABS_API_KEY', '')
    veri = json.dumps(govde).encode() if govde is not None else None
    for i in range(deneme):
        r = urllib.request.Request(API + yol, data=veri, method='POST' if veri else 'GET',
                                   headers={'xi-api-key': anahtar, 'Content-Type': 'application/json', 'Accept': 'application/json'})
        try:
            with urllib.request.urlopen(r, timeout=180) as y:
                return json.loads(y.read().decode())
        except urllib.error.HTTPError as e:
            mesaj = e.read().decode(errors='replace')[:400]
            if e.code in (429, 500, 502, 503, 504) and i < deneme - 1:
                time.sleep(4 * (i + 1))
                continue
            raise RuntimeError('HTTP %d %s: %s' % (e.code, yol.split('?')[0], mesaj))
        except (urllib.error.URLError, TimeoutError) as e:
            if i < deneme - 1:
                time.sleep(4 * (i + 1))
                continue
            raise RuntimeError('Bağlantı hatası: %s' % e)


def sahte_ses(metin):
    """API'siz deneme: her harf 0.06 sn, kısa bir ton."""
    sure = max(0.4, len(metin) * 0.06)
    with tempfile.TemporaryDirectory() as t:
        f = os.path.join(t, 's.mp3')
        subprocess.check_call(['ffmpeg', '-loglevel', 'error', '-f', 'lavfi', '-i', 'sine=frequency=220:duration=%.2f' % sure,
                               '-ar', '44100', '-ac', '1', '-b:a', '64k', f])
        ses = base64.b64encode(open(f, 'rb').read()).decode()
    bas = [i * 0.06 for i in range(len(metin))]
    return {'audio_base64': ses, 'alignment': {'characters': list(metin), 'character_start_times_seconds': bas,
                                               'character_end_times_seconds': [b + 0.06 for b in bas]}}


def seslendir(ayar, metin, onceki, sonraki):
    """Bir paragrafı seslendirir (önbellekli). Döner: {'pcm': bytes (24 kHz, 16 bit, mono), 'kel': [...], 'bas': [...], 'son': sn}"""
    anahtar = hashlib.sha1(json.dumps([ayar['ses'], ayar['model'], ayar['dil'], metin, onceki, sonraki]).encode()).hexdigest()
    yol = os.path.join(ONBELLEK, anahtar + '.json')
    if os.path.exists(yol):
        y = json.load(open(yol))
        yeni = False
    else:
        if SAHTE:
            y = sahte_ses(metin)
        else:
            govde = {'text': metin, 'model_id': ayar['model']}
            if ayar['dil']:
                govde['language_code'] = 'tr'
            if onceki:
                govde['previous_text'] = onceki
            if sonraki:
                govde['next_text'] = sonraki
            y = istek('/text-to-speech/%s/with-timestamps?output_format=mp3_44100_128' % ayar['ses'], govde)
        os.makedirs(ONBELLEK, exist_ok=True)
        json.dump(y, open(yol + '.tmp', 'w'))
        os.replace(yol + '.tmp', yol)
        yeni = True
    mp3 = base64.b64decode(y['audio_base64'])
    pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', 'pipe:0', '-f', 's16le', '-ac', '1', '-ar', str(SR), 'pipe:1'],
                         input=mp3, stdout=subprocess.PIPE, check=True).stdout
    h = y.get('alignment') or y.get('normalized_alignment') or {}
    harf, bas_z, son_z = h.get('characters') or [], h.get('character_start_times_seconds') or [], h.get('character_end_times_seconds') or []
    kel, bas, simdiki, ilk = [], [], '', None
    for c, b in zip(harf + [' '], bas_z + [0]):
        if c.isspace():
            if simdiki:
                k = S.norm(simdiki)
                if k:
                    kel.append(k)
                    bas.append(ilk)
            simdiki, ilk = '', None
        else:
            if not simdiki:
                ilk = b
            simdiki += c
    son = son_z[-1] if son_z else len(pcm) / 2 / SR
    return {'pcm': pcm, 'kel': kel, 'bas': bas, 'son': min(son, len(pcm) / 2 / SR), 'yeni': yeni, 'harf': len(metin)}


def ders_isleri(d):
    """Her iki kipin senaryosu ve seslendirilecek benzersiz paragraflar (bağlamıyla)."""
    # ses_kipleri: ['ozet'] olan derste (metni Mecit okur) sadece açıklamalar seslendirilir
    istenen = d.get('ses_kipleri') or ['tam', 'ozet']
    kipler = {k: S.senaryo(d, k, sapka=True) for k in istenen}
    # bağlam (önceki/sonraki paragraf) şekil anlatımları olmadan kurulur; böylece önceden üretilenler önbellekten gelir
    sira = [p for _, tur, paras in kipler[istenen[0]] if tur != 'sekil' for _, p in paras]
    isler = {}
    for kip in istenen:
        for _, _, paras in kipler[kip]:
            for _, p in paras:
                if p in isler:
                    continue
                # kısa başlık ve etiketler bağlamsız üretilir; böylece aynı metin bir kez ödenir
                if len(p) < 60 or p not in sira:
                    isler[p] = ('', '')
                else:
                    i = sira.index(p)
                    isler[p] = (sira[i - 1][-300:] if i > 0 else '', sira[i + 1][:300] if i + 1 < len(sira) else '')
    return kipler, isler


def kip_kur(ders_id, kip, senaryo, sesler, hedef):
    parcalar, kisimlar, par, toplam = [], [], [], 0      # toplam: örnek sayısı

    def bos(sn):
        nonlocal toplam
        n = int(sn * SR)
        parcalar.append(b'\0\0' * n)
        toplam += n

    for bi, tur, paras in senaryo:
        kisimlar.append({'b': bi, 'p': tur, 'bas': round(toplam / SR, 2)})
        for i, (pi, p) in enumerate(paras):
            s = sesler[p]
            t0 = toplam / SR
            if pi is not None:
                par.append({'b': bi, 'p': tur, 'i': pi, 'k': s['kel'],
                            't': [int(round((t0 + z) * 100)) for z in s['bas']], 'e': int(round((t0 + s['son']) * 100))})
            parcalar.append(s['pcm'])
            toplam += len(s['pcm']) // 2
            bos(0.35 if (i < len(paras) - 1 and len(p) < 60) else 0.6)
        bos(0.7)
    with tempfile.TemporaryDirectory() as tmp:
        wav = os.path.join(tmp, 'k.wav')
        with wave.open(wav, 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes(b''.join(parcalar))
        subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav,
                               '-af', 'loudnorm=I=-18:TP=-3:LRA=9,alimiter=limit=0.89', '-ac', '1', '-ar', str(SR),
                               '-c:a', 'libmp3lame', '-b:a', '48k', hedef])
    ozet = hashlib.md5(open(hedef, 'rb').read()).hexdigest()[:8]
    return {'dosya': 'ses/' + os.path.basename(hedef) + '?v=' + ozet, 'sure': round(toplam / SR, 1), 'kisimlar': kisimlar, 'par': par}


def model_sec(ses):
    """Türkçe okuyabilen en yeni modeli dener; kelime zamanlı üretim olmazsa bir sonrakine geçer."""
    if SAHTE:
        return 'sahte', False
    istenen = os.environ.get('ELEVEN_MODEL')
    adaylar = [istenen] if istenen else []
    try:
        modeller = istek('/models')
        print('Modeller:', ', '.join(m.get('model_id', '?') for m in modeller))
        tr = [m['model_id'] for m in modeller if m.get('can_do_text_to_speech')
              and any((l.get('language_id') or '').lower() in ('tr', 'tur', 'turkish') for l in (m.get('languages') or []))]
        adaylar += [m for m in tr if 'v4' in m] + [m for m in tr if 'v3' in m] + ['eleven_multilingual_v2']
    except Exception as e:
        print('Model listesi alınamadı:', e)
        adaylar += ['eleven_multilingual_v2']
    for m in dict.fromkeys(adaylar):
        for dil in (True, False):
            govde = {'text': 'Bismillah. Bu bir denemedir.', 'model_id': m}
            if dil:
                govde['language_code'] = 'tr'
            try:
                y = istek('/text-to-speech/%s/with-timestamps?output_format=mp3_44100_128' % ses, govde, deneme=2)
                if (y.get('alignment') or {}).get('characters'):
                    print('Seçilen model: %s (dil zorlama: %s)' % (m, 'evet' if dil else 'hayır'))
                    return m, dil
            except Exception as e:
                print('  %s / dil=%s olmadı: %s' % (m, dil, e))
    sys.exit('Hiçbir model kelime zamanlı ses üretemedi.')


def main():
    if not SAHTE and not os.environ.get('ELEVENLABS_API_KEY'):
        sys.exit('ELEVENLABS_API_KEY yok: GitHub > Settings > Secrets and variables > Actions altına eklenmeli.')
    cfg = json.load(open(os.path.join(KOK, 'araclar', 'eleven-istek.json'), encoding='utf-8'))
    dersler = [S.ders_oku(i) for i in cfg['dersler']]
    isler = {d['id']: ders_isleri(d) for d in dersler}
    model, dil = model_sec(cfg['ses'])
    ayar = {'ses': cfg['ses'], 'model': model, 'dil': dil}

    # kredi denetimi (önbellekte olanlar sayılmaz)
    def onbellekte(p, ob):
        k = hashlib.sha1(json.dumps([ayar['ses'], ayar['model'], ayar['dil'], p, ob[0], ob[1]]).encode()).hexdigest()
        return os.path.exists(os.path.join(ONBELLEK, k + '.json'))
    gerek = sum(len(p) for _, (_, iss) in isler.items() for p, ob in iss.items() if not onbellekte(p, ob))
    print('Seslendirilecek harf: %d' % gerek)
    if not SAHTE:
        try:
            ab = istek('/user/subscription')
            kalan = ab.get('character_limit', 0) - ab.get('character_count', 0)
            print('Kalan kredi: %d' % kalan)
            if gerek > kalan - 500:
                sys.exit('Kredi yetmiyor: %d gerekli, %d kaldı.' % (gerek, kalan))
        except RuntimeError as e:
            print('Kredi bilgisi alınamadı (devam):', e)

    for d in dersler:
        kipler, iss = isler[d['id']]
        print('== %s: %d paragraf' % (d['id'], len(iss)), flush=True)
        sesler, harcanan = {}, 0
        with cf.ThreadPoolExecutor(max_workers=3) as hav:
            gelecek = {hav.submit(seslendir, ayar, p, ob[0], ob[1]): p for p, ob in iss.items()}
            for n, f in enumerate(cf.as_completed(gelecek), 1):
                p = gelecek[f]
                sesler[p] = f.result()
                if sesler[p]['yeni']:
                    harcanan += sesler[p]['harf']
                if n % 20 == 0 or n == len(gelecek):
                    print('  %d/%d paragraf hazır' % (n, len(gelecek)), flush=True)
        sonuc = {'ses': 'elevenlabs:' + cfg.get('ses_adi', cfg['ses']), 'kipler': {}}
        for kip in kipler:
            if kip == 'ozet' and len(kipler[kip]) <= 1:      # açıklaması olmayan ders (sohbet hazırlığı): özet kipi yok
                continue
            hedef = os.path.join(KOK, 'ses', '%s-%s.mp3' % (d['id'], kip))
            sonuc['kipler'][kip] = kip_kur(d['id'], kip, kipler[kip], sesler, hedef)
            print('  %s: %.1f dk, %.1f MB' % (kip, sonuc['kipler'][kip]['sure'] / 60, os.path.getsize(hedef) / 1048576))
        sonuc['ver'] = hashlib.md5(''.join(k['dosya'] for k in sonuc['kipler'].values()).encode()).hexdigest()[:8]
        with open(os.path.join(KOK, 'ses', d['id'] + '.json'), 'w', encoding='utf-8') as f:
            json.dump(sonuc, f, ensure_ascii=False, separators=(',', ':'))
        print('  harcanan: %d harf' % harcanan, flush=True)
    S.liste_yaz()
    print('Bitti.')


if __name__ == '__main__':
    main()
