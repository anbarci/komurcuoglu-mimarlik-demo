// Kullanım: node araclar/inceleme.mjs <çıktı klasörü> [adres]
import { createRequire } from 'module';
const require = createRequire('/Users/hiko/Downloads/wpwr/hazermedya/cizim/');
const p = require('puppeteer-core');
const out = process.argv[2];
const adres = process.argv[3] || 'http://localhost:4830/';
const b = await p.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
const bekle = ms => new Promise(r => setTimeout(r, ms));
for (const [w, h, m] of [[1440, 900, false], [390, 844, true]]) {
  const pg = await b.newPage();
  const hatalar = [];
  pg.on('pageerror', e => hatalar.push(e.message));
  pg.on('console', c => c.type() === 'error' && hatalar.push(c.text()));
  pg.on('requestfailed', r => hatalar.push('istek: ' + r.url()));
  await pg.setViewport({ width: w, height: h, isMobile: m, hasTouch: m, deviceScaleFactor: 1 });
  await pg.goto(adres, { waitUntil: 'load' });
  await pg.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 80)); } });
  await bekle(400);
  const olcum = await pg.evaluate(() => {
    const vw = innerWidth;
    const gorunur = e => { const s = getComputedStyle(e); return s.display !== 'none' && s.visibility !== 'hidden' && e.getClientRects().length; };
    return {
      tasma: document.documentElement.scrollWidth - vw,
      tasanlar: [...document.querySelectorAll('body *')].filter(e => gorunur(e) && !e.closest('svg,dialog') && e.getBoundingClientRect().right > vw + 1).slice(0, 5).map(e => e.tagName + '.' + e.className),
      kucukHedef: [...document.querySelectorAll('a,button,input,select,summary,textarea')].filter(e => gorunur(e) && !e.closest('dialog,p,li.ornek') && e.type !== 'radio').map(e => [e, e.getBoundingClientRect()]).filter(([e, r]) => r.height < 44 && !(e.tagName === 'A' && e.closest('p,ul.kunye'))).map(([e, r]) => (e.innerText || e.name || e.id).trim().slice(0, 20) + ':' + Math.round(r.height)),
      kucukYazi: [...new Set([...document.querySelectorAll('p,li,span,a,dt,dd,label,figcaption,small,b')].filter(e => gorunur(e) && e.innerText.trim() && parseFloat(getComputedStyle(e).fontSize) < 12.5).map(e => e.tagName + ':' + e.innerText.trim().slice(0, 18)))].slice(0, 8),
      bosBag: [...document.querySelectorAll('a')].filter(a => !a.getAttribute('href') || a.getAttribute('href') === '#').map(a => a.innerText.trim().slice(0, 20)),
      kirikGorsel: [...document.images].filter(i => i.complete && !i.naturalWidth).map(i => i.src),
    };
  });
  console.log(w, JSON.stringify({ ...olcum, hatalar }));
  await pg.evaluate(() => scrollTo(0, 0));
  await bekle(300);
  await pg.screenshot({ path: `${out}/tam-${w}.png`, fullPage: true });
}
await b.close();
