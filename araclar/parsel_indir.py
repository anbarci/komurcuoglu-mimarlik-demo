#!/usr/bin/env python3
"""Denizli Büyükşehir açık servisinden parselleri yerel SQLite'a indirir (.yerel/parsel.sqlite).

Kullanım: python3 parsel_indir.py            bütün ilçeler
          python3 parsel_indir.py 6157 6156  yalnız bu ilçeler (ilce_objectid_tapu)

Veri önce parsel.yeni.sqlite'a iner; bütün ilçelerin sayısı servisinkiyle tutunca eskisinin yerine geçer.
Yarıda kalırsa aynı komut kaldığı yerden sürer. Servis yanıt vermezse bekleyip yeniden dener.
"""
import json, os, sqlite3, sys, time, urllib.parse, urllib.request

ARC = 'https://cbsportal.denizli.bel.tr/server/rest/services/megsis/tkgm_parsel/MapServer/0/query'
SAYFA = 2000
VAZGEC = 6 * 3600  # servis bu kadar süre hiç yanıt vermezse dur
HEDEF = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '.yerel'))
DB, YENI = os.path.join(HEDEF, 'parsel.sqlite'), os.path.join(HEDEF, 'parsel.yeni.sqlite')
ALAN = 'parsel_objectid,adano,parselno,tapualan,tapucinsaciklama,tapumahallead,mahalle_tapukimlikno,ilce_objectid_tapu,ilcead'


def yaz(*a):
    print(time.strftime('%H:%M:%S'), *a, flush=True)


def cek(**p):
    url = ARC + '?' + urllib.parse.urlencode(p)
    bas, bekle = time.time(), 5
    while True:
        try:
            with urllib.request.urlopen(url, timeout=90) as r:
                d = json.load(r)
            if 'error' in d: raise RuntimeError(d['error'])
            return d
        except Exception as e:
            if time.time() - bas > VAZGEC: raise
            yaz(f'servis yanıt vermedi ({e}), {bekle} sn sonra yeniden')
            time.sleep(bekle)
            bekle = min(bekle * 2, 300)


def ilceler():
    d = cek(where='1=1', outFields='ilce_objectid_tapu,ilcead', returnDistinctValues='true', returnGeometry='false', f='json')
    r = {f['attributes']['ilce_objectid_tapu']: f['attributes']['ilcead'] for f in d['features']}
    return {int(k): v for k, v in r.items() if k is not None}


def indir(db, ilce):
    """Nesne no'suna göre ilerler; offset gibi derinleştikçe yavaşlamaz, yarıda kalırsa son kayıttan sürer."""
    son, okunan = db.execute('SELECT son, okunan FROM ilerleme WHERE ilce_id=?', (ilce,)).fetchone() or (-1, 0)
    beklenen = cek(where=f'ilce_objectid_tapu={ilce}', returnCountOnly='true', f='json')['count']
    while okunan < beklenen:
        d = cek(where=f'ilce_objectid_tapu={ilce} AND parsel_objectid>{son}', outFields=ALAN, orderByFields='parsel_objectid',
                resultRecordCount=SAYFA, outSR=4326, returnGeometry='true', f='geojson')
        ozl = d.get('features', [])
        if not ozl: break
        satir = []
        for f in ozl:
            p, g = f['properties'], f.get('geometry')
            if p.get('mahalle_tapukimlikno') is None or g is None: continue
            satir.append((ilce, p.get('ilcead') or '', int(p['mahalle_tapukimlikno']), p.get('tapumahallead') or '',
                          str(p.get('adano', '')), str(p.get('parselno', '')), float(p.get('tapualan') or 0),
                          p.get('tapucinsaciklama') or '', json.dumps(g, separators=(',', ':'))))
        son, okunan = max(f['properties']['parsel_objectid'] for f in ozl), okunan + len(ozl)
        with db:
            db.executemany('INSERT INTO parsel VALUES (?,?,?,?,?,?,?,?,?)', satir)
            db.execute('INSERT OR REPLACE INTO ilerleme VALUES (?,?,?)', (ilce, son, okunan))
        time.sleep(0.2)
    return beklenen, okunan


def main():
    os.makedirs(HEDEF, exist_ok=True)
    db = sqlite3.connect(YENI)
    db.executescript('''CREATE TABLE IF NOT EXISTS parsel(
        ilce_id INTEGER, ilce TEXT, mahalle_id INTEGER, mahalle TEXT,
        adano TEXT, parselno TEXT, tapualan REAL, nitelik TEXT, geom TEXT);
      CREATE TABLE IF NOT EXISTS bilgi(anahtar TEXT PRIMARY KEY, deger TEXT);
      CREATE TABLE IF NOT EXISTS ilerleme(ilce_id INTEGER PRIMARY KEY, son INTEGER, okunan INTEGER);''')
    hepsi = ilceler()
    secili = [int(x) for x in sys.argv[1:]] or sorted(hepsi)
    eksik = []
    for i, ilce in enumerate(secili, 1):
        beklenen, okunan = indir(db, ilce)
        yaz(f'{i}/{len(secili)} {hepsi.get(ilce, ilce)}: {okunan} / {beklenen}')
        if okunan != beklenen: eksik.append(ilce)
    if eksik: sys.exit(f'sayısı tutmayan ilçeler: {eksik}; eski veri yerinde duruyor')
    with db:
        db.execute('CREATE INDEX IF NOT EXISTS ix_ap ON parsel(mahalle_id, adano, parselno)')
        db.execute('CREATE INDEX IF NOT EXISTS ix_ilce ON parsel(ilce_id)')
        db.execute('INSERT OR REPLACE INTO bilgi VALUES ("guncelleme", ?)', (time.strftime('%Y-%m-%d %H:%M'),))
        db.execute('DROP TABLE ilerleme')
    n = db.execute('SELECT COUNT(*) FROM parsel').fetchone()[0]
    db.close()
    os.replace(YENI, DB)
    yaz(f'BİTTİ: {n} parsel, {DB}')


if __name__ == '__main__':
    main()
