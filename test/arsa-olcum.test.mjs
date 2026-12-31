import { createRequire } from 'module';
import assert from 'assert';
const O = createRequire(import.meta.url)('../arsa-olcum.js');
// 40 × 25 m kare parsel (enlem 37,77): alan ~1000 m², 5 m çekme sonrası 30 × 15 = 450 m²
const lat = 37.77, kx = 88106.6, ky = 110992.9; // WGS84, 37,77° enleminde bir derece
const halka = [[29, lat], [29 + 40 / kx, lat], [29 + 40 / kx, lat + 25 / ky], [29, lat + 25 / ky], [29, lat]];
const n = O.duzle(halka);
assert(Math.abs(O.alan(n) - 1000) < 1, 'alan ' + O.alan(n));
const z = O.izgara(n, 5);
assert(Math.abs(z.kalan - 450) < 25, 'kalan ' + z.kalan);
const eb = O.enBuyuk(z, 1e9);
assert(eb >= 400 && eb <= 450, 'en büyük ' + eb);
assert(O.sigdir(z, 200) && !O.sigdir(z, 600));
assert.equal(O.enBuyuk(z, 120), 120);
// ev istenen noktaya oturur, dışarı çekilince çekme sınırında durur
const yr = (o) => { const y = O.sigdir(z, 100, o); return [y.x + y.g / 2, y.y + y.d / 2, y]; };
assert(Math.hypot(yr([15, 12.5])[0] - 15, yr([15, 12.5])[1] - 12.5) < .8, 'istenen yer');
const kose = yr([-50, -50])[2];
assert(Math.abs(kose.x - 5) < .6 && Math.abs(kose.y - 5) < .6, 'köşede ' + kose.x + ' ' + kose.y);
// L biçimli parsel: kol genişliği 10 m, 3 m çekmeyle en büyük ev 4 m'lik koldan büyük olamaz
const L = [[0,0],[40,0],[40,10],[10,10],[10,40],[0,40]].map(([x,y]) => [29 + x / kx, lat + y / ky]);
const zL = O.izgara(O.duzle(L), 3);
const ebL = O.enBuyuk(zL, 1e9);
assert(ebL > 0 && ebL <= 4 * 34 + 10, 'L ' + ebL);
// ortasında 10 × 10 m başka parsel olan arsa: delik alandan ve yapılabilir bölgeden düşer
const kare = (x, y, g, d) => [[x, y], [x + g, y], [x + g, y + d], [x, y + d], [x, y]].map(([a, b]) => [29 + a / kx, lat + b / ky]);
const nD = O.duzle(kare(0, 0, 40, 25), [kare(15, 7.5, 10, 10)]);
assert(Math.abs(O.alan(nD) - 900) < 1, 'delikli alan ' + O.alan(nD));
const zD = O.izgara(nD, 0);
assert(Math.abs(zD.kalan - 900) < 25, 'delikli kalan ' + zD.kalan);
assert(O.enBuyuk(zD, 1e9) <= 15 * 25, 'ev deliğin üstüne binemez');
// Acıpayam 292/3: uzun kenara paralel ev 1.190 m², çevrilince belirgin büyür
const egik = [[29.2163859, 37.1347858], [29.2159982, 37.1347722], [29.2155307, 37.1347018], [29.2152385, 37.1346579], [29.2155879, 37.1342973], [29.2160831, 37.1342084], [29.2162414, 37.1343879], [29.2163859, 37.1347858]];
assert(O.enIyi(egik, [], 5, 1e9).tekKat > 1.2 * O.enBuyuk(O.izgara(O.duzle(egik), 5), 1e9));
assert.equal(O.enIyi(halka, [], 5, 120).tekKat, 120);
for (const [n, b] of [['TARLA', 'tarim'], ['KARGİR EV VE TARLA', 'tarim'], ['ZEYTİNLİK', 'tarim'], ['Bağ', 'tarim'], ['Sebze Bahçesi', 'tarim'],
  ['YALNIZMEZAR DEVLET ORMANI', 'evsiz'], ['-KANAL---', 'evsiz'], ['Kanal Ve Yol', 'evsiz'], ['MERA', 'evsiz'], ['Göl Sahası', 'evsiz'], ['Tarla (Kanal)', 'tarim'],
  ['DİREK YERİ', 'evsiz'], ['Kargir Cami Ve Avlusu', 'evsiz'], ['İlkokul Ve Bahçesi', 'evsiz'], ['Çeşme', 'evsiz'], ['Su Deposu', 'evsiz'], ['NAR BAHÇESİ', 'tarim'], ['Elmalık', 'tarim'],
  ['Kuyu Ve Arsası', ''], ['Kargir Ev Ve Çeşme', ''], ['Okul Lojmanı Ve Arsası', ''], ['4 KATLI BETONARME APARTMAN VE ARSASI', ''],
  ['İbadet Alanı', 'evsiz'], ['Elektrik Direği Yeri', 'evsiz'], ['Spor Sahası', 'evsiz'], ['Kabristan', 'evsiz'], ['Kargir Fabrika Binası Ve Trafo', ''], ['İbadet Alanı Ve Köy Odası', ''], ['Trafo Binası', 'evsiz'], ['Cami Ve Dükkanları', 'evsiz'], ['ARSA', ''], ['HİDRANT', 'evsiz'], ['DEVLET KARAYOLU', 'evsiz'], ['NATO PETROL BORU HATTI', 'evsiz'], ['PLON YERİ', 'evsiz'], ['Vana Yeri', 'evsiz'], ['Yol Fazlası Arsa', ''], ['Bahçeli Kargir Ev', ''], ['Avlulu Kerpiç Ev', ''], ['', ''], [null, '']]) assert.equal(O.tur(n), b, n);
