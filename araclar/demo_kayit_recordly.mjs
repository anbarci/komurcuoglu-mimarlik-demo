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
  for (let i = 1; i <= n; i++) { const k = ease(i / n); await hareket(x0 + (x - x0) * k, y0 + (y - y0) * k); await bekle(16); }
  px = x; py = y;
};
const merkez = async sec => pg.$eval(sec, e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.left, r.top, r.width, r.height]; });
const tikla = async () => { await bas(); await bekle(90); await birak(); };

const olay = [];
const rec = await pg.screencast({ path: `${OUT}/ham.webm` });
T0 = Date.now(); iz.push({ timeMs: 0, cx: +(px / W).toFixed(4), cy: +(py / H).toFixed(4) });
const not = (ad, extra = {}) => olay.push({ ad, t: (Date.now() - T0) / 1000, ...extra });

await bekle(1500);
not('kaydir');
await pg.evaluate(() => { const f = document.querySelector('#fiyat'); scrollTo({ top: f.getBoundingClientRect().top + scrollY - 40, behavior: 'smooth' }); });
await bekle(1400);
const form = await merkez('#arsa-form');
not('form', { cx: form[0], cy: form[1] });

let [x, y] = await merkez('#a-ilce'); await git(x, y, 800); await tikla(); await pg.select('#a-ilce', '6157'); await bekle(900);
[x, y] = await merkez('#a-mah'); await git(x, y, 600); await tikla(); await pg.select('#a-mah', '168903'); await bekle(700);
[x, y] = await merkez('#a-ada'); await git(x, y, 600); await tikla(); await pg.keyboard.type('150', { delay: 140 }); await bekle(300);
[x, y] = await merkez('#a-parsel'); await git(x, y, 500); await tikla(); await pg.keyboard.type('1', { delay: 140 }); await bekle(400);
[x, y] = await merkez('#arsa-form button'); await git(x, y, 600);
not('goster'); await tikla();
await pg.waitForFunction(() => performance.getEntriesByType('resource').some(e => e.name.includes('arcgisonline') && e.responseEnd > 0), { timeout: 15000 });
await bekle(500);
not('acildi');
await bekle(2600);

// cetvel: arsaya sığmayan büyüklüğe sürükle, sonra geri
const [, , cl, ct, cw, ch] = await merkez('#m2');
const vx = v => cl + (v - 60) / 280 * cw, cy = ct + ch / 2;
const v0 = Number(await pg.$eval('#m2', e => e.value));
await git(vx(v0), cy, 900);
not('cetvel', { cx: cl + cw / 2, cy });
px = vx(v0); py = cy; await bas();
for (let v = v0; v <= 150; v += 1.5) { await hareket(vx(v), cy); await bekle(16); }
px = vx(150); await bekle(900);
for (let v = 150; v >= v0; v -= 1.5) { await hareket(vx(v), cy); await bekle(16); }
await hareket(vx(v0), cy); px = vx(v0); await birak();
await bekle(1300);
not('bitis');
await git(px + 60, cy + 90, 700);
await bekle(1500);
not('son');
await rec.stop();
writeFileSync(`${OUT}/../recordly-olaylar.json`, JSON.stringify({ W, H, olay }, null, 1));
writeFileSync(`${OUT}/../recordly-imlec.json`, JSON.stringify({ targets: iz }));
console.assert(iz.every((e, i) => !i || e.timeMs >= iz[i - 1].timeMs), 'imleç izi sıralı değil');
console.log(JSON.stringify(olay));
await b.close();
