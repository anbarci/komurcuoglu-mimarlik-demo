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
    const h = Math.max(0.25, Math.sqrt(G * Y / 60000));
    const sx = Math.ceil(G / h), sy = Math.ceil(Y / h), ok = new Uint8Array(sx * sy);
    const kenarlar = [n, ...(n.delikler ?? [])].flatMap(r => r.map((p, i) => [...p, ...r[(i + 1) % r.length]]));
    // satır satır iç bölge: kesişimler ikişer ikişer dolar, delikler kendiliğinden boş kalır
    for (let j = 0; j < sy; j++) {
      const y = (j + .5) * h;
      const xs = kenarlar.filter(([, ay, , by]) => (ay > y) !== (by > y)).map(([ax, ay, bx, by]) => (bx - ax) * (y - ay) / (by - ay) + ax).sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let i = Math.max(0, Math.ceil(xs[k] / h - .5)); i < sx && (i + .5) * h < xs[k + 1]; i++) ok[j * sx + i] = 1;
    }
    // herhangi bir yeri kenara çekme mesafesinden yakın olan hücre silinir (yalnız ortasına bakılırsa büyük tarlanın iri hücresi sınırı aşar)
    for (const [ax, ay, bx, by] of kenarlar) {
      const dx = bx - ax, dy = by - ay, uz = dx * dx + dy * dy || 1, sinir = (v, m) => Math.max(0, Math.min(m, Math.floor(v / h)));
      const i2 = sinir(Math.max(ax, bx) + cekme + h, sx - 1), j2 = sinir(Math.max(ay, by) + cekme + h, sy - 1);
      for (let j = sinir(Math.min(ay, by) - cekme - h, sy - 1); j <= j2; j++) for (let i = sinir(Math.min(ax, bx) - cekme - h, sx - 1); i <= i2; i++) {
        const x = (i + .5) * h, y = (j + .5) * h, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / uz));
        const ex = x - ax - t * dx, ey = y - ay - t * dy, u = Math.hypot(ex, ey) || 1;
        if (u - h / 2 * (Math.abs(ex) + Math.abs(ey)) / u < cekme - 1e-9) ok[j * sx + i] = 0;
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
    let a = 0, b = Math.floor(Math.min(ust, z.kalan) / 5 + 1e-9);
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
    if (/\bcami|mescit|okul/.test(t) && !/\bevi?\b|lojman|apartman|mesken/.test(t)) return 'evsiz'; // avlusu, bahçesi ya da arsası olsa da
    return /orman|\bkanal|\bmera\b|mezarlı[kğ]|\byol(u|boşluğu)?\b(?! fazlası)|\bpark\b|\bbaraj|\bgöl(et)?\b|\bdere(\b|yatağı)|trafo|pi?lon|hidrant|karayolu|(boru|isale) hattı|\bvana|türbin|\bdire[kğ]|çeşme|\bsu (depo|kuyu)|^\s*(sulama )?(havuzu?|kuyu)\s*$|demiryolu|\bmeydan|yeşil alan|ibadet (yeri|alanı)|\bkabristan|otopark|spor (sahası|alanı|tesis)|futbol sahası|yeşil saha|rekreasyon|arıtma tesisi|bataklık|sazlık|gölsahası|(çay|ırmak|menderes) yatağı|^\s*ark\s*$/.test(t)
      && !/arsa|\bevi?\b|bahçe|(^|[^\p{L}])bağ(?!\p{L})|avlu|apartman|mesken|konut|dükkan|fabrika|lojman|köy odası/u.test(t) ? 'evsiz' : '';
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

  // Datça ve Menteşe rehberi parseli yalnız resim olarak veriyor: mavi çizginin çevrelediği bölgenin köşeleri çıkarılır (px: N × N RGBA).
  // kose: resmin sol üst, sağ üst, sağ alt, sol alt köşesinin boylam/enlemi. Bölge bulunamazsa null.
  const cizimOku = (px, N, kose) => {
    const duvar = new Uint8Array(N * N), no = new Int32Array(N * N), yigin = new Int32Array(N * N);
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { // çizgi 1 piksel kalınlaştırılır, küçük kopukluklar kapanır; yazı koyu lacivert, sayılmaz
      const i = 4 * (y * N + x);
      if (px[i] < 60 && px[i + 1] < 60 && px[i + 2] > 200 && px[i + 3] > 200) for (let a = -N; a <= N; a += N) for (let b = -1; b < 2; b++) duvar[y * N + x + a + b] = 1;
    }
    let bolge = 0;
    const ilk = [], kutu = [];
    for (let s = 0; s < N * N; s++) if (!duvar[s] && !no[s]) {
      let u = 0;
      const k = [N, N, 0, 0, 0]; // sol, üst, sağ, alt, piksel sayısı
      yigin[u++] = s; no[s] = ++bolge; ilk[bolge] = s;
      while (u) {
        const p = yigin[--u], x = p % N, y = p / N | 0;
        if (x < k[0]) k[0] = x; if (y < k[1]) k[1] = y; if (x > k[2]) k[2] = x; if (y > k[3]) k[3] = y; k[4]++;
        for (const q of [x ? p - 1 : -1, x < N - 1 ? p + 1 : -1, p - N, p + N]) if (q >= 0 && q < N * N && !duvar[q] && !no[q]) { no[q] = bolge; yigin[u++] = q; }
      }
      kutu[bolge] = k;
    }
    // bölgenin dış kenarı, bölge sağda kalacak biçimde dolaşılır
    const cevre = b => {
      const ic = (x, y) => x >= 0 && y >= 0 && x < N && y < N && no[y * N + x] === b, x0 = ilk[b] % N, y0 = ilk[b] / N | 0, r = [];
      let x = x0, y = y0, d = 0;
      do {
        r.push([x, y]);
        [x, y] = [x + [1, 0, -1, 0][d], y + [0, 1, 0, -1][d]];
        const sag = ic(x - (d === 1 || d === 2), y - (d > 1)), sol = ic(x - (d > 1), y - (d === 0 || d === 3));
        d = !sag ? (d + 1) % 4 : sol ? (d + 3) % 4 : d;
      } while (x !== x0 || y !== y0);
      return r;
    };
    // merdiven kenar düz çizgiye iner (1,5 piksel), sonra çizginin ortasına kadar dışarı itilir
    const sade = r => {
      const kal = new Set(), uzak = (a, ...ps) => ps.reduce((m, p, i) => { const d = Math.hypot(p[0] - a[0], p[1] - a[1]); return d > m[0] ? [d, i] : m; }, [-1, 0])[1];
      const a = uzak(r[0], ...r), c = uzak(r[a], ...r), is = [[Math.min(a, c), Math.max(a, c)], [Math.max(a, c), Math.min(a, c) + r.length]];
      while (is.length) {
        const [i, j] = is.pop(), p = r[i % r.length], q = r[j % r.length], dx = q[0] - p[0], dy = q[1] - p[1], uz = Math.hypot(dx, dy) || 1;
        kal.add(i % r.length);
        let en = 1.5, k = -1;
        for (let t = i + 1; t < j; t++) { const s = r[t % r.length], d = Math.abs((s[0] - p[0]) * dy - (s[1] - p[1]) * dx) / uz; if (d > en) { en = d; k = t; } }
        if (k > 0) is.push([i, k], [k, j]);
      }
      return [...kal].sort((a, b) => a - b).map(i => r[i]);
    };
    const it = r => r.map((p, i) => {
      const yon = (a, b) => { const u = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / u, -(b[0] - a[0]) / u]; }; // dış yön
      const a = yon(r.at(i - 1), p), b = yon(p, r[(i + 1) % r.length]), k = 1.5 / Math.max(.2, 1 + a[0] * b[0] + a[1] * b[1]);
      return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k];
    });
    // parsel, boyu resmin 20/21'i olan ve ortası resmin ortasına düşen bölgedir (parsel-mugla.php %5 payla ister). Üstünden başka çizgi geçiyorsa hiçbiri tutmaz
    const b = kutu.findIndex(k => k && Math.abs(Math.max(k[2] - k[0], k[3] - k[1]) + 4 - N * 20 / 21) < N * .03 && Math.abs(k[0] + k[2] + 1 - N) < N * .03 && Math.abs(k[1] + k[3] + 1 - N) < N * .03); // sivri uç %1-2 kısa okunur
    if (b < 0) return null;
    const dis = it(sade(cevre(b)));
    const icinde = ([x, y]) => dis.reduce((t, p, i) => { const q = dis[(i + 1) % dis.length]; return (p[1] > y) !== (q[1] > y) && x < (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]) + p[0] ? !t : t; }, false);
    const delikler = kutu.flatMap((k, c) => k && c !== b && k[4] > 60 && icinde([ilk[c] % N + .5, (ilk[c] / N | 0) + .5]) ? [it(sade(cevre(c)))] : []);
    const yer = ([x, y]) => [0, 1].map(e => { const u = x / N, v = y / N; return (kose[0][e] * (1 - u) + kose[1][e] * u) * (1 - v) + (kose[3][e] * (1 - u) + kose[2][e] * u) * v; });
    return { type: 'Polygon', coordinates: [dis, ...delikler].map(r => [...r, r[0]].map(yer)) };
  };

  return { duzle, alan, izgara, sigdir, enBuyuk, enIyi, tur, parselSec, cizimOku };
})();
if (typeof module !== 'undefined') module.exports = ArsaOlcum;
