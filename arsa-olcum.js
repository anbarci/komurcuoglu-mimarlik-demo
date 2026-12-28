// Parsel geometrisinden yapılaşma ölçümü: çekme sonrası kalan alan ve sığan en büyük dikdörtgen ev.
const ArsaOlcum = (() => {
  // boylam/enlem → metre (parsel ölçeğinde düzlem yaklaşımı yeterli), en uzun kenar yatay olacak biçimde döndürülür
  const duzle = (halka, delikler = [], ek = 0) => {
    const [l0, f0] = halka[0], fr = f0 * Math.PI / 180; // bir derecenin metre karşılığı (WGS84)
    const kx = 111412.84 * Math.cos(fr) - 93.5 * Math.cos(3 * fr), ky = 111132.92 - 559.82 * Math.cos(2 * fr);
    const metre = h => {
      const r = h.map(([l, f]) => [(l - l0) * kx, (f - f0) * ky]);
      if (r.length > 1 && r[0][0] === r.at(-1)[0] && r[0][1] === r.at(-1)[1]) r.pop();
      return r;
    };
    const ham = metre(halka);
    let en = 0, aci = 0;
    ham.forEach((p, i) => { const q = ham[(i + 1) % ham.length], u = Math.hypot(q[0] - p[0], q[1] - p[1]); if (u > en) { en = u; aci = Math.atan2(q[1] - p[1], q[0] - p[0]); } });
    aci += ek;
    const c = Math.cos(-aci), s = Math.sin(-aci);
    const don = r => r.map(([x, y]) => [x * c - y * s, -(x * s + y * c)]); // svg'de y aşağı
    const n = don(ham);
    const mx = Math.min(...n.map(p => p[0])), my = Math.min(...n.map(p => p[1]));
    const kaydir = r => r.map(([x, y]) => [x - mx, y - my]);
    const son = kaydir(n);
    son.delikler = delikler.map(d => kaydir(don(metre(d)))); // parselin içindeki başka parseller
    son.donus = { l0, f0, kx, ky, c, s, mx, my }; // uydu görüntüsünü aynı dönüşle yerleştirmek için
    return son;
  };

  const halkaAlan = r => Math.abs(r.reduce((t, p, i) => { const q = r[(i + 1) % r.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
  const alan = n => halkaAlan(n) - (n.delikler ?? []).reduce((t, d) => t + halkaAlan(d), 0);

  // çekme mesafesi dışında kalan hücreler; hücre boyu büyük tarlada büyür (en çok ~60.000 hücre)
  const izgara = (n, cekme) => {
    const G = Math.max(...n.map(p => p[0])), Y = Math.max(...n.map(p => p[1]));
    const h = Math.max(0.5, Math.sqrt(G * Y / 60000));
    const sx = Math.ceil(G / h), sy = Math.ceil(Y / h), ok = new Uint8Array(sx * sy);
    const kenarlar = [n, ...(n.delikler ?? [])].flatMap(r => r.map((p, i) => [...p, ...r[(i + 1) % r.length]]));
    // satır satır iç bölge: kesişimler ikişer ikişer dolar, delikler kendiliğinden boş kalır
    for (let j = 0; j < sy; j++) {
      const y = (j + .5) * h;
      const xs = kenarlar.filter(([, ay, , by]) => (ay > y) !== (by > y)).map(([ax, ay, bx, by]) => (bx - ax) * (y - ay) / (by - ay) + ax).sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let i = Math.max(0, Math.ceil(xs[k] / h - .5)); i < sx && (i + .5) * h < xs[k + 1]; i++) ok[j * sx + i] = 1;
    }
    // her kenarın çekme mesafesinden yakın hücreleri silinir
    if (cekme > 0) for (const [ax, ay, bx, by] of kenarlar) {
      const dx = bx - ax, dy = by - ay, uz = dx * dx + dy * dy || 1, sinir = (v, m) => Math.max(0, Math.min(m, Math.floor(v / h)));
      const i2 = sinir(Math.max(ax, bx) + cekme, sx - 1), j2 = sinir(Math.max(ay, by) + cekme, sy - 1);
      for (let j = sinir(Math.min(ay, by) - cekme, sy - 1); j <= j2; j++) for (let i = sinir(Math.min(ax, bx) - cekme, sx - 1); i <= i2; i++) {
        const x = (i + .5) * h, y = (j + .5) * h, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / uz));
        if (Math.hypot(x - ax - t * dx, y - ay - t * dy) < cekme) ok[j * sx + i] = 0;
      }
    }
    const say = ok.reduce((t, v) => t + v, 0);
    // toplamlı alan tablosu: dikdörtgen sığma sorgusu O(1)
    const T = new Uint32Array((sx + 1) * (sy + 1));
    for (let j = 0; j < sy; j++) for (let i = 0; i < sx; i++)
      T[(j + 1) * (sx + 1) + i + 1] = ok[j * sx + i] + T[j * (sx + 1) + i + 1] + T[(j + 1) * (sx + 1) + i] - T[j * (sx + 1) + i];
    return { h, sx, sy, ok, T, kalan: say * h * h };
  };

  // g × d metrelik dikdörtgenin sığdığı yerlerden, ortası istenen noktaya (yoksa parselin ortasına) en yakın olanın sol üst köşesi (metre)
  const yerlestir = (z, g, d, orta) => {
    const w = Math.ceil(g / z.h), k = Math.ceil(d / z.h), S = z.sx + 1;
    const [hi, hj] = orta ? [(orta[0] - g / 2) / z.h, (orta[1] - d / 2) / z.h] : [(z.sx - w) / 2, (z.sy - k) / 2];
    let iyi = null, enAz = Infinity;
    for (let j = 0; j + k <= z.sy; j++) for (let i = 0; i + w <= z.sx; i++) {
      const top = z.T[(j + k) * S + i + w] - z.T[j * S + i + w] - z.T[(j + k) * S + i] + z.T[j * S + i];
      if (top === w * k) {
        const uzak = Math.hypot(i - hi, j - hj);
        if (uzak < enAz) { iyi = [i * z.h, j * z.h]; enAz = uzak; }
      }
    }
    return iyi;
  };

  const ORANLAR = [1.6, 1, 2.2];
  // A m² tabanlı evi oranlardan ve iki yönden biriyle sığdırmayı dener
  const sigdir = (z, A, orta) => {
    for (const r of ORANLAR) for (const [g, d] of [[Math.sqrt(A * r), Math.sqrt(A / r)], [Math.sqrt(A / r), Math.sqrt(A * r)]]) {
      const yer = yerlestir(z, g, d, orta);
      if (yer) return { x: yer[0], y: yer[1], g, d };
    }
    return null;
  };

  // sığan en büyük taban alanı, 5 m² adımla ikiye bölerek
  const enBuyuk = (z, ust) => {
    let a = 0, b = Math.floor(Math.min(ust, z.kalan) / 5);
    while (a < b) { const m = Math.ceil((a + b) / 2); if (sigdir(z, m * 5)) a = m; else b = m - 1; }
    return a * 5;
  };

  // ev önce en uzun kenara paralel, sonra 15° adımlarla çevrilerek denenir; çevirmek ancak %5'ten çok kazandırırsa seçilir
  const enIyi = (halka, delikler, cekme, ust) => {
    let iyi = null;
    for (let d = 0; d < 90; d += 15) {
      const n = duzle(halka, delikler, d * Math.PI / 180), z = izgara(n, cekme), tekKat = enBuyuk(z, ust);
      if (!iyi || tekKat > iyi.tekKat * 1.05) iyi = { n, z, tekKat };
    }
    return iyi;
  };

  // tapu niteliği: 'evsiz' (orman, yol, kanal…), 'tarim' ya da ''
  const tur = nitelik => {
    const t = String(nitelik ?? '').toLocaleLowerCase('tr');
    if (/tarla|zeytinli|fındıklı|^\s*(bağ|bahçe)(?=[\s,]|$)|^\s*(sebze|meyv[ea]|elma|ceviz|badem|nar|şeftali|kayısı|kiraz|vişne|incir|armut|erik|ayva|üzüm|dut) bahçesi|^\s*(elma|ceviz|badem|incir|nar)l[ıi]k(?=[\s,]|$)/.test(t)) return 'tarim';
    if (/\bcami|mescit|okul/.test(t) && !/\bevi?\b|lojman/.test(t)) return 'evsiz'; // avlusu, bahçesi ya da arsası olsa da
    return /orman|\bkanal|\bmera\b|mezarlı[kğ]|\byol(u|boşluğu)?\b(?! fazlası)|\bpark\b|\bbaraj|\bgöl(et)?\b|\bdere(\b|yatağı)|trafo|pi?lon|hidrant|karayolu|(boru|isale) hattı|\bvana|türbin|\bdirek|çeşme|\bsu (depo|kuyu)|^\s*(sulama )?(havuzu?|kuyu)\s*$|demiryolu|\bmeydan|yeşil alan/.test(t)
      && !/arsa|\bevi?\b|bahçe|\bbağ\b|avlu/.test(t) ? 'evsiz' : '';
  };

  // Tarayıcıdan sorulan illerin (Afyon, Manisa) parsel yanıtı, parsel.php'nin döndürdüğü biçimde. Aynı numarada eski ve yeni kayıt birlikte
  // durabiliyor (Sorkun 364/1): yenisi üstte, ziyaretçi seçer; aynı çizim iki kez yazılmışsa biri alınır.
  const parselSec = (ozellikler, il, ilce, mah, no) => {
    const gorulen = new Set(), p = f => f.properties ?? {};
    const s = ozellikler.filter(f => f.geometry).sort((a, b) => (p(b).sistemkayittarihi ?? 0) - (p(a).sistemkayittarihi ?? 0))
      .filter(f => { const k = JSON.stringify(f.geometry); return !gorulen.has(k) && gorulen.add(k); })
      .map(f => ({ geometri: f.geometry, alan: p(f).tapualan || 0, nitelik: (p(f).tapucinsaciklama ?? '').trim(), yer: mah, ozet: `${il} ${ilce} ${mah} ${no}` }));
    return s.length > 1 ? { secenek: s } : s[0];
  };

  return { duzle, alan, izgara, sigdir, enBuyuk, enIyi, tur, parselSec };
})();
if (typeof module !== 'undefined') module.exports = ArsaOlcum;
