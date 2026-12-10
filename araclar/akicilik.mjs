// Telefon taklidi (390x844, dokunmatik, işlemci 4x yavaş) ile giriş filminde parmakla kaydırma akıcılığını ölçer.
// Çıktı: kare aralıkları (ms), 50 ms üstü takılma sayısı, uzun görev toplamı, video gecikmesi.
import { createRequire } from 'module';
const require = createRequire('/Users/hiko/Downloads/wpwr/hazermedya/cizim/');
const p = require('puppeteer-core');
const b = await p.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: (process.env.YAZILIM ? ['--disable-accelerated-video-decode', '--disable-gpu'] : []) });
const pg = await b.newPage();
await pg.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
await pg.goto(process.argv[2] || 'http://localhost:4830/', { waitUntil: 'load' });
await new Promise(r => setTimeout(r, 3000));
const cdp = await pg.target().createCDPSession();
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await pg.evaluate(() => {
  window.__k = []; window.__uzun = 0; window.__gec = [];
  let son = performance.now();
  const dongu = t => { window.__k.push(t - son); son = t; if (window.__k.length < 5000) requestAnimationFrame(dongu); };
  requestAnimationFrame(dongu);
  new PerformanceObserver(l => l.getEntries().forEach(e => { window.__uzun += e.duration; })).observe({ type: 'longtask', buffered: false });
  const v = document.querySelector('.film-video');
  window.__atla = []; let t0 = 0; v.addEventListener('seeking', () => { t0 = performance.now(); }); v.addEventListener('seeked', () => window.__atla.push(performance.now() - t0));
  setInterval(() => { const f = document.querySelector('.film'); const yol = f.offsetHeight - document.querySelector('.film-sahne').offsetHeight; const pr = Math.min(1, Math.max(0, -f.getBoundingClientRect().top / yol)); if (pr > 0.12 && pr < 0.99 && v.duration) window.__gec.push(Math.abs(v.currentTime - ((pr - 1 / 9) / (8 / 9)) * (v.duration - 0.05))); }, 50);
});
for (let i = 0; i < 4; i++) await cdp.send('Input.synthesizeScrollGesture', { x: 200, y: 650, yDistance: -260, speed: 600, gestureSourceType: 'touch', repeatCount: 1 });
for (let i = 0; i < 4; i++) await cdp.send('Input.synthesizeScrollGesture', { x: 200, y: 250, yDistance: 260, speed: 600, gestureSourceType: 'touch' });
const r = await pg.evaluate(() => {
  const k = window.__k.slice(5).sort((a, b) => a - b);
  const g = window.__gec.sort((a, b) => a - b);
  return { kare: k.length, ortanca: +k[Math.floor(k.length / 2)].toFixed(1), p95: +k[Math.floor(k.length * .95)].toFixed(1), takilma50: k.filter(x => x > 50).length, uzunGorevMs: Math.round(window.__uzun), videoGecikmeOrt: +(g.reduce((a, x) => a + x, 0) / (g.length || 1)).toFixed(2), videoGecikmeP95: +(g[Math.floor(g.length * .95)] || 0).toFixed(2), atlamaSayisi: window.__atla.length, atlamaOrtMs: Math.round(window.__atla.reduce((a, x) => a + x, 0) / (window.__atla.length || 1)), atlamaP95Ms: Math.round(window.__atla.sort((a, b) => a - b)[Math.floor(window.__atla.length * .95)] || 0) };
});
console.log(JSON.stringify(r));
await b.close();
