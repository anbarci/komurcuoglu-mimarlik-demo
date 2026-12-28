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
  ['ARSA', ''], ['HİDRANT', 'evsiz'], ['DEVLET KARAYOLU', 'evsiz'], ['NATO PETROL BORU HATTI', 'evsiz'], ['PLON YERİ', 'evsiz'], ['Vana Yeri', 'evsiz'], ['Yol Fazlası Arsa', ''], ['Bahçeli Kargir Ev', ''], ['Avlulu Kerpiç Ev', ''], ['', ''], [null, '']]) assert.equal(O.tur(n), b, n);
// Afyon, Manisa: çift kayıtta yenisi üstte, aynı çizim tek, boş sonuç
const af = (x, tapualan, sistemkayittarihi) => ({ geometry: { type: 'Polygon', coordinates: [[[x, 38], [x + 1, 38], [x, 39], [x, 38]]] }, properties: { tapualan, tapucinsaciklama: ' ', sistemkayittarihi } });
const cift = O.parselSec([af(30, 0, 1), af(31, 715.69, 2)], 'AFYONKARAHİSAR', 'SANDIKLI', 'SORKUN', '364/1').secenek;
assert.deepEqual(cift.map(x => [x.alan, x.nitelik]), [[715.69, ''], [0, '']]);
assert.equal(O.parselSec([af(30, 5, 1), af(30, 5, 2)], 'AFYONKARAHİSAR', 'A', 'B', '0/1').ozet, 'AFYONKARAHİSAR A B 0/1');
assert.equal(O.parselSec([], 'X', 'A', 'B', '0/1'), undefined);

console.log('tamam', { kalan: Math.round(z.kalan), eb, ebL });
