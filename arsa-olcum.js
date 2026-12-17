// Parsel geometrisinden yapılaşma ölçümü: çekme sonrası kalan alan ve sığan en büyük dikdörtgen ev.
const ArsaOlcum = (() => {
  // boylam/enlem → metre (parsel ölçeğinde düzlem yaklaşımı yeterli), en uzun kenar yatay olacak biçimde döndürülür
  const duzle = halka => {
    const [l0, f0] = halka[0], kx = Math.cos(f0 * Math.PI / 180) * 111320, ky = 110540;
    let n = halka.map(([l, f]) => [(l - l0) * kx, (f - f0) * ky]);
    if (n.length > 1 && n[0][0] === n.at(-1)[0] && n[0][1] === n.at(-1)[1]) n.pop();
    let en = 0, aci = 0;
    n.forEach((p, i) => { const q = n[(i + 1) % n.length], u = Math.hypot(q[0] - p[0], q[1] - p[1]); if (u > en) { en = u; aci = Math.atan2(q[1] - p[1], q[0] - p[0]); } });
    const c = Math.cos(-aci), s = Math.sin(-aci);
    n = n.map(([x, y]) => [x * c - y * s, -(x * s + y * c)]); // svg'de y aşağı
    const mx = Math.min(...n.map(p => p[0])), my = Math.min(...n.map(p => p[1]));
    const son = n.map(([x, y]) => [x - mx, y - my]);
    son.donus = { l0, f0, kx, ky, c, s, mx, my }; // uydu görüntüsünü aynı dönüşle yerleştirmek için
    return son;
  };

  const alan = n => Math.abs(n.reduce((t, p, i) => { const q = n[(i + 1) % n.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);

  const icinde = (x, y, n) => {
    let ic = false;
    for (let i = 0, j = n.length - 1; i < n.length; j = i++) {
      const [xi, yi] = n[i], [xj, yj] = n[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ic = !ic;
    }
    return ic;
  };

  const kenaraUzaklik = (x, y, n) => {
    let en = Infinity;
    for (let i = 0; i < n.length; i++) {
      const [ax, ay] = n[i], [bx, by] = n[(i + 1) % n.length], dx = bx - ax, dy = by - ay;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
      en = Math.min(en, Math.hypot(x - ax - t * dx, y - ay - t * dy));
    }
    return en;
  };

  // çekme mesafesi dışında kalan hücreler; hücre boyu büyük tarlada büyür (en çok ~60.000 hücre)
  const izgara = (n, cekme) => {
    const G = Math.max(...n.map(p => p[0])), Y = Math.max(...n.map(p => p[1]));
    const h = Math.max(0.5, Math.sqrt(G * Y / 60000));
    const sx = Math.ceil(G / h), sy = Math.ceil(Y / h), ok = new Uint8Array(sx * sy);
    let say = 0;
    for (let j = 0; j < sy; j++) for (let i = 0; i < sx; i++) {
      const x = (i + .5) * h, y = (j + .5) * h;
      if (icinde(x, y, n) && kenaraUzaklik(x, y, n) >= cekme) { ok[j * sx + i] = 1; say++; }
    }
    // toplamlı alan tablosu: dikdörtgen sığma sorgusu O(1)
    const T = new Uint32Array((sx + 1) * (sy + 1));
    for (let j = 0; j < sy; j++) for (let i = 0; i < sx; i++)
      T[(j + 1) * (sx + 1) + i + 1] = ok[j * sx + i] + T[j * (sx + 1) + i + 1] + T[(j + 1) * (sx + 1) + i] - T[j * (sx + 1) + i];
    return { h, sx, sy, ok, T, kalan: say * h * h };
  };

  // g × d metrelik dikdörtgen bir yere sığıyor mu; sığarsa sol üst köşesi (metre)
  const yerlestir = (z, g, d) => {
    const w = Math.ceil(g / z.h), k = Math.ceil(d / z.h), S = z.sx + 1;
    let iyi = null, iyiPuan = -1;
    for (let j = 0; j + k <= z.sy; j++) for (let i = 0; i + w <= z.sx; i++) {
      const top = z.T[(j + k) * S + i + w] - z.T[j * S + i + w] - z.T[(j + k) * S + i] + z.T[j * S + i];
      if (top === w * k) {
        const puan = -Math.abs(i + w / 2 - z.sx / 2) - Math.abs(j + k / 2 - z.sy / 2); // ortaya yakın olan
        if (puan > iyiPuan || !iyi) { iyi = [i * z.h, j * z.h]; iyiPuan = puan; }
      }
    }
    return iyi;
  };

  const ORANLAR = [1.6, 1, 2.2];
  // A m² tabanlı evi oranlardan ve iki yönden biriyle sığdırmayı dener
  const sigdir = (z, A) => {
    for (const r of ORANLAR) for (const [g, d] of [[Math.sqrt(A * r), Math.sqrt(A / r)], [Math.sqrt(A / r), Math.sqrt(A * r)]]) {
      const yer = yerlestir(z, g, d);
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

  return { duzle, alan, izgara, sigdir, enBuyuk };
})();
if (typeof module !== 'undefined') module.exports = ArsaOlcum;
