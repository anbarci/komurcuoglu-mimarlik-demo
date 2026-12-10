// Kullanım: node araclar/film_sina.mjs <çıktı klasörü> [genişlik] [yükseklik]
import { createRequire } from 'module';
const require = createRequire('/Users/hiko/Downloads/wpwr/hazermedya/cizim/');
const p = require('puppeteer-core');
const [out, w = 1440, h = 900] = [process.argv[2], +process.argv[3] || 1440, +process.argv[4] || 900];
const b = await p.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--autoplay-policy=no-user-gesture-required'] });
const pg = await b.newPage();
const hata = [];
pg.on('pageerror', e => hata.push(e.message));
await pg.setViewport({ width: w, height: h, isMobile: w < 800, hasTouch: w < 800 });
await pg.goto('http://localhost:4830/', { waitUntil: 'load' });
await new Promise(r => setTimeout(r, 1500));
const yol = await pg.evaluate(() => { const f = document.querySelector('.film'); return f.offsetHeight - document.querySelector('.film-sahne').offsetHeight; });
for (const oran of [0, 0.12, 0.3, 0.55, 0.8, 1]) {
  await pg.evaluate(y => scrollTo(0, y), Math.round(yol * oran));
  await new Promise(r => setTimeout(r, 1200));
  const d = await pg.evaluate(() => ({ a: document.querySelector('.film-sahne').dataset.asama, t: document.querySelector('.film-video').currentTime.toFixed(2), hazir: document.querySelector('.film-sahne').classList.contains('video-hazir'), ad: (document.querySelector('.film-liste li.aktif b') || {}).textContent }));
  console.log(w, oran, JSON.stringify(d));
  await pg.screenshot({ path: `${out}/film-${w}-${Math.round(oran * 100)}.png` });
}
console.log('hata', hata);
await b.close();
