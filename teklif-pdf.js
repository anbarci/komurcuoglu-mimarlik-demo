// Arsa, yapı bedeli ve seçilen ürünleri A4 PDF'e çevirir (kütüphanesiz): sayfalar tuvale çizilir, JPEG olarak PDF'e konur.
const TeklifPdf = (() => {
  const G = 1240, Y = 1754, K = 90; // A4, 150 dpi; kenar boşluğu
  const resimAl = src => new Promise(r => {
    const i = new Image();
    i.crossOrigin = 'anonymous'; i.onload = () => r(i); i.onerror = () => r(null); i.src = src;
    setTimeout(() => r(null), 6000); // gelmeyen resim PDF'i bekletmesin
  });

  // JPEG sayfalardan PDF dosyası (nesneler: 1 katalog, 2 sayfa ağacı, sonra her sayfa için sayfa + içerik + resim)
  const pdf = jpegler => {
    const y = new TextEncoder(), parca = [], yer = []; let boy = 0;
    const ekle = v => { const b = typeof v === 'string' ? y.encode(v) : v; parca.push(b); boy += b.length; };
    const nesne = (n, ...v) => { yer[n] = boy; ekle(`${n} 0 obj\n`); v.forEach(ekle); ekle('\nendobj\n'); };
    ekle('%PDF-1.4\n');
    nesne(1, '<</Type/Catalog/Pages 2 0 R>>');
    nesne(2, `<</Type/Pages/Count ${jpegler.length}/Kids[${jpegler.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`);
    jpegler.forEach((j, i) => {
      const n = 3 + i * 3, ciz = 'q 595.28 0 0 841.89 0 0 cm /R Do Q';
      nesne(n, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</R ${n + 2} 0 R>>>>/Contents ${n + 1} 0 R>>`);
      nesne(n + 1, `<</Length ${ciz.length}>>stream\n${ciz}\nendstream`);
      nesne(n + 2, `<</Type/XObject/Subtype/Image/Width ${G}/Height ${Y}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>stream\n`, j, '\nendstream');
    });
    const xref = boy;
    ekle(`xref\n0 ${yer.length}\n0000000000 65535 f \n${yer.slice(1).map(v => String(v).padStart(10, '0') + ' 00000 n \n').join('')}trailer<</Size ${yer.length}/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`);
    return new Blob(parca, { type: 'application/pdf' });
  };

  // ekrandaki arsa çizimini (uydu, sınır, ev) aynı renklerle tuvale çizer
  const haritaCiz = async (c, svg, x, y, g) => {
    const s = g / 420;
    // yer, transform özniteliklerinden: ekrandan ölçülürse çizim henüz gizliyken görüntü köşeye kayar
    const yeri = e => { let m = new DOMMatrix(); for (; e !== svg; e = e.parentNode) { const t = e.transform?.baseVal.consolidate(); if (t) m = DOMMatrix.fromMatrix(t.matrix).multiply(m); } return m; };
    // stiller kopyalanır: uydu beklenirken müşteri haritayı değiştirirse kopan öğenin canlı stili boşalır, sınır PDF'ten silinirdi
    const stil = e => { const cs = getComputedStyle(e); return Object.fromEntries(['fill', 'fillOpacity', 'fillRule', 'fontFamily', 'fontSize', 'fontWeight', 'opacity', 'stroke', 'strokeDasharray', 'strokeOpacity', 'strokeWidth', 'textAnchor'].map(k => [k, cs[k]])); };
    const oge = [...svg.querySelectorAll('image, path, rect, circle, text')].filter(e => !e.closest('[hidden]') && !e.matches('.ev-alan, .ev-tut, .ev-istek'))
      .map(e => ({ e, m: yeri(e), cs: stil(e) }));
    // uydu adresine ek: tarayıcı, izinsiz saklanan eski kopyayı getirip tuvali kilitlemesin
    const resimler = await Promise.all(oge.map(({ e }) => { const h = e.localName === 'image' && e.getAttribute('href'); return h ? resimAl(h + (h.startsWith('http') ? '?pdf=1' : '')) : null; }));
    c.save();
    c.beginPath(); c.roundRect ? c.roundRect(x, y, g, g * 300 / 420, 16) : c.rect(x, y, g, g * 300 / 420); c.clip();
    c.fillStyle = '#1C2124'; c.fillRect(x, y, g, g);
    oge.forEach(({ e, m, cs }, i) => {
      const v = ad => Number(e.getAttribute(ad)) || 0;
      c.save();
      c.translate(x, y); c.scale(s, s); c.transform(m.a, m.b, m.c, m.d, m.e, m.f);
      if (e.localName === 'image') { if (resimler[i]) c.drawImage(resimler[i], v('x'), v('y'), v('width'), v('height')); c.restore(); return; }
      const dolgu = /^rgb/.test(cs.fill), cizgi = /^rgb/.test(cs.stroke) && parseFloat(cs.strokeWidth) > 0;
      c.fillStyle = cs.fill; c.strokeStyle = cs.stroke; c.lineWidth = parseFloat(cs.strokeWidth); c.lineJoin = 'round';
      c.setLineDash((cs.strokeDasharray.match(/[\d.]+/g) || []).map(Number));
      if (e.localName === 'text') {
        c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; c.textAlign = { middle: 'center', end: 'right' }[cs.textAnchor] || 'left';
        const ty = v('y') + parseFloat(e.getAttribute('dy') || 0) * parseFloat(cs.fontSize);
        if (cizgi) { c.globalAlpha = Number(cs.strokeOpacity); c.strokeText(e.textContent, v('x'), ty); }
        c.globalAlpha = 1; c.fillText(e.textContent, v('x'), ty);
      } else {
        const p = new Path2D(e.localName === 'path' ? e.getAttribute('d') : undefined);
        if (e.localName === 'rect') p.rect(v('x'), v('y'), v('width'), v('height'));
        if (e.localName === 'circle') p.arc(v('cx'), v('cy'), v('r'), 0, 7);
        if (dolgu) { c.globalAlpha = cs.opacity * cs.fillOpacity; c.fill(p, cs.fillRule); }
        if (cizgi) { c.globalAlpha = cs.opacity * cs.strokeOpacity; c.stroke(p); }
      }
      c.restore();
    });
    c.restore();
  };

  // veri: { alan: '120', arsa: { svg, satirlar: [[ad, değer]] } | null, gruplar: [{ ad, secilen: [{ tur, ad, resim, tutar, miktar }] }], birim: 23000 | yok (verilirse ürün tutarları ve toplam yazılır) }
  return async veri => {
    const aile = getComputedStyle(document.body).fontFamily, tuval = document.createElement('canvas'), c = tuval.getContext('2d');
    tuval.width = G; tuval.height = Y;
    const sayfalar = []; let y;
    const yaz = (metin, x, yy, boy, kalin = 400, renk = '#1C2124', en = 9999) => {
      c.font = `${kalin} ${boy}px ${aile}`; c.fillStyle = renk; c.textAlign = 'left';
      // sığmayan metin alt satıra iner
      const satir = ['']; for (const k of metin.split(' ')) { const d = (satir.at(-1) + ' ' + k).trim(); if (satir.at(-1) && c.measureText(d).width > en) satir.push(k); else satir[satir.length - 1] = d; }
      satir.forEach((t, i) => c.fillText(t, x, yy + i * boy * 1.25));
      return satir.length * boy * 1.25;
    };
    const logo = await resimAl('img/km-logo.png');
    const ac = () => {
      c.fillStyle = '#fff'; c.fillRect(0, 0, G, Y);
      if (logo) c.drawImage(logo, K, 64, 64, 64);
      yaz('Kömürcüoğlu Mimarlık', K + 84, 107, 32, 700);
      c.font = `400 24px ${aile}`; const t = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
      yaz(t, G - K - c.measureText(t).width, 105, 24, 400, '#5B6266');
      c.fillStyle = '#1C2124'; c.fillRect(K, 156, G - 2 * K, 3);
      y = 230;
    };
    const kapat = async () => { const b = await new Promise(r => tuval.toBlob(r, 'image/jpeg', .86)); sayfalar.push(new Uint8Array(await b.arrayBuffer())); };
    const yerAc = async boy => { if (y + boy > Y - K) { await kapat(); ac(); } };

    ac();
    yaz('Teklif isteği', K, y, 50, 700); y += 50;
    if (veri.arsa) {
      const hg = 620, sx = K + hg + 45, sen = G - K - sx;
      await haritaCiz(c, veri.arsa.svg, K, y, hg);
      let sy = y + 20;
      for (const [ad, deger] of veri.arsa.satirlar) { yaz(ad, sx, sy, 21, 400, '#5B6266'); sy += 32 + yaz(deger, sx, sy + 32, 27, 700, '#1C2124', sen) + 16; }
      y = Math.max(y + hg * 300 / 420, sy - 30) + 70;
    } else { yaz('Evin alanı', K, y + 20, 21, 400, '#5B6266'); yaz(veri.alan + ' m²', K, y + 54, 30, 700); y += 130; }

    const en = (G - 2 * K - 40) / 2, kb = 130, tl = n => n.toLocaleString('tr-TR') + ' TL';
    for (const g of veri.gruplar) {
      const resimler = await Promise.all(g.secilen.map(u => resimAl(u.resim)));
      await yerAc(50 + kb);
      yaz(g.ad, K, y + 10, 32, 700); y += 40;
      for (let i = 0; i < g.secilen.length; i += 2) {
        await yerAc(kb);
        g.secilen.slice(i, i + 2).forEach((u, k) => {
          const x = K + k * (en + 40), r = resimler[i + k];
          if (r) c.drawImage(r, x, y, kb, kb);
          const ust = veri.birim ? 28 : 45;
          yaz(u.tur, x + kb + 22, y + ust, 21, 400, '#5B6266'); yaz(u.ad, x + kb + 22, y + ust + 35, 26, 700, '#1C2124', en - kb - 22);
          if (veri.birim) yaz(`${tl(u.tutar)}  ·  ${u.miktar}`, x + kb + 22, y + ust + 72, 23);
        });
        y += kb + 18;
      }
      y += 34;
    }
    if (veri.birim) {
      const ev = veri.alan * veri.birim, urun = veri.gruplar.flatMap(g => g.secilen).reduce((t, u) => t + u.tutar, 0);
      await yerAc(270);
      c.fillStyle = '#1C2124'; c.fillRect(K, y, G - 2 * K, 3); y += 52;
      for (const [ad, tutar, boy] of [[`Yapı bedeli (${veri.alan} m² × ${tl(veri.birim)})`, ev, 26], ...(urun ? [['Seçilen ürünler', urun, 26]] : []), ['Toplam (KDV hariç)', ev + urun, 38]]) {
        const kalin = boy > 30 ? 700 : 400; if (kalin === 700) y += 14;
        yaz(ad, K, y, boy, kalin); c.font = `700 ${boy}px ${aile}`; yaz(tl(tutar), G - K - c.measureText(tl(tutar)).width, y, boy, 700); y += 46;
      }
      if (urun) yaz('Ürün tutarları katalogdaki 100 m² örnek konuta göre örnektir.', K, y + 4, 21, 400, '#5B6266');
    }
    await kapat();
    return new File([pdf(sayfalar)], 'komurcuoglu-teklif-istegi.pdf', { type: 'application/pdf' });
  };
})();
