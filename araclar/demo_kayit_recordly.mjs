// Recordly için ham kayıt: imleçsiz video + imleç izi (set_pointer_track hedefleri).
// Kullanım: node araclar/demo_kayit_recordly.mjs <çıktı klasörü>   (önizleme sunucusu :4830 açık olmalı)
import { createRequire } from 'module';
import { writeFileSync, mkdirSync } from 'fs';
const require = createRequire('/Users/hiko/Downloads/wpwr/hazermedya/cizim/');
const p = require('puppeteer-core');

const OUT = process.argv[2] || 'docs/video/recordly-medya';
mkdirSync(OUT, { recursive: true });
const W = 1600, H = 900;
const b = await p.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: [`--window-size=${W},${H}`] });
const pg = await b.newPage();
await pg.setViewport({ width: W, height: H });
await pg.goto('http://localhost:4830/oto.html', { waitUntil: 'networkidle2' });

const bekle = ms => new Promise(r => setTimeout(r, ms));
let px = 1150, py = 620;
await pg.mouse.move(px, py);
const iz = []; let T0 = 0, basis = null;
const zaman = () => T0 ? Date.now() - T0 : -1;
const hareket = async (x, y) => { await pg.mouse.move(x, y); const t = zaman(); if (t >= 0) { if (basis) basis.yol.push({ offsetMs: t - basis.timeMs, cx: +(x / W).toFixed(4), cy: +(y / H).toFixed(4) }); else iz.push({ timeMs: t, cx: +(x / W).toFixed(4), cy: +(y / H).toFixed(4) }); } };
const bas = async () => { await pg.mouse.down(); basis = { timeMs: zaman(), cx: +(px / W).toFixed(4), cy: +(py / H).toFixed(4), yol: [] }; };
const birak = async () => { await pg.mouse.up(); const t = zaman(), son = basis.yol.at(-1);
  if (!son) iz.push({ timeMs: basis.timeMs, cx: basis.cx, cy: basis.cy, click: true, releaseTimeMs: t });
  else iz.push({ timeMs: basis.timeMs, cx: basis.cx, cy: basis.cy, dragTo: { cx: son.cx, cy: son.cy, durationMs: t - basis.timeMs, path: basis.yol.slice(0, -1) } });
  basis = null; };
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const git = async (x, y, ms = 700) => {
  const n = Math.max(8, Math.round(ms / 16)), x0 = px, y0 = py;
  const yay = Math.min(60, Math.hypot(x - x0, y - y0) * .12), nx = -(y - y0), ny = x - x0, nl = Math.hypot(nx, ny) || 1;
  for (let i = 1; i <= n; i++) { const k = ease(i / n), b = Math.sin(Math.PI * k) * yay; await hareket(x0 + (x - x0) * k + nx / nl * b, y0 + (y - y0) * k + ny / nl * b); await bekle(16); }
  px = x; py = y;
};
const merkez = async sec => pg.$eval(sec, e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.left, r.top, r.width, r.height]; });
const tikla = async () => { await bekle(180); await bas(); await bekle(110); await birak(); };

const olay = [];
const rec = await pg.screencast({ path: `${OUT}/ham.webm` });
T0 = Date.now(); iz.push({ timeMs: 0, cx: +(px / W).toFixed(4), cy: +(py / H).toFixed(4) });
const not = (ad, extra = {}) => olay.push({ ad, t: (Date.now() - T0) / 1000, ...extra });

await bekle(2200);
not('kaydir');
await pg.evaluate(() => { const f = document.querySelector('#fiyat'); scrollTo({ top: f.getBoundingClientRect().top + scrollY - 40, behavior: 'smooth' }); });
await bekle(1600);
const form = await merkez('#arsa-form');
not('form', { cx: form[0], cy: form[1] });

let [x, y] = await merkez('#a-ilce'); await git(x, y, 900); await tikla(); await bekle(250); await pg.select('#a-ilce', '6157'); await bekle(1100);
[x, y] = await merkez('#a-mah'); await git(x, y, 750); await tikla(); await bekle(250); await pg.select('#a-mah', '168903'); await bekle(900);
[x, y] = await merkez('#a-ada'); await git(x, y, 700); await tikla(); await pg.keyboard.type('150', { delay: 190 }); await bekle(450);
[x, y] = await merkez('#a-parsel'); await git(x, y, 600); await tikla(); await pg.keyboard.type('1', { delay: 190 }); await bekle(550);
[x, y] = await merkez('#arsa-form button'); await git(x, y, 700);
not('goster'); await tikla();
await pg.waitForFunction(() => !document.querySelector('.fiyat-ic').classList.contains('bekliyor'), { timeout: 15000 });
not('acildi');
await bekle(1600);
// arsayı ve fişi göster: imleç parsel sınırının üstünden fişteki "Tek katta en çok" satırına
const ev = await pg.$eval('#arsa-svg .ev', e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
await git(ev[0], ev[1] + 30, 1000); not('arsa'); await bekle(1400);
const tek = await merkez('#a-tek'); await git(tek[0] - 40, tek[1], 900); not('fis'); await bekle(1400);

// cetvel: arsaya sığmayan büyüklüğe sürükle, sonra geri
const [, , cl, ct, cw, ch] = await merkez('#m2');
const vx = v => cl + 7 + (v - 60) / 280 * (cw - 14), cy = ct + ch / 2; // tutamak 14 px
const v0 = Number(await pg.$eval('#m2', e => e.value));
await git(vx(v0), cy, 900);
not('cetvel', { cx: cl + cw / 2, cy });
const surukle = async (a, b, ms) => { const n = Math.round(ms / 16); for (let i = 1; i <= n; i++) { await hareket(vx(a + (b - a) * ease(i / n)), cy); await bekle(16); } };
px = vx(v0); py = cy; await bas();
await surukle(v0, 60, 900); await bekle(700);      // küçük ev: çatı küçülür
await surukle(60, v0, 900); await bekle(500);
not('asim');
await surukle(v0, 150, 1400); await bekle(1600);   // sığmayan büyüklük: taralı kısım + uyarı
await surukle(150, v0, 1400);
await hareket(vx(v0), cy); px = vx(v0); await birak();
const sonDeger = Number(await pg.$eval('#m2', e => e.value));
console.assert(sonDeger === v0, `cetvel ${v0} yerine ${sonDeger}`);
await bekle(1600);
not('bitis');
await git(px + 160, cy + 120, 900);
await bekle(2000);
not('son');
await rec.stop();
writeFileSync(`${OUT}/../recordly-olaylar.json`, JSON.stringify({ W, H, olay }, null, 1));
writeFileSync(`${OUT}/../recordly-imlec.json`, JSON.stringify({ targets: iz }));
console.assert(iz.every((e, i) => !i || e.timeMs >= iz[i - 1].timeMs), 'imleç izi sıralı değil');
console.log(JSON.stringify(olay));
await b.close();
