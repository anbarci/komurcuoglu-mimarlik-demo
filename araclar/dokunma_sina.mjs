// Telefon gibi dokunmatik modda parmakla kaydırma hareketi gönderip filmin aşama ve video zamanını ölçer.
import { createRequire } from 'module';
const require = createRequire('/Users/hiko/Downloads/wpwr/hazermedya/cizim/');
const p = require('puppeteer-core');
const b = await p.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
const pg = await b.newPage();
await pg.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1');
await pg.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
await pg.goto(process.argv[2] || 'http://localhost:4830/', { waitUntil: 'load' });
await new Promise(r => setTimeout(r, 2500));
const cdp = await pg.target().createCDPSession();
const durum = () => pg.evaluate(() => ({ y: Math.round(scrollY), a: document.querySelector('.film-sahne').dataset.asama, t: document.querySelector('.film-video').currentTime.toFixed(2) }));
await pg.touchscreen.tap(200, 300);
console.log('basta', JSON.stringify(await durum()));
for (let i = 0; i < 3; i++) {
  await cdp.send('Input.synthesizeScrollGesture', { x: 200, y: 600, yDistance: -350, speed: 900, gestureSourceType: 'touch' });
  await new Promise(r => setTimeout(r, 700));
  console.log('asagi', i + 1, JSON.stringify(await durum()));
}
for (let i = 0; i < 3; i++) {
  await cdp.send('Input.synthesizeScrollGesture', { x: 200, y: 300, yDistance: 350, speed: 900, gestureSourceType: 'touch' });
  await new Promise(r => setTimeout(r, 700));
  console.log('yukari', i + 1, JSON.stringify(await durum()));
}
await b.close();