// Afyon, Manisa: çift kayıtta yenisi üstte, aynı çizim tek, boş sonuç
const af = (x, tapualan, sistemkayittarihi) => ({ geometry: { type: 'Polygon', coordinates: [[[x, 38], [x + 1, 38], [x, 39], [x, 38]]] }, properties: { tapualan, tapucinsaciklama: ' ', sistemkayittarihi } });
const cift = O.parselSec([af(30, 0, 1), af(31, 715.69, 2)], 'AFYONKARAHİSAR', 'SANDIKLI', 'SORKUN', '364/1').secenek;
assert.deepEqual(cift.map(x => [x.alan, x.nitelik]), [[715.69, ''], [0, '']]);
assert.equal(O.parselSec([af(30, 5, 1), af(30, 5, 2)], 'AFYONKARAHİSAR', 'A', 'B', '0/1').ozet, 'AFYONKARAHİSAR A B 0/1');
assert.equal(O.parselSec([], 'X', 'A', 'B', '0/1'), undefined);

// dev tarlada ızgara hücresi büyür; ev yine çekme payının içine girmez (en yakın köşe sınıra en az 5 m)
const dev = O.duzle([[29, 37], [29.02, 37.003], [29.018, 37.02], [29.004, 37.016], [29, 37]]), dz = O.izgara(dev, 5);
for (const [i, p] of dev.entries()) {
  const y = O.sigdir(dz, 120, p); assert(y);
  for (const [cx, cy] of [[y.x, y.y], [y.x + y.g, y.y], [y.x, y.y + y.d], [y.x + y.g, y.y + y.d]]) for (const [k, a] of dev.entries()) {
    const b = dev[(k + 1) % dev.length], yon = (b[0] - a[0]) * (cy - a[1]) - (b[1] - a[1]) * (cx - a[0]);
    const s = Math.sign(dev.reduce((t, u, q) => { const v = dev[(q + 1) % dev.length]; return t + u[0] * v[1] - v[0] * u[1]; }, 0));
    assert(s * yon / Math.hypot(b[0] - a[0], b[1] - a[1]) >= 5 - 1e-6, 'köşe ' + i);
  }
}

console.log('tamam', { kalan: Math.round(z.kalan), eb, ebL });
// resimden sınır (Datça, Menteşe): 952 piksel boyunda, sağ altı eksik bir parsel; içinde başka parsel, dışında komşu çizgisi ve üstünde yazı
const N = 1000, cizimYap = (...yollar) => {
  const px = new Uint8ClampedArray(4 * N * N).fill(255);
  for (const y of yollar) y.forEach((p, i) => { const q = y[(i + 1) % y.length], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1])) * 2; for (let t = 0; t <= n; t++) { const k = 4 * ((p[1] + (q[1] - p[1]) * t / n | 0) * N + (p[0] + (q[0] - p[0]) * t / n | 0)); px[k] = px[k + 1] = 0; } });
  for (let y = 300; y < 340; y++) for (let x = 200; x < 300; x++) { const k = 4 * (y * N + x); px[k] = px[k + 1] = 0; px[k + 2] = 128; }
  return px;
};
const dKose = [[0, 0], [1000, 0], [1000, 1000], [0, 1000]], dis = [[24, 100], [976, 60], [900, 500], [600, 940], [100, 900]], ada = [[500, 400], [600, 400], [600, 500], [500, 500]];
const pAlan = r => Math.abs(r.reduce((t, p, i) => { const q = r[(i + 1) % r.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
const cz = O.cizimOku(cizimYap(dis, ada, [[976, 60], [999, 0]]), N, dKose);
assert.equal(cz.coordinates.length, 2, 'dış sınır ve içteki parsel');
assert(Math.abs(pAlan(cz.coordinates[0]) / pAlan(dis) - 1) < .004 && Math.abs(pAlan(cz.coordinates[1]) - 10000) < 300, 'çizim alanı ' + cz.coordinates.map(pAlan));
for (const k of dis) assert(cz.coordinates[0].some(p => Math.hypot(p[0] - k[0], p[1] - k[1]) < 4), 'köşe ' + k);
assert.equal(O.cizimOku(cizimYap(dis, [[500, 0], [500, 999]]), N, dKose), null, 'üstünden çizgi geçen parsel okunmaz');
assert.equal(O.cizimOku(cizimYap(), N, dKose), null);
