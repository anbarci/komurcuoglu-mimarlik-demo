#!/usr/bin/env python3
# Denizli Büyükşehir açık servisinden belirli ilçelerin parsellerini yerel SQLite'a indirir.
# Kullanım: python3 parsel_indir.py 6157 6156   (ilce_objectid_tapu değerleri)
import json, sqlite3, sys, time, urllib.parse, urllib.request, os

ARC = 'https://cbsportal.denizli.bel.tr/server/rest/services/megsis/tkgm_parsel/MapServer/0/query'
SAYFA = 2000
ILCE = [int(x) for x in sys.argv[1:]] or [6157, 6156]
HEDEF = os.path.join(os.path.dirname(__file__), '..', '.yerel')
os.makedirs(HEDEF, exist_ok=True)
DB = os.path.join(HEDEF, 'parsel.sqlite')

def cek(params, deneme=3):
    url = ARC + '?' + urllib.parse.urlencode(params)
    for i in range(deneme):
        try:
            with urllib.request.urlopen(url, timeout=60) as r:
                return json.load(r)
        except Exception as e:
            if i == deneme - 1: raise
            time.sleep(2)

db = sqlite3.connect(DB)
db.execute('''CREATE TABLE IF NOT EXISTS parsel(
  ilce_id INTEGER, ilce TEXT, mahalle_id INTEGER, mahalle TEXT,
  adano TEXT, parselno TEXT, tapualan REAL, nitelik TEXT, geom TEXT)''')
db.execute('CREATE INDEX IF NOT EXISTS ix_ap ON parsel(mahalle_id, adano, parselno)')
db.execute('CREATE INDEX IF NOT EXISTS ix_ilce ON parsel(ilce_id)')
db.execute('CREATE TABLE IF NOT EXISTS bilgi(anahtar TEXT PRIMARY KEY, deger TEXT)')

toplam = 0
db.execute('DELETE FROM parsel')  # her çalıştırmada temiz indir
db.commit()
for ilce in ILCE:
    sayi = cek({'where': f'ilce_objectid_tapu={ilce}', 'returnCountOnly': 'true', 'f': 'json'}).get('count', 0)
    print(f'ilce {ilce}: {sayi} parsel', flush=True)
    offset = 0
    while True:
        d = cek({'where': f'ilce_objectid_tapu={ilce}', 'outFields': 'adano,parselno,tapualan,tapucinsaciklama,tapumahallead,mahalle_tapukimlikno,ilce_objectid_tapu,ilcead',
                 'orderByFields': 'parsel_objectid', 'resultOffset': offset, 'resultRecordCount': SAYFA,
                 'outSR': 4326, 'returnGeometry': 'true', 'f': 'geojson'})
        ozl = d.get('features', [])
        if not ozl: break
        satir = []
        for f in ozl:
            p = f.get('properties', {}); g = f.get('geometry')
            if p.get('mahalle_tapukimlikno') is None or g is None: continue
            satir.append((int(p.get('ilce_objectid_tapu') or ilce), p.get('ilcead') or '',
                          int(p['mahalle_tapukimlikno']), p.get('tapumahallead') or '',
                          str(p.get('adano', '')), str(p.get('parselno', '')),
                          float(p.get('tapualan') or 0), p.get('tapucinsaciklama') or '',
                          json.dumps(g, separators=(',', ':'))))
        db.executemany('INSERT INTO parsel VALUES (?,?,?,?,?,?,?,?,?)', satir)
        db.commit()
        toplam += len(satir)
        offset += SAYFA
        print(f'  {offset} ({toplam} toplam)', flush=True)
        if len(ozl) < SAYFA: break
        time.sleep(0.2)

db.execute('INSERT OR REPLACE INTO bilgi VALUES ("guncelleme", ?)', (time.strftime('%Y-%m-%d %H:%M'),))
db.commit()
n = db.execute('SELECT COUNT(*) FROM parsel').fetchone()[0]
print(f'BİTTİ: {n} parsel, {DB}', flush=True)
db.close()
