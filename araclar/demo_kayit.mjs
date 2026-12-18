// Arsa sorgusu tanıtım kaydı: ham ekran videosu + olay zamanları (zoom için).
// Kullanım: node araclar/demo_kayit.mjs <çıktı klasörü>   (önizleme sunucusu :4830 açık olmalı)
import { createRequire } from 'module';
import { writeFileSync, mkdirSync } from 'fs';
const require = createRequire('/Users/hiko/Downloads/wpwr/hazermedya/cizim/');
const p = require('puppeteer-core');

const OUT = process.argv[2] || 'docs/video';
mkdirSync(OUT, { recursive: true });
const W = 1600, H = 900;
const b = await p.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: [`--window-size=${W},${H}`] });
const pg = await b.newPage();
await pg.setViewport({ width: W, height: H });
await pg.goto('http://localhost:4830/oto.html', { waitUntil: 'networkidle2' });

// görünür imleç + tıklama halkası (headless kayıtta sistem imleci yok)
await pg.addStyleTag({ content: `
#kc { position: fixed; left: 0; top: 0; width: 26px; height: 26px; pointer-events: none; z-index: 2147483647; transition: transform .12s; transform-origin: 3px 2px; }
#kc.bas { transform: scale(.82); }
.kc-halka { position: fixed; width: 44px; height: 44px; margin: -22px 0 0 -22px; border-radius: 50%; border: 3px solid rgba(29, 71, 201, .55); pointer-events: none; z-index: 2147483646; animation: kch .5s ease-out forwards; }
@keyframes kch { from { transform: scale(.2); opacity: 1; } to { transform: scale(1.3); opacity: 0; } }` });
await pg.evaluate(() => {
  const c = document.createElement('div'); c.id = 'kc';
  c.innerHTML = '<svg viewBox="0 0 26 26" width="26" height="26"><path d="M3 2l17 9.5-7.4 1.6 4.3 8.3-3 1.5-4.2-8.3L4 19.6z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  document.body.append(c);
  addEventListener('mousemove', e => { c.style.left = e.clientX - 3 + 'px'; c.style.top = e.clientY - 2 + 'px'; }, true);
  addEventListener('mousedown', e => { c.classList.add('bas'); const h = document.createElement('div'); h.className = 'kc-halka'; h.style.left = e.clientX + 'px'; h.style.top = e.clientY + 'px'; document.body.append(h); setTimeout(() => h.remove(), 600); }, true);
  addEventListener('mouseup', () => c.classList.remove('bas'), true);
});

const bekle = ms => new Promise(r => setTimeout(r, ms));
let px = 1150, py = 620;
await pg.mouse.move(px, py);
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const git = async (x, y, ms = 700) => {
  const n = Math.max(8, Math.round(ms / 16)), x0 = px, y0 = py;
  for (let i = 1; i <= n; i++) { const k = ease(i / n); await pg.mouse.move(x0 + (x - x0) * k, y0 + (y - y0) * k); await bekle(16); }
  px = x; py = y;
};
const merkez = async sec => pg.$eval(sec, e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.left, r.top, r.width, r.height]; });
const tikla = async () => { await pg.mouse.down(); await bekle(90); await pg.mouse.up(); };

const olay = [];
const rec = await pg.screencast({ path: `${OUT}/ham.webm` });
const T0 = Date.now();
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
await pg.mouse.down();
for (let v = v0; v <= 150; v += 1.5) { await pg.mouse.move(vx(v), cy); await bekle(16); }
px = vx(150); await bekle(900);
for (let v = 150; v >= v0; v -= 1.5) { await pg.mouse.move(vx(v), cy); await bekle(16); }
await pg.mouse.move(vx(v0), cy); px = vx(v0); await pg.mouse.up();
await bekle(1300);
not('bitis');
await git(px + 60, cy + 90, 700);
await bekle(1500);
not('son');
await rec.stop();
writeFileSync(`${OUT}/olaylar.json`, JSON.stringify({ W, H, olay }, null, 1));
console.log(JSON.stringify(olay));
await b.close();
