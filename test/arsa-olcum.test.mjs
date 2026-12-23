import { createRequire } from 'module';
import assert from 'assert';
const O = createRequire(import.meta.url)('../arsa-olcum.js');
// 40 × 25 m kare parsel (enlem 37,77): alan ~1000 m², 5 m çekme sonrası 30 × 15 = 450 m²
const lat = 37.77, kx = Math.cos(lat * Math.PI / 180) * 111320, ky = 110540;
const halka = [[29, lat], [29 + 40 / kx, lat], [29 + 40 / kx, lat + 25 / ky], [29, lat + 25 / ky], [29, lat]];
const n = O.duzle(halka);
assert(Math.abs(O.alan(n) - 1000) < 1, 'alan ' + O.alan(n));
const z = O.izgara(n, 5);
assert(Math.abs(z.kalan - 450) < 25, 'kalan ' + z.kalan);
const eb = O.enBuyuk(z, 1e9);
assert(eb >= 400 && eb <= 450, 'en büyük ' + eb);
assert(O.sigdir(z, 200) && !O.sigdir(z, 600));
assert.equal(O.enBuyuk(z, 120), 120);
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
console.log('tamam', { kalan: Math.round(z.kalan), eb, ebL });
