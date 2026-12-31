(() => {
  const $ = (s, k = document) => k.querySelector(s);
  const $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const TEL = '905455585588';
  const BIRIM = 23000; // yapı bedeli, TL/m²; yalnız fiyatlı PDF'te kullanılır
  const tl = n => Math.round(n).toLocaleString('tr-TR');

  const duvar = $('.duvar-video');

  // Giriş filmi: video bir kez oynar, bitmiş evde kalır. Tarayıcı kendiliğinden oynatmazsa (iPhone düşük güç modu) aynı film hareketli resimle gösterilir
  const film = $('.film-video');
  setTimeout(() => $('.film-sahne').classList.add('yazi'), 300);
  const bitmis = () => { $('.film-son').src = 'img/asama-5-bitmis.webp'; film.remove(); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) bitmis();
  else film.play().catch(() => {
    const r = new Image();
    r.onload = () => { $('.film-son').src = r.src; film.remove(); };
    r.onerror = bitmis;
    r.src = 'img/insaat.webp?v=2';
  });

  // Alan cetveli
  const m2 = $('#m2');
  const hesapla = () => {
    $('#m2-deger').textContent = m2.value;
    m2.setAttribute('aria-valuetext', `${m2.value} metrekare`);
    // ölçekli plan: 1 m = 14 birim, en-boy oranı 1,6
    const A = Number(m2.value), g = Math.sqrt(A * 1.6), d = A / g, P = 14;
    const w = g * P, h = d * P, x = (420 - w) / 2, y = (300 - h) / 2 - 6;
    const r = $('#plan-dis'); r.setAttribute('x', x); r.setAttribute('y', y); r.setAttribute('width', w); r.setAttribute('height', h);
    $('#plan-olcu').setAttribute('d', `M${x} ${y - 14}h${w}M${x} ${y - 18}v8M${x + w} ${y - 18}v8M${x - 14} ${y}v${h}M${x - 18} ${y}h8M${x - 18} ${y + h}h8`);
    const m = n => n.toFixed(1).replace('.', ',') + ' m';
    const tg = $('#plan-g'); tg.setAttribute('x', x + w / 2); tg.setAttribute('y', y - 20); tg.textContent = m(g);
    const td = $('#plan-d'); td.setAttribute('transform', `translate(${x - 20} ${y + h / 2}) rotate(-90)`); td.textContent = m(d);
    const ta = $('#plan-a'); ta.setAttribute('x', x + w / 2); ta.setAttribute('y', y + h / 2); ta.textContent = A + ' m²';
  };
  m2.addEventListener('input', hesapla);
  hesapla();

  // Projeler: sekme projeyi, küçük görsel ana görseli seçer; ana görsel tam ekran açılır
  const ana = $('#proje-ana');
  const kucukler = () => $$('.proje-kucuk li:not([hidden]) button');
  const anaYap = btn => {
    $$('.proje-kucuk button').forEach(x => x.removeAttribute('aria-current'));
    btn.setAttribute('aria-current', 'true');
    ana.src = btn.dataset.src; ana.alt = btn.dataset.alt;
  };
  $$('.proje-kucuk button').forEach(btn => btn.addEventListener('click', () => anaYap(btn)));
  $$('.proje-sekme button').forEach(t => t.addEventListener('click', () => {
    $$('.proje-sekme button').forEach(x => x.setAttribute('aria-selected', String(x === t)));
    $$('.proje-kucuk li').forEach(li => { li.hidden = li.dataset.kat !== t.dataset.kat; });
    anaYap(kucukler()[0]);
    $('.proje-kucuk').scrollLeft = 0;
  }));

  // Işık kutusu
  const isik = $('#isik');
  let sira = 0, isikListe = kucukler;
  const goster = i => {
    const l = isikListe();
    sira = (i + l.length) % l.length;
    $('#isik-img').src = l[sira].dataset.src;
    $('#isik-img').alt = l[sira].dataset.alt;
    $('#isik-yazi').textContent = `${l[sira].dataset.ad} (${sira + 1} / ${l.length})`;
  };
  if (typeof isik.showModal === 'function') {
    $('.proje-buyut').addEventListener('click', () => {
      isikListe = kucukler;
      goster(kucukler().findIndex(x => x.hasAttribute('aria-current')));
      isik.showModal();
    });
    isik.addEventListener('click', e => {
      const g = e.target.closest('[data-git]');
      if (g) g.dataset.git === 'kapat' ? isik.close() : goster(sira + Number(g.dataset.git));
      else if (e.target === isik || e.target.tagName === 'FIGURE') isik.close();
    });
    isik.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') goster(sira + 1);
      if (e.key === 'ArrowLeft') goster(sira - 1);
    });
  } else {
    $('.proje-buyut').addEventListener('click', () => window.open(ana.src, '_blank', 'noopener'));
  }

  // Kalem kalem hesap: evin alanı + seçilen malzemeler; fiyat gösterilmez, teklif WhatsApp'tan istenir
  const km2 = $('#k-m2');
  // malzeme bloğu (aşağıda) kendi listesini buraya bağlar: [{ ad, secilen: [{ tur: 'Lavabo ve ayna', ad: 'Alt dolap', adim }] }]
  let secimler = () => [];
  const dokumYaz = () => {
    const once = new Set($$('#k-dokum li').map(li => li.dataset.ad));
    $('#k-dokum').innerHTML = secimler().map(g => `<li data-ad="${g.ad}"${once.has(g.ad) ? '' : ' class="yeni"'}><b>${g.ad}</b>${g.secilen.map(x => `<button type="button" data-adim="${x.adim}"><span>${x.tur}</span><span>${x.ad}</span></button>`).join('')}</li>`).join('');
  };
  const alanYaz = v => { km2.value = m2.value = v; $('.miktar-deger b', km2.parentElement).textContent = v; hesapla(); };
  km2.addEventListener('input', () => { m2.value = km2.value; m2.dispatchEvent(new Event('input')); }); // harita m2'yi dinler
  m2.addEventListener('input', () => alanYaz(m2.value));
  // arsa bloğu (aşağıda) sorgulanan arsayı buraya bağlar: { svg, satirlar: [[ad, değer]] }
  let arsaBilgi = () => null;
  let hazir = null; // son yüklenen PDF: { iz, adres }; seçim ve harita değişmediyse yeniden yüklenmez
  // wa.me dosya taşıyamaz: PDF sunucuya konur, sohbete bağlantısı yazılır; olmazsa bilgiler yazı olarak gider
  const gonder = async (dugme, tel = TEL) => {
    if (dugme.getAttribute('aria-busy')) return;
    dugme.setAttribute('aria-busy', 'true');
    const arsa = arsaBilgi(), gruplar = secimler(), yazi = $('.yazi', dugme), ad = yazi.textContent, selam = 'Merhaba Mehmet Bey, teklif almak istiyorum.';
    let metin = [selam, '', ...(arsa ? arsa.satirlar : [['Ev', km2.value + ' m²']]).map(([a, d]) => `- ${a}: ${d}`)].join('\n')
      + gruplar.map(g => `\n\n${g.ad}\n` + g.secilen.map(x => `- ${x.tur}: ${x.ad}`).join('\n')).join('');
    // bilgisayarda sekme dokunuş anında açılır (sonra açılırsa tarayıcı engeller); telefonda aynı sekmeden uygulamaya geçilir
    const sekme = matchMedia('(pointer: fine)').matches ? window.open('', '_blank') : null;
    yazi.textContent = 'PDF hazırlanıyor…';
    const iz = metin + (arsa?.svg.innerHTML ?? ''); // evin haritadaki yeri de sayılır
    try {
      if (hazir?.iz !== iz) {
        // iki PDF gider: müşterinin gördüğü fiyatsız olan, adresin sonuna ? eklenince açılan fiyatlı olan
        const veri = { alan: km2.value, arsa, gruplar }, [sade, fiyatli] = await Promise.all([TeklifPdf(veri), TeklifPdf({ ...veri, birim: BIRIM })]);
        const r = await fetch('teklif.php', { method: 'POST', headers: { 'Content-Type': 'application/pdf', 'X-Ilk-Boy': sade.size }, body: new Blob([sade, fiyatli]), signal: AbortSignal.timeout?.(20000) });
        if (!r.ok) throw new Error(r.status);
        hazir = { iz, adres: new URL((await r.json()).yol, location.href).href };
      }
      metin = `${selam}\n${hazir.adres}`;
    } catch { /* metin olduğu gibi kalır */ }
    yazi.textContent = ad;
    dugme.removeAttribute('aria-busy');
    const adres = 'https://wa.me/' + tel + '?text=' + encodeURIComponent(metin);
    if (sekme) { sekme.opener = null; sekme.location.href = adres; } else location.href = adres;
  };
  $('#k-gonder').addEventListener('click', e => gonder(e.currentTarget));

  // Arsa ölçümü: ada/parsel ile belediyelerin açık parsel servisinden geometri (parsel.php), çekme sonrası sığan en büyük ev
  // belediye servisi adları karışık harfle veriyor (MERKEZEFENDİ, ALTINDERE): Türkçe baş harf büyük
  const adDuzelt = t => String(t).toLocaleLowerCase('tr').replace(/(^|[\s(/.-])(\S)/g, (m, a, b) => a + b.toLocaleUpperCase('tr')).replace(/ Ve(?= )/g, ' ve');
  const arsaForm = $('#arsa-form');
  if (arsaForm && typeof ArsaOlcum !== 'undefined') {
    const O = ArsaOlcum, svgNS = 'http://www.w3.org/2000/svg';
    const durum = (metin, hata) => { const d = $('#a-durum'); d.textContent = metin; d.toggleAttribute('data-hata', !!hata); };
    // Afyon İl Özel İdaresi ve Manisa Büyükşehir servisleri yurt dışındaki sunucuya (demo) yanıt vermiyor ama tarayıcıya açık (CORS): doğrudan sorulur.
    const arcgis = async (adres, par) => {
      const v = await fetch(`https://${adres}/query`, { method: 'POST', body: new URLSearchParams({ f: 'json', ...par }), signal: AbortSignal.timeout?.(12000) }).then(r => r.json()).catch(() => null);
      if (!v?.features) throw new Error(ULASILMADI);
      return v.features;
    };
    const liste = (f, ad, id) => f.map(x => ({ ad: x.attributes[ad], id: x.attributes[id] })).filter(x => x.ad);
    const tekil = { returnDistinctValues: true, returnGeometry: false };
    const DIS = {
      // parsellerin binde 4'ünde ilçe/köy boş, onlar bulunamaz
      afyon: async q => {
        const t = v => `'${String(v).replace(/'/g, "''")}'`, A = 'cbs.afyonozelidare.gov.tr/server/rest/services/APPLICATION/PARSELSORGU/MapServer/1';
        if (q.t === 'ilce') return liste(await arcgis(A, { where: 'ilce_adi IS NOT NULL', outFields: 'ilce_adi', ...tekil }), 'ilce_adi', 'ilce_adi');
        if (q.t === 'mahalle') return liste(await arcgis(A, { where: `ilce_adi=${t(q.id)}`, outFields: 'koy_adi', ...tekil }), 'koy_adi', 'koy_adi');
        return O.parselSec(await arcgis(A, { where: `ilce_adi=${t(q.i)} AND koy_adi=${t(q.m)} AND adano='${+q.a}' AND parselno='${+q.p}'`,
          outFields: 'tapualan,tapucinsaciklama,sistemkayittarihi', f: 'geojson' }), 'AFYONKARAHİSAR', q.i, q.m, `${+q.a}/${+q.p}`);
      },
      manisa: async q => {
        const M = 'gis.manisa.bel.tr/server/rest/services/tkgm/tkgmParsel/MapServer/';
        if (q.t === 'ilce') return liste(await arcgis(M + 1, { where: 'ilcead IS NOT NULL', outFields: 'ilcead,ilce_objectid_tapu', ...tekil }), 'ilcead', 'ilce_objectid_tapu');
        if (q.t === 'mahalle') return liste(await arcgis(M + 1, { where: `ilce_objectid_tapu=${+q.id}`, outFields: 'mahalle_tapukimlikno,tapumahallead', ...tekil }), 'tapumahallead', 'mahalle_tapukimlikno');
        const ad = [ilce, mah].map(x => x.selectedOptions[0].text), no = `adano='${+q.a}' AND parselno='${+q.p}'`, par = { outFields: 'tapualan,tapucinsaciklama', f: 'geojson' };
        let f = await arcgis(M + 1, { where: `mahalle_tapukimlikno=${+q.m} AND ${no}`, ...par });
        if (!f.length) { // Sarıgöl merkezinin dörtte birinde kaynakta ilçe/mahalle boş: seçilen mahallenin sınırı içinde aranır
          const [s] = await arcgis(M + 2, { where: `tapukimlikno=${+q.m}`, outSR: 4326, maxAllowableOffset: 0.00005, geometryPrecision: 6 });
          if (s?.geometry) f = await arcgis(M + 1, { where: `mahalle_tapukimlikno IS NULL AND ${no}`, geometry: JSON.stringify(s.geometry), geometryType: 'esriGeometryPolygon', inSR: 4326, spatialRel: 'esriSpatialRelIntersects', ...par });
        }
        return O.parselSec(f, 'MANİSA', ...ad, `${+q.a}/${+q.p}`);
      }
    };
    // Datça ve Menteşe'de parsel resim olarak gelir, sınır burada okunur; aynı numarada iki kayıt varsa hangisi olduğu resimden bilinemez
    const resimdenSinir = async ({ resim, kose, adet }) => {
      const i = new Image(), c = document.createElement('canvas'), N = c.width = c.height = 1000, x = c.getContext('2d', { willReadFrequently: true });
      i.src = 'data:image/png;base64,' + resim;
      if (!await i.decode().then(() => 1, () => 0)) return null; // bozuk resim: "çizimi alınamadı"
      x.drawImage(i, 0, 0);
      return adet > 1 ? null : O.cizimOku(x.getImageData(0, 0, N, N).data, N, kose);
    };
    const ULASILMADI = 'Harita servisine ulaşılamadı, biraz sonra tekrar deneyin.';
    const sunucudan = async q => {
      const r = await fetch('parsel.php?' + new URLSearchParams(q), { signal: AbortSignal.timeout?.(35000) }).catch(() => { throw new Error('Bağlantı kurulamadı, tekrar deneyin.'); });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j || j.hata) throw new Error(j?.hata || 'Parsel sorgusu bu sunucuda çalışmıyor');
      if (j.resim) j.geometri = await resimdenSinir(j);
      return j;
    };
    const getir = async q => {
      const s = await (DIS[q.il] || sunucudan)(q);
      if (q.t === 'parsel' ? !s : !s?.length) throw new Error(q.t === 'parsel' ? 'Bu ada/parsel bulunamadı' : ULASILMADI); // boş liste de hatadır
      return s;
    };
    const doldur = (sec, liste, bos) => {
      sec.replaceChildren(new Option(bos, ''), ...liste.sort((a, b) => (a.son || 0) - (b.son || 0) || a.ad.localeCompare(b.ad, 'tr')).map(x => new Option(adDuzelt(x.ad), x.id)));
      sec.disabled = false;
    };
    const il = $('#a-il'), ilce = $('#a-ilce'), mah = $('#a-mah');
    const bosSec = (sec, metin) => { sec.replaceChildren(new Option(metin, '')); sec.disabled = true; };
    // plan, cetvel ve fiyat arsa gösterilince açılır
    const ac = () => $('.fiyat-ic').classList.remove('bekliyor');
    let n = null, z = null, tapu = null, kisik = null, tutus = null, olcu = null, yer = null, konum = null, cekme = 0; // konum: evin elle seçilen ortası, metre
    const evG = document.createElementNS(svgNS, 'g');
    evG.setAttribute('class', 'ev-grup'); evG.setAttribute('tabindex', '0'); evG.setAttribute('role', 'button');
    // dokunulan alan çizim yenilenirken silinmez; silinirse telefon sürüklemeyi yarıda kesebilir
    const evIc = document.createElementNS(svgNS, 'g'), evAlan = document.createElementNS(svgNS, 'rect');
    evAlan.setAttribute('class', 'ev-alan'); evG.append(evIc, evAlan);
    const dugme = $('#arsa-form button'), hangi = $('#a-hangi');
    // haritayı ilk hâline alır: önceki arsa ne ekranda ne teklifte kalır, onun yüzünden kısılan m² geri gelir
    const birak = () => {
      n = null; $('.fiyat-ic').classList.add('bekliyor');
      $('#arsa-svg').setAttribute('hidden', ''); $('#plan-svg').removeAttribute('hidden');
      ['#a-sonuc', '#a-gonder', '#a-not'].forEach(id => { $(id).hidden = true; });
      $('#a-sigma').textContent = '';
      $('.hesap').classList.remove('evsiz'); $('#cetvel').classList.remove('sinirli');
      if (kisik) { m2.value = kisik.eski; kisik = null; m2.dispatchEvent(new Event('input')); }
    };
    let arama = 0; // il, ilçe ya da mahalle değişince süren arama geçersizdir
    const vazgec = () => { arama++; if (dugme.disabled) birak(); dugme.disabled = false; hangi.hidden = true; durum(''); };
    let istek = 0; // yalnız son istenen listenin yanıtı yazılır; geç gelen eski yanıt seçimi silmesin
    const ilceYukle = async () => {
      bosSec(ilce, 'Yükleniyor…');
      const bu = ++istek;
      try { const liste = await getir({ t: 'ilce', il: il.value }); if (bu === istek) { doldur(ilce, liste, 'İlçe seçin'); durum(''); } }
      catch (e) { if (bu === istek) { bosSec(ilce, 'Liste alınamadı'); durum(e.message, true); ac(); } } // sorgu çalışmıyorsa cetvel yine kullanılsın
    };
    mah.addEventListener('change', vazgec);
    il.addEventListener('change', () => { vazgec(); bosSec(mah, 'Önce ilçe seçin'); ilceYukle(); });
    new IntersectionObserver((e, o) => { if (e.at(-1).isIntersecting) { o.disconnect(); ilceYukle(); } }, { rootMargin: '600px' }).observe(arsaForm);
    ilce.addEventListener('change', async () => {
      vazgec();
      const id = ilce.value, bu = ++istek;
      bosSec(mah, id ? 'Yükleniyor…' : 'Önce ilçe seçin');
      if (!id) return;
      // hata olursa seçim boşalır, aynı ilçe yeniden seçilebilir
      try { const liste = await getir({ t: 'mahalle', il: il.value, id }); if (bu === istek) doldur(mah, liste, 'Mahalle seçin'); }
      catch (e) { if (bu === istek) { durum(e.message, true); ilce.value = ''; bosSec(mah, 'Önce ilçe seçin'); } }
    });
    // "1018/1" yazılır ya da yapıştırılırsa ada ve parsele ayrılır
    $('#a-ada').addEventListener('input', e => {
      const m = e.target.value.match(/^\s*(\d+)\s*[/-]\s*(\d*)\s*$/);
      if (m) { e.target.value = m[1]; $('#a-parsel').value = m[2]; $('#a-parsel').focus(); }
    });
    ['input', 'change'].forEach(t => arsaForm.addEventListener(t, e => e.target.removeAttribute('aria-invalid')));

    const m2tr = v => tl(v) + ' m²';
    const sayi = id => { const v = parseFloat(String($(id).value).replace(/[%\s]/g, '').replace(',', '.')); return v > 0 ? v : null; };
    const ondalik = v => String(Math.round(v * 100) / 100).replace('.', ',');
    let tekKat = 0, ikiKat = 0, dar = 0, tavan = Infinity, imar = '';
    // parselin çevresini taşan uydu kareleri (Esri World Imagery, anahtarsız), çizimle aynı dönüşle; tek büyük resim 3-11 sn sürüyordu, hazır kareler 0,5 sn
    const uydu = (sc, ox, oy) => {
      const { l0, f0, kx, ky, c, s, mx, my } = n.donus, h = tapu.geometri.coordinates[0];
      const L = h.map(p => p[0]), F = h.map(p => p[1]);
      let [l1, l2, f1, f2] = [Math.min(...L), Math.max(...L), Math.min(...F), Math.max(...F)];
      // döndürülmüş görüntü çerçeveyi köşelere kadar doldursun: her yana en az 80 m
      const payM = Math.max((l2 - l1) * kx, (f2 - f1) * ky, 80);
      l1 -= payM / kx; l2 += payM / kx; f1 -= payM / ky; f2 += payM / ky;
      // dünyanın 0-1 arası kare koordinatı ve tersi
      const mer = (l, f) => [(l + 180) / 360, .5 - Math.log(Math.tan((90 + f) * Math.PI / 360)) / (2 * Math.PI)];
      const ters = (x, y) => [(x * 360 - 180 - l0) * kx, (Math.atan(Math.exp((.5 - y) * 2 * Math.PI)) * 360 / Math.PI - 90 - f0) * ky];
      const [a, b] = mer(l1, f2), [a2, b2] = mer(l2, f1);
      const Z = Math.min(18, Math.floor(Math.log2(3.2 / Math.max(a2 - a, b2 - b)))), N = 2 ** Z; // 18'den ince kare yok; kenar başına en çok 5 kare
      const g = document.createElementNS(svgNS, 'g');
      g.setAttribute('class', 'uydu'); g.setAttribute('transform', `matrix(${sc * c} ${-sc * s} ${sc * s} ${sc * c} ${ox - sc * mx} ${oy - sc * my})`);
      for (let y = Math.floor(b * N); y < b2 * N; y++) for (let x = Math.floor(a * N); x < a2 * N; x++) {
        const [x1, y1] = ters(x / N, y / N), [x2, y2] = ters((x + 1) / N, (y + 1) / N);
        // kareler binde 5 taşar, dönük çizimde araları açılmasın
        g.append(el('image', { href: `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${Z}/${y}/${x}`, x: x1, y: -y1, width: (x2 - x1) * 1.005, height: (y1 - y2) * 1.005, preserveAspectRatio: 'none' }));
      }
      return g;
    };
    const el = (ad, ozn) => { const e = document.createElementNS(svgNS, ad); for (const k in ozn) e.setAttribute(k, ozn[k]); return e; };
    const ciz = () => {
      const svg = $('#arsa-svg');
      const G = Math.max(...n.map(p => p[0])), Y = Math.max(...n.map(p => p[1]));
      // küçük arsada çevre de görünsün (uydu en ince 0,6 m/piksel)
      const s = Math.min(380 / Math.max(G, 70), 240 / Math.max(Y, 45)), ox = (420 - G * s) / 2, oy = (290 - Y * s) / 2;
      const P = (x, y) => `${(ox + x * s).toFixed(1)} ${(oy + y * s).toFixed(1)}`;
      let kalan = '';
      if (z) for (let j = 0; j < z.sy; j++) for (let i = 0; i < z.sx; i++) {
        if (!z.ok[j * z.sx + i]) continue;
        let k = i; while (k + 1 < z.sx && z.ok[j * z.sx + k + 1]) k++;
        kalan += `M${P(i * z.h, j * z.h)}h${((k - i + 1) * z.h * s).toFixed(1)}v${(z.h * s).toFixed(1)}h-${((k - i + 1) * z.h * s).toFixed(1)}z`;
        i = k;
      }
      const ciz0 = [n, ...n.delikler].map(r => 'M' + r.map(p => P(...p)).join('L') + 'Z').join('');
      const parca = [uydu(s, ox, oy), el('path', { class: 'parsel-golge', d: ciz0 }), el('path', { class: 'parsel', 'fill-rule': 'evenodd', d: ciz0 }), el('path', { class: 'yapilabilir', d: kalan })];
      const kaynak = el('text', { class: 'kaynak', x: 412, y: 294, 'text-anchor': 'end' }); kaynak.textContent = 'Uydu: Esri, Maxar'; parca.push(kaynak);
      const bes = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].find(v => v * s >= 60) ?? 5000, cubuk = bes * s;
      const olcek = el('g', { class: 'olcek' });
      olcek.append(el('path', { d: `M16 288h${cubuk.toFixed(1)}M16 284v8M${(16 + cubuk).toFixed(1)} 284v8` }));
      const t0 = el('text', { x: 16, y: 279 }); t0.textContent = '0'; const t1 = el('text', { x: 16 + cubuk, y: 279, 'text-anchor': 'middle' }); t1.textContent = bes + ' m';
      olcek.append(t0, t1);
      // harita arsanın kenarına göre dönük; kuzey ayrıca gösterilir
      const kuzey = el('g', { class: 'kuzey', transform: 'translate(396 26)', role: 'img', 'aria-label': 'Kuzey yönü' });
      const kt = el('text', { 'text-anchor': 'middle', dy: '.36em' }); kt.textContent = 'K';
      kuzey.append(el('circle', { r: 10 }), el('path', { d: 'M0-19l5 7h-10z', transform: `rotate(${(Math.atan2(-n.donus.s, n.donus.c) * 180 / Math.PI).toFixed(1)})` }), kt);
      parca.push(olcek, kuzey, evG);
      svg.replaceChildren(...parca);
      olcu = { s, ox, oy };
      evCiz();
    };
    const evCiz = () => {
      const { s, ox, oy } = olcu, A = Number(m2.value), tek = z && A <= tavan && O.sigdir(z, A, konum);
      yer = tek || (z && A <= ikiKat && O.sigdir(z, A / 2, konum)); // tek katta sığmayan ev iki kata bölünür
      evG.toggleAttribute('hidden', !yer);
      if (yer) {
        const kutu = { x: ox + yer.x * s, y: oy + yer.y * s, width: yer.g * s, height: yer.d * s }, cx = kutu.x + kutu.width / 2, cy = kutu.y + kutu.height / 2, alt = kutu.y + kutu.height;
        const kucuk = kutu.width < (tek ? 70 : 125), ad = A + (tek ? ' m²' : ' m² · 2 kat');
        const t = el('text', { class: 'ev-yazi' + (kucuk ? ' disarida' : ''), x: Math.max(54, Math.min(366, cx)), y: kucuk ? kutu.y - 8 : cy, 'text-anchor': 'middle', dy: kucuk ? '0' : '.35em' }); t.textContent = ad;
        // parmak için tutma alanı ev küçük olsa da en az 56 birim (telefonda ~44 px)
        const tw = Math.max(56, kutu.width), th = Math.max(56, kutu.height + 22);
        for (const [k, v] of Object.entries({ x: cx - tw / 2, y: cy - th / 2 + 6, width: tw, height: th })) evAlan.setAttribute(k, v);
        evIc.replaceChildren(el('image', { ...kutu, class: 'ev-cati', href: yer.g >= yer.d ? 'img/cati.webp' : 'img/cati-dikey.webp', preserveAspectRatio: 'none' }), el('rect', { ...kutu, class: 'ev' }), t,
          el('circle', { class: 'ev-tut', cx, cy: alt + 7, r: 10 }), el('use', { class: 'ev-ok', href: '#i-arrows-move', x: cx - 7, y: alt, width: 14, height: 14 }));
        // ev parmağın olduğu yere sığmıyorsa kesik çerçeve parmağı izler, ev sığdığı yerde kalır
        if (tutus && konum) evIc.prepend(el('rect', { class: 'ev-istek', x: ox + (konum[0] - yer.g / 2) * s, y: oy + (konum[1] - yer.d / 2) * s, width: kutu.width, height: kutu.height }));
        evG.setAttribute('aria-label', `Ev, ${ad}. Ok tuşlarıyla taşınır.`);
      }
      const sigma = $('#a-sigma');
      sigma.toggleAttribute('data-hata', !!z && !yer);
      const not = yer || !z ? '' : dar ? `${ondalik(cekme)} m çekmeyle ev sığmıyor; 3 m çekmeyle iki katta en çok ${tl(dar)} m².` : ikiKat >= Number(m2.min) ? `Bu arsaya sığmıyor; iki katta en çok ${tl(ikiKat)} m².` : 'Bu arsaya bu ölçülerle ev sığmıyor.';
      if (sigma.textContent !== not) sigma.textContent = not; // sürüklerken ekran okuyucu aynı yazıyı yinelemesin
    };
    // ev haritada sürüklenir; parmağa en yakın sığdığı yerde durur, çekme sınırını geçemez
    const harita = $('#arsa-svg');
    const metre = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(harita.getScreenCTM().inverse()); return [(p.x - olcu.ox) / olcu.s, (p.y - olcu.oy) / olcu.s]; };
    const orta = () => [yer.x + yer.g / 2, yer.y + yer.d / 2];
    harita.addEventListener('touchstart', e => { if (e.target.closest('.ev-grup')) e.preventDefault(); }, { passive: false }); // evden tutunca sayfa kaymasın
    harita.addEventListener('pointerdown', e => {
      if (tutus || e.button || !e.target.closest('.ev-grup')) return;
      const p = metre(e), o = orta();
      tutus = { id: e.pointerId, x: p[0] - o[0], y: p[1] - o[1] };
      harita.setPointerCapture(e.pointerId); evG.classList.add('tutuluyor');
    });
    harita.addEventListener('pointermove', e => { if (tutus?.id !== e.pointerId) return; const p = metre(e); konum = [p[0] - tutus.x, p[1] - tutus.y]; evCiz(); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => harita.addEventListener(t, e => {
      if (tutus?.id !== e.pointerId) return;
      tutus = null; evG.classList.remove('tutuluyor');
      if (konum) { konum = orta(); evCiz(); }
    }));
    evG.addEventListener('keydown', e => {
      const y = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!y) return;
      e.preventDefault();
      // ev 1 m ilerler; arada sığmadığı dar yer varsa adım büyür ve ev öbür yana geçer
      const o = orta(), a = Math.max(1, z.h);
      for (let i = 1; i <= 60; i++) {
        konum = [o[0] + y[0] * a * i, o[1] + y[1] * a * i]; evCiz(); konum = orta();
        const dx = konum[0] - o[0], dy = konum[1] - o[1], ileri = dx * y[0] + dy * y[1], yana = Math.abs(dx * y[1]) + Math.abs(dy * y[0]);
        if (ileri > .01 && ileri >= yana / 2) return;
      }
      konum = o; evCiz();
    });
    const hesapla2 = () => {
      if (!n) return;
      const donus = n.donus.c;
      const t = sayi('#a-taks'), e = sayi('#a-emsal'), taks = t > 1 ? t / 100 : t, emsal = e > 5 || $('#a-emsal').value.includes('%') ? e / 100 : e; // TAKS 0,30 da 30 da yazılabilir
      cekme = Math.min(sayi('#a-cekme') ?? 0, 50); // daha büyüğü yanlış yazımdır, büyük tarlada telefonu saniyelerce kilitler
      imar = [`çekme ${ondalik(cekme)} m`, taks && $('#a-taks').value !== $('#a-taks').defaultValue && `TAKS ${ondalik(taks)}`, emsal && `emsal ${ondalik(emsal)}`].filter(Boolean).join(', ');
      const emsalUst = emsal ? emsal * tapu.alan : Infinity;
      tavan = Math.min(taks ? taks * tapu.alan : Infinity, emsalUst);
      const tur = O.tur(tapu.nitelik), [halka, ...delikler] = tapu.geometri.coordinates;
      if (tur === 'evsiz') { n = O.duzle(halka, delikler); z = null; tekKat = 0; } // orman, yol, kanal: yalnız sınır gösterilir
      else ({ n, z, tekKat } = O.enIyi(halka, delikler, cekme, tavan));
      if (n.donus.c !== donus) konum = null; // çizim başka açıya döndüyse eski yer geçersiz
      const ikiKatli = tek => Math.floor(Math.min(tek * 2, emsalUst) / 5 + 1e-9) * 5, enAz = Number(m2.min);
      ikiKat = ikiKatli(tekKat);
      // en küçük ev de sığmıyorsa 3 m çekmeyle ne sığdığı söylenir (küçük arsaların çoğu böyle)
      dar = z && ikiKat < enAz && cekme > 3 ? ikiKatli(O.enIyi(halka, delikler, 3, tavan).tekKat) : 0;
      if (dar < enAz) dar = 0;
      $('#a-yer').textContent = adDuzelt(tapu.ozet);
      $('#a-tapu').textContent = (tapu.cizimden ? '≈ ' : '') + m2tr(Math.round(tapu.alan)) + (tapu.cizimden ? ' (çizimden)' : '');
      ['#a-kalan', '#a-tek', '#a-iki'].forEach(id => { $(id).parentElement.hidden = !z; });
      $('#a-kalan').textContent = z ? m2tr(z.kalan) : '';
      $('#a-tek').textContent = m2tr(tekKat);
      $('#a-iki').textContent = m2tr(ikiKat);
      $('#a-cekme-ad').textContent = `${ondalik(cekme)} m çekmeyle kalan`;
      const ad = String(tapu.nitelik).toLocaleLowerCase('tr').replace(/^[\s-]+|[\s-]+$/g, '').replace(/(\p{L}),(?=\S)/gu, '$1, ');
      $('#a-not').textContent = tur === 'evsiz' ? `Kayıtta “${ad}” olarak geçiyor, ev hesabı yapılmadı.` : '';
      $('#a-not').hidden = tur !== 'evsiz';
      $('#a-nitelik').textContent = adDuzelt(ad);
      $('#a-nitelik').parentElement.hidden = !ad;
      $('.hesap').classList.toggle('evsiz', !z);
      $('#a-sonuc').hidden = $('#a-gonder').hidden = false;
      // cetvelde arsaya sığmayan kısım taralı
      const cet = $('#cetvel'), sinir = ikiKat;
      cet.classList.toggle('sinirli', !!z && sinir < Number(m2.max));
      cet.style.setProperty('--sinir', Math.max(Number(m2.min), sinir));
      ciz();
      // seçili alan arsaya sığmıyorsa cetvel sığan en büyük eve çekilir
      // önceki arsa ya da imar değeri yüzünden çekilmişse önce müşterinin seçtiği m²'ye dönülür
      const istenen = kisik && m2.value === kisik.yeni ? kisik.eski : m2.value;
      const hedef = ikiKat >= Number(m2.min) && Number(istenen) > ikiKat ? String(ikiKat) : istenen;
      kisik = hedef === istenen ? null : { eski: istenen, yeni: hedef };
      if (hedef !== m2.value) { m2.value = hedef; m2.dispatchEvent(new Event('input')); }
    };
    $('#arsa-form').addEventListener('submit', async e => {
      e.preventDefault();
      const ada = $('#a-ada').value.trim(), parsel = $('#a-parsel').value.trim();
      if (ilce.options.length < 2) { if (ilce.options[0].text !== 'Yükleniyor…') ilceYukle(); return; } // liste gelmemişse yeniden istenir
      const eksik = !ilce.value ? [ilce, 'İlçe seçin.'] : !mah.value ? [mah, 'Mahalle seçin.'] : !/^\d+$/.test(ada) ? [$('#a-ada'), 'Ada numarasını girin; ada yoksa 0 yazın.'] : !/^\d+$/.test(parsel) ? [$('#a-parsel'), 'Parsel numarasını girin.'] : null;
      if (eksik) { durum(eksik[1], true); eksik[0].setAttribute('aria-invalid', 'true'); eksik[0].focus(); return; }
      goster(() => getir({ t: 'parsel', il: il.value, i: ilce.value, m: mah.value, a: ada, p: parsel }));
    });
    const goster = async al => {
      const bu = ++arama;
      birak();
      hangi.hidden = true;
      dugme.disabled = true; // üst üste basılınca sunucuda sorgu birikmesin
      durum('Parsel aranıyor…');
      try {
        const yeni = await al();
        if (bu !== arama) return;
        if (yeni.secenek) { // aynı mahalle ve numarada birden çok parsel (Aydın, Afyon, Manisa, Muğla): ziyaretçi seçer
          durum('Bu numarada birden çok parsel var, sizinkini seçin:');
          hangi.replaceChildren(...yeni.secenek.map(s => {
            const b = document.createElement('button'), g = s.geometri, m = (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).reduce((t, p) => t + O.alan(O.duzle(p[0], p.slice(1))), 0);
            b.type = 'button'; b.className = 'dugme';
            b.textContent = [adDuzelt(s.yer), String(s.nitelik).toLocaleLowerCase('tr'), m2tr(Math.round(m))].filter(Boolean).join(', ');
            b.addEventListener('click', () => goster(async () => s));
            return b;
          }));
          hangi.hidden = false;
          return;
        }
        const g = yeni.geometri, parcalar = g?.type === 'Polygon' ? [g.coordinates] : g?.type === 'MultiPolygon' ? g.coordinates : [];
        if (!parcalar[0]?.[0]?.length) throw new Error('Bu parselin çizimi alınamadı');
        // bölünmüş parselde en büyük parça kullanılır
        const cizimler = parcalar.map(p => O.duzle(p[0], p.slice(1))), alanlar = cizimler.map(O.alan), i = alanlar.indexOf(Math.max(...alanlar));
        tapu = yeni; n = cizimler[i]; konum = null;
        tapu.geometri = { type: 'Polygon', coordinates: parcalar[i] };
        // kaynakta her 25 parselin birinde alan boş ya da virgülü kaymış (10 kat); o zaman çizimin alanı geçerli
        const toplam = alanlar.reduce((a, b) => a + b, 0);
        if (Math.abs(toplam - tapu.alan) > toplam / 2) { tapu.alan = toplam; tapu.cizimden = true; }
        $('#plan-svg').setAttribute('hidden', ''); $('#arsa-svg').removeAttribute('hidden');
        $$('.imar input').forEach(i => { i.value = i.defaultValue; }); // önceki arsanın imar değerleri buna taşınmasın
        hesapla2();
        $('.imar').open = !!dar; // çekme payı hemen değiştirilebilsin
        // sonuç uydu görüntüsü gelince açılır; boş koyu harita görünmesin (en çok 5 sn beklenir)
        durum('Uydu görüntüsü alınıyor…');
        const kareler = $$('#arsa-svg .uydu image').map(k => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = k.getAttribute('href'); }));
        await Promise.race([Promise.all(kareler), new Promise(r => setTimeout(r, 5000))]);
        if (bu !== arama) return;
        ac();
        durum('Arsa bulundu.'); // ekran okuyucu da duyar
        // telefonda harita düğmenin altında kalır; görünmüyorsa ekrana getirilir
        const plan = $('.fiyat-ic > .plan');
        if (plan.getBoundingClientRect().top > innerHeight / 2) { document.activeElement?.blur(); plan.scrollIntoView(); }
      } catch (err) {
        if (bu !== arama) return;
        birak();
        durum(err.message, true);
      } finally { if (bu === arama) dugme.disabled = false; }
    };
    ['#a-cekme', '#a-taks', '#a-emsal'].forEach(id => $(id).addEventListener('input', hesapla2));
    m2.addEventListener('input', () => {
      if (m2.value !== kisik?.yeni) kisik = null; // müşteri cetveli kendi oynattı
      if (n) evCiz();
    });
    arsaBilgi = () => n && {
      svg: $('#arsa-svg'),
      satirlar: [['Arsa', $('#a-yer').textContent], ['Tapu alanı', $('#a-tapu').textContent], ...($('#a-nitelik').textContent ? [['Niteliği', $('#a-nitelik').textContent]] : []),
        ...(z ? [['İmar', imar]] : []),
        ['Ev', `${m2.value} m²${!yer ? (z ? ' (bu imar değerleriyle arsaya sığmıyor)' : '') : yer.g * yer.d < m2.value * .75 ? ', 2 kat' : ''}`]]
    };
    $('#a-gonder').addEventListener('click', e => { e.preventDefault(); gonder(e.currentTarget); });
  }

  // Malzeme seçimleri (katalog R02: 30 karar × 4 seçenek) kalem kalem hesabın içinde: adım adım; İleri ile sıradaki soruya geçilir.
  // Tutar ve miktarlar katalogdaki 100 m² örnek konuta göredir (orantılama yok).
  const mzKalem = $('#mz-kalem');
  if (mzKalem) {
    const MALZEME = [
      { ad: 'Banyo', k: [
        { t: 'Lavabo ve ayna', q: 'Banyo lavabonuz nasıl olsun?', n: 'Lavabo, ayna, uyumlu batarya ve montaj dâhil. Tüm banyolara aynı takım uygulanır.', d: '01-lavabo', m: '1 takım', s: [['Ayaklı lavabo', 10625, 'Seramik ayak ve düz ayna'], ['Alt dolaplı lavabo', 24375, 'İki çekmece ve yuvarlak ayna'], ['Alt ve üst dolap', 39375, 'Meşe desenli dolap ve aynalı raf'], ['LED aynalı özel tasarım', 73625, 'Ceviz görünümlü dolap ve çanak lavabo']] },
        { t: 'Banyo duvarı', q: 'Banyo duvarında hangi dokuyu seversiniz?', n: 'Kapı boşluğu düşülmüş yaklaşık duvar alanı. Duşun iç duvarları bu hesaba dâhil.', d: '02-banyo-duvar', m: '21 m²', s: [['Beyaz metro seramik', 25725, 'Küçük ebatlı parlak yüzey'], ['Beton dokulu karo', 38063, 'Büyük ebatlı gri seramik'], ['Traverten desenli porselen', 50400, 'Yatay damarlı doğal taş görünümü'], ['Mermer desenli plaka', 103688, 'Geniş yüzeyde kesintisiz desen']] },
        { t: 'Banyo zemini', q: 'Banyo zemininizde hangi deseni istersiniz?', n: 'Duş zemini dâhil. Islak zemine uygun ürün sınıfı uygulama projesinde belirlenir.', d: '03-banyo-zemin', m: '4,5 m²', s: [['Mat gri karo', 5906, 'Küçük kare seramik'], ['Kum beji porselen', 8719, 'Geniş ebatlı taş deseni'], ['Terrazzo desenli karo', 12431, 'Renkli taş parçacıkları'], ['Altıgen mozaik', 20531, 'İki tonlu küçük parçalar']] },
        { t: 'Duşakabin', q: 'Duş alanını nasıl ayırmak istersiniz?', n: 'Her banyo için bir kabin veya sabit cam, profil ve montaj. Duş takımı ayrı seçilir.', d: '04-dusakabin', m: '1 adet', s: [['Buzlu cam', 14375, 'Beyaz çerçeveli sürgülü kabin'], ['Krom çerçeve', 23438, 'Şeffaf cam ve sürgülü kapı'], ['Siyah çerçeve', 33000, 'Menteşeli şeffaf panel'], ['Açık girişli duş', 51063, 'Tek parça sabit cam']] },
        { t: 'Duş takımı', q: 'Hangi duş takımını tercih edersiniz?', n: 'Batarya, duş başlıkları, bağlantı takımı ve montaj birlikte hesaplanır.', d: '05-dus-seti', m: '1 takım', s: [['Krom el duşu', 4875, 'Hortumlu tek başlık'], ['Tepe ve el duşu', 12250, 'Krom duş kolonu'], ['Siyah ankastre set', 23000, 'Kare tepe başlığı ve el duşu'], ['Pirinç tonlu set', 33625, 'Tavandan yağmur başlığı']] },
        { t: 'Klozet ve rezervuar', q: 'Hangi klozet modelini istersiniz?', n: 'Klozet, kapak, rezervuar ve modele uygun kumanda birlikte fiyatlandırılır.', d: '06-klozet', m: '1 takım', s: [['Klasik ayaklı', 10938, 'Görünür seramik rezervuar'], ['Duvara dayalı', 18125, 'Zemine oturan gövde ve gizli rezervuar'], ['Beyaz asma', 28000, 'Yerden yükseltilmiş oval form'], ['Mat siyah asma', 40375, 'Koyu renk gövde ve kumanda']] },
        { t: 'Havlupan', q: 'Banyonuzda hangi havlupanı istersiniz?', n: 'Banyo başına bir havlupan ve montajı. Isıtma sistemine uygunluk proje aşamasında kontrol edilir.', d: '07-havlupan', m: '1 adet', s: [['Beyaz merdiven', 4750, 'Yuvarlak yatay borular'], ['Parlak krom', 8625, 'Kavisli metal borular'], ['Antrasit panel', 14750, 'Tek yandan bağlı yassı profiller'], ['Dikey tasarım', 24750, 'Pirinç tonlu ısıtıcı çubuklar']] }
      ] },
      { ad: 'Mutfak', k: [
        { t: 'Mutfak dolabı', q: 'Mutfak dolaplarınız nasıl görünsün?', n: 'Alt ve üst dolaplar aynı hat boyunca tek takım sayılır. Gövde, kapak, kulp ve menteşe dâhil.', d: '08-mutfak-dolap', m: '5 m', s: [['Beyaz melamin', 73125, 'Düz kapak ve ince kulp'], ['Meşe desenli MDF', 101563, 'Ahşap dokulu düz kapak'], ['Çerçeveli lake', 136250, 'Adaçayı yeşili ve metal kulplar'], ['Ceviz ve füme cam', 201250, 'Çıtalı kapak ve ışıklı vitrin']] },
        { t: 'Mutfak tezgâhı', q: 'Mutfak tezgâhınız hangi malzemeden olsun?', n: 'Yaklaşık 60 cm derinliğinde tezgâh, kesim ve montaj. Tezgâh arası kaplama ayrıca seçilir.', d: '09-tezgah', m: '5 m', s: [['Ahşap desenli laminat', 17188, 'Sıcak meşe görünümü'], ['Koyu granit', 39375, 'Doğal taş ve benekli doku'], ['Beyaz kuvars', 71875, 'Sade kompozit yüzey'], ['Damarlı porselen', 118125, 'Geniş desen ve kalın kenar']] },
        { t: 'Tezgâh arası', q: 'Tezgâh arası duvarda ne görmek istersiniz?', n: 'Dolap hattı boyunca 60 cm yüksekliğinde kaplama öngörülür. Kesim ve uygulama dâhil.', d: '10-tezgah-arasi', m: '3 m²', s: [['Beyaz metro', 3938, 'Şaşırtmalı seramik dizilimi'], ['Taş desenli seramik', 6188, '60 × 120 cm büyük karo'], ['Yeşil sırlı karo', 9938, 'Dikey dizilim ve parlak doku'], ['Tek parça porselen', 24375, 'Mermer damarlı plaka']] },
        { t: 'Mutfak evyesi', q: 'Hangi evye mutfağınıza uygun?', n: 'Bir mutfak için evye, süzgeç, sifon ve montaj. Batarya ayrı seçilir.', d: '11-evye', m: '1 adet', s: [['Damlalıklı çelik', 5875, 'Tek hazne ve yan süzme alanı'], ['Antrasit kompozit', 14000, 'Tek geniş hazne'], ['Çift hazneli kompozit', 22375, 'İki ayrı yıkama alanı'], ['Aksesuarlı çelik', 45625, 'Kesme tahtası ve süzgeç seti']] },
        { t: 'Mutfak bataryası', q: 'Nasıl bir mutfak bataryası istersiniz?', n: 'Bir evye için batarya, bağlantı parçaları ve montaj dâhil.', d: '12-mutfak-batarya', m: '1 adet', s: [['Klasik krom', 3500, 'Alçak çıkışlı gövde'], ['Kuğu boynu', 5875, 'Yüksek ve kavisli krom çıkış'], ['Çekilebilir başlık', 10500, 'Mat siyah gövde ve uzayan uç'], ['Yaylı batarya', 18625, 'Pirinç tonlu profesyonel tip']] }
      ] },
      { ad: 'İç mekân', k: [
        { t: 'Salon ve oda parkesi', q: 'Salon ve odalarda hangi parkeyi istersiniz?', n: 'Kapalı brüt alanın yaklaşık %84’ünden banyo ve seramik zeminler düşülür. Süpürgelik ayrı seçilir.', d: '13-parke', m: '61,5 m²', s: [['Açık meşe laminat', 53044, 'Düz döşeme ve ince desen'], ['Bal meşe laminat', 76106, 'Geniş ve derzli plakalar'], ['Ceviz lamine', 133763, 'Koyu renk ahşap yüzey'], ['Balıksırtı meşe', 219094, 'Açılı döşenen lamine parke']] },
        { t: 'Antre ve mutfak zemini', q: 'Antre ve mutfak zemini nasıl olsun?', n: 'Kapalı brüt alanın %18’i antre, koridor ve mutfak zemini olarak ayrılır. Banyo bu alana girmez.', d: '14-ortak-zemin', m: '18 m²', s: [['Kare seramik', 20700, 'Kırık beyaz ve küçük ebat'], ['Beton görünümlü karo', 30375, 'Mat gri yüzey'], ['Taş dokulu porselen', 43875, 'Bej traverten deseni'], ['Mermer desenli porselen', 66150, 'İri ebat ve altın renkli damar']] },
        { t: 'Süpürgelik', q: 'Duvarla zemin nasıl birleşsin?', n: 'Parkeli odalar için yaklaşık toplam uzunluk. Köşe dönüşleri ve montaj dâhil.', d: '15-supurgelik', m: '70,7 m', s: [['Meşe desenli', 13698, 'Parkeyle uyumlu alçak profil'], ['Düz beyaz', 23419, 'Sade, orta yükseklikte profil'], ['Kademeli lake', 34466, 'Klasik yüksek profil'], ['Işıklı gölge derzi', 83956, 'Gömme profil ve LED şerit']] },
        { t: 'Salon duvarı', q: 'Salonunuzun ana duvarında hangi dokuyu istersiniz?', n: 'Tek bir dekoratif duvar hesaplanır. Diğer odaların standart boyası sabit yapı bedelindedir.', d: '16-salon-duvar', m: '12 m²', s: [['Düz mat boya', 3300, 'Sıcak kırık beyaz'], ['Dekoratif sıva', 13800, 'Toprak tonlarında mineral doku'], ['Meşe çıtalı panel', 31500, 'Dikey ahşap görünümlü kaplama'], ['Aydınlatmalı taş', 69750, 'Traverten plaka ve ışık detayı']] },
        { t: 'Salon tavanı', q: 'Salon tavanınız nasıl olsun?', n: 'Salon tavanının son kat uygulaması ve modele ait ışık şeridi dâhil. Dekoratif armatür ayrıca seçilir.', d: '17-tavan', m: '25 m²', s: [['Düz tavan', 7344, 'Pürüzsüz beyaz boya'], ['Kademeli tavan', 24688, 'Alçıpan çevre bandı'], ['Gizli ışıklı tavan', 44375, 'Havuz tavan ve LED şerit'], ['Ahşap çıtalı tavan', 80625, 'Meşe görünümlü çıtalar ve ışık hattı']] },
        { t: 'Dekoratif aydınlatma', q: 'Yemek alanında nasıl bir ışık istersiniz?', n: 'Yemek bölümü için tek armatür takımı ve montaj. Tavanın ışık şeritleri ayrıca hesaplanmaz.', d: '18-aydinlatma', m: '1 takım', s: [['Yuvarlak plafonyer', 2313, 'Tavana yakın opal difüzör'], ['Ray spot', 6063, 'Yönlendirilebilir başlıklar'], ['Halka sarkıt', 11563, 'İnce kablolu LED halka'], ['Küre avize', 24875, 'Pirinç gövde ve opal camlar']] }
      ] },
      { ad: 'Kapı ve mobilya', k: [
        { t: 'İç kapılar', q: 'Oda kapılarınız nasıl görünsün?', n: 'Kasa, pervaz ve kanat fiyata dâhildir. Kapı kolu ve kilit ayrı seçilir.', d: '19-ic-kapi', m: '5 adet', s: [['Beyaz panel', 42500, 'Klasik göbekli kapı'], ['Meşe desenli', 61250, 'Ahşap dokulu laminat'], ['Çizgili lake', 94375, 'Vizon tonunda mat yüzey'], ['Gizli kasalı ceviz', 153750, 'Duvarla aynı düzlemde kanat']] },
        { t: 'İç kapı kolları', q: 'İç kapılarınız için hangi kolu istersiniz?', n: 'Her iç kapı için iki yüzlü kol takımı, rozet veya ayna, uyumlu kilit ve montaj.', d: '20-kapi-kolu', m: '5 takım', s: [['Krom aynalı', 4875, 'Uzun plakalı kavisli kol'], ['Saten nikel', 8000, 'Düz kol ve yuvarlak rozet'], ['Mat siyah', 12188, 'Köşeli kol ve kare rozet'], ['Fırçalı pirinç', 20000, 'Tırtıklı metal tutamak']] },
        { t: 'Antre vestiyeri', q: 'Evinizin girişinde nasıl bir vestiyer olsun?', n: 'Antre için bir adet yaklaşık 1,80 m genişliğinde vestiyer. Oturma nişi ve ayna modele bağlıdır.', d: '21-vestiyer', m: '1 takım', s: [['Askılık ve ayakkabılık', 15625, 'Açık askı ve kısa dolap'], ['Aynalı vestiyer', 33438, 'Tam boy kapaklar ve ayna'], ['Oturma nişli dolap', 53250, 'Bank, askılık ve boy dolapları'], ['Işıklı özel üretim', 81875, 'Ceviz çıtalar ve aydınlatmalı ayna']] },
        { t: 'Yatak odası dolabı', q: 'Yatak odası dolabınız nasıl olsun?', n: 'Bir yatak odasında yaklaşık 240 cm yüksekliğinde sabit dolap. Metre hesabı dolap cephesi boyuncadır.', d: '22-gardirop', m: '3 m', s: [['Beyaz melamin', 40125, 'Menteşeli düz kapaklar'], ['Aynalı sürgü', 57188, 'Meşe desenli geniş paneller'], ['Çerçeveli lake', 76875, 'Vizon kapak ve uzun kulp'], ['Işıklı füme cam', 120750, 'İnce profil ve aydınlatılmış raflar']] },
        { t: 'Çamaşır dolabı', q: 'Çamaşır alanını nasıl düzenleyelim?', n: 'Tek makine yeri için sabit mobilya. Görseldeki makine ve taşınabilir sepetler fiyata dâhil değildir.', d: '23-camasir', m: '1 takım', s: [['Açık raflar', 4563, 'Ahşap desenli duvar rafları'], ['Üst dolap ve tabla', 13750, 'Beyaz kapaklar ve ahşap tabla'], ['Boy dolaplı modül', 26500, 'Makine nişi ve kapalı depolama'], ['Kapaklı çamaşır ünitesi', 49750, 'Ceviz yüzey ve aydınlatmalı raflar']] },
        { t: 'Ana giriş kapısı', q: 'Evinizin giriş kapısı nasıl olsun?', n: 'Bir ana giriş için kapı, kasa, kol, kilit ve varsa sabit yan cam dâhil. Cam alanı pencere hesabına girmez.', d: '24-giris', m: '1 takım', s: [['Antrasit çelik', 28125, 'Yatay çizgili panel'], ['Ahşap desenli çelik', 41125, 'Meşe görünümü ve uzun tutamak'], ['Yan camlı kapı', 60938, 'Koyu panel ve sabit cam'], ['Pivot giriş', 103125, 'Ceviz çıtalı geniş kanat']] }
      ] },
      { ad: 'Dış cephe', k: [
        { t: 'Pencere doğramaları', q: 'Pencere çerçeveleriniz nasıl olsun?', n: 'Pencere boşluğu üzerinden doğrama, çift cam ve montaj. Giriş kapısı ve panjurlar hariç.', d: '25-pencere', m: '17 m²', s: [['Beyaz PVC', 145563, 'Klasik beyaz çerçeve'], ['Antrasit PVC', 182750, 'Koyu gri profil'], ['Meşe desenli PVC', 219938, 'Ahşap desenli profil'], ['İnce alüminyum', 337875, 'Dar kesit ve geniş cam yüzeyi']] },
        { t: 'Dış cephe', q: 'Evinizin dış cephesi nasıl görünsün?', n: 'Tüm net cepheye uygulanmış ortalama bitiş bedeli. Vurgulu seçeneklerde yaklaşık %30 kaplama ve %70 boyalı', d: '26-cephe', m: '103,8 m²', s: [['Tek renk boya', 57090, 'Kırık beyaz mineral yüzey'], ['İki renk boya', 86933, 'Kum beji ve antrasit çerçeve'], ['Ahşap vurgulu cephe', 166080, 'Dikey ahşap görünümlü paneller'], ['Traverten cephe', 275070, 'Girişte doğal taş vurgusu']] },
        { t: 'Çatı kaplaması', q: 'Çatıda hangi kaplamayı istersiniz?', n: 'Eğim ve saçak payı dâhil yaklaşık çatı yüzeyi. Taşıyıcı ve ana yalıtım sabit yapı bedelindedir.', d: '27-cati', m: '118 m²', s: [['Bitümlü şıngıl', 104725, 'Koyu renkli granüllü yüzey'], ['Kiremit kırmızısı', 146025, 'Geleneksel kil kiremit'], ['Antrasit kiremit', 203550, 'Düz profilli beton kiremit'], ['Kenet metal', 317125, 'Dik hatlı koyu metal yüzey']] },
        { t: 'Veranda zemini', q: 'Veranda zemininde hangi dokuyu istersiniz?', n: 'Yalnızca hazır altlık üstüne kaplama ve montaj. Verandanız yoksa ev bilgilerinde alanı sıfır yapabilirsiniz.', d: '28-veranda', m: '12 m²', s: [['Gri dış mekân karosu', 13800, 'Mat ve dokulu seramik'], ['Kum beji porselen', 22650, 'Geniş dikdörtgen plakalar'], ['Kompozit deck', 38250, 'Ahşap görünümlü döşeme'], ['Doğal traverten', 48750, 'Farklı boyutlarda taş döşeme']] },
        { t: 'Dış cephe aydınlatması', q: 'Bahçe cephesinde hangi apliği istersiniz?', n: 'Dış duvar armatürleri ve montajı. Bahçe yolları ve peyzaj aydınlatması hariç.', d: '29-aplik', m: '6 adet', s: [['Yuvarlak aplik', 6450, 'Opal yüzey ve koyu çerçeve'], ['Çift yönlü aplik', 11625, 'Yukarı ve aşağı ışık veren gövde'], ['Çizgisel LED', 22350, 'İnce ve uzun dikey ışık'], ['Taş dokulu aplik', 46875, 'Oniks görünümü ve metal çerçeve']] },
        { t: 'Giriş saçağı', q: 'Giriş kapısının üzerinde nasıl bir saçak olsun?', n: 'Yaklaşık 1,80 × 1,00 m giriş saçağı ve montajı. Taşıyıcı bağlantı ve ölçüler projeyle netleşir.', d: '30-markiz', m: '1 takım', s: [['Polikarbon markiz', 10250, 'Kavisli şeffaf örtü'], ['Düz metal saçak', 20750, 'Antrasit konsol ve üst kaplama'], ['Askılı cam markiz', 34125, 'Metal gergiler ve şeffaf cam'], ['Işıklı ahşap tavan', 55625, 'Metal çerçeve ve sıcak LED']] }
      ] }
    ];
    const tum = MALZEME.flatMap(g => g.k), N = tum.length;
    // başlangıçta seçim yok; seçilmeyen kalem toplama girmez. Seçimler bu tarayıcıda saklanır, yenileyince kaybolmaz.
    const DEPO = 'kalem-secim';
    let secim = tum.map(() => null), adim = 0;
    try {
      const k = JSON.parse(localStorage.getItem(DEPO));
      if (k?.secim.length === N) { secim = k.secim.map(i => ([0, 1, 2, 3].includes(i) ? i : null)); adim = tum[k.adim] ? k.adim : 0; }
    } catch {}
    const sakla = () => { try { localStorage.setItem(DEPO, JSON.stringify({ secim, adim })); } catch {} };
    const secili = x => secim[tum.indexOf(x)] !== null;
    const resim = (x, i) => `img/malzeme/${x.d}-${i + 1}.webp`;

    mzKalem.innerHTML = `<div class="mz-gruplar" role="group" aria-label="Seçim bölümleri">${MALZEME.map(g => `<button type="button">${g.ad} <small></small></button>`).join('')}</div>
      <div class="mz-bas"><div class="mz-cizgi"></div><h3 tabindex="-1"></h3></div>
      <div class="mz-kartlar"></div>
      <div class="mz-gezin"><button type="button" class="mz-geri"><svg class="ik" aria-hidden="true"><use href="#i-chevron-left"/></svg>Geri</button><span class="mz-adim"></span><button type="button" class="mz-ileri"><span></span><svg class="ik" aria-hidden="true"><use href="#i-chevron-right"/></svg></button></div>`;
    const sekmeler = $$('.mz-gruplar button', mzKalem), cizgi = $('.mz-cizgi', mzKalem), soru = $('h3', mzKalem), kartlar = $('.mz-kartlar', mzKalem);
    const [geri, ileri] = $$('.mz-gezin button', mzKalem);

    // adım değişmeden güncellenenler: işaretler, sayaçlar, tutarlar
    const yenile = () => {
      const x = tum[adim], g = MALZEME.find(y => y.k.includes(x)), dolu = secim.filter(i => i !== null).length;
      $$('.mz-sec', kartlar).forEach((b, i) => b.setAttribute('aria-pressed', String(i === secim[adim])));
      sekmeler.forEach((b, i) => {
        $('small', b).textContent = `${MALZEME[i].k.filter(secili).length}/${MALZEME[i].k.length}`;
        MALZEME[i] === g ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current');
      });
      [...cizgi.children].forEach((b, i) => b.classList.toggle('dolu', secili(g.k[i])));
      $('.mz-temizle').hidden = !dolu;
      $('span', ileri).textContent = adim === N - 1 ? 'Özet' : 'İleri';
    };
    const ortala = () => {
      const sk = $('[aria-current]', sekmeler[0].parentElement), kap = sk.parentElement;
      kap.scrollLeft = sk.offsetLeft - kap.offsetLeft - (kap.clientWidth - sk.offsetWidth) / 2;
    };
    let yakin = false; // resimler bölüm yaklaşınca iner, giriş videosunun önüne geçmez
    const ciz = () => {
      const x = tum[adim], g = MALZEME.find(y => y.k.includes(x));
      $('.mz-adim', mzKalem).innerHTML = `<b>Adım ${adim + 1}</b> / ${N}`;
      soru.textContent = x.q;
      cizgi.innerHTML = g.k.map(y => `<button type="button" aria-label="${y.t}"${y === x ? ' aria-current="step"' : ''}></button>`).join('');
      kartlar.innerHTML = x.s.map((o, i) => `<div class="mz-kart"><button type="button" class="mz-sec"><img ${yakin ? 'src' : 'data-src'}="${resim(x, i)}" alt="" width="1200" height="1200" decoding="async"><span><b>${o[0]}</b><small>${o[2]}</small></span></button><button type="button" class="mz-buyut" aria-label="Büyüt: ${o[0]}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15.2 15.2 21.5 21.5M10 7v6M7 10h6"/></svg></button></div>`).join('');
      geri.disabled = adim === 0;
      const sonraki = tum[adim + 1];
      if (yakin && sonraki) $('img', kartlar).addEventListener('load', () => sonraki.s.forEach((o, i) => { new Image().src = resim(sonraki, i); }), { once: true });
      yenile();
      ortala();
    };
    let gecis;
    const git = i => {
      clearTimeout(gecis);
      if (i >= N) { $('.kalem-sonuc').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      adim = Math.max(0, i); sakla(); ciz();
      soru.focus({ preventScroll: true });
      // dört seçenek kaydırmadan görünsün: bölüm her adımda ekranın üstüne oturur
      mzKalem.scrollIntoView({ block: 'start' });
    };
    kartlar.addEventListener('click', e => {
      const kart = e.target.closest('.mz-kart');
      if (!kart) return;
      const i = [...kartlar.children].indexOf(kart), x = tum[adim];
      if (e.target.closest('.mz-buyut')) {
        isikListe = () => x.s.map((o, k) => ({ dataset: { src: resim(x, k), alt: o[0], ad: `${o[0]}: ${o[2]}` } }));
        goster(i); isik.showModal(); return;
      }
      if (e.detail > 1) return; // çift tıklama seçimi geri almasın
      clearTimeout(gecis);
      secim[adim] = secim[adim] === i ? null : i;
      sakla(); yenile(); dokumYaz();
      // seçim işareti görülsün, sonra sıradaki soru kendiliğinden gelir; seçim geri alınınca adımda kalınır
      if (secim[adim] !== null) gecis = setTimeout(() => git(adim + 1), 550);
    });
    sekmeler.forEach((b, i) => b.addEventListener('click', () => git(tum.indexOf(MALZEME[i].k.find(x => !secili(x)) || MALZEME[i].k[0]))));
    cizgi.addEventListener('click', e => {
      const i = [...cizgi.children].indexOf(e.target);
      if (i >= 0) git(tum.indexOf(MALZEME.find(g => g.k.includes(tum[adim])).k[i]));
    });
    geri.addEventListener('click', () => git(adim - 1));
    ileri.addEventListener('click', () => git(adim + 1));
    $('.mz-temizle').addEventListener('click', () => {
      if (!confirm('Tüm seçimler silinsin mi?')) return;
      secim = tum.map(() => null); git(0); dokumYaz();
    });
    secimler = () => MALZEME.filter(g => g.k.some(secili)).map(g => ({ ad: g.ad, secilen: g.k.filter(secili).map(x => { const n = tum.indexOf(x); return { tur: x.t, ad: x.s[secim[n]][0], adim: n, resim: resim(x, secim[n]), tutar: x.s[secim[n]][1], miktar: x.m }; }) }));
    $('#k-dokum').addEventListener('click', e => { const b = e.target.closest('[data-adim]'); if (b) git(Number(b.dataset.adim)); });
    ciz();
    new IntersectionObserver((e, o) => {
      if (!e[0].isIntersecting) return;
      o.disconnect();
      yakin = true;
      ciz();
    }, { rootMargin: '300px 0px' }).observe(mzKalem);
    dokumYaz();
    // kayıtlı adımla açılışta genişlikler yazı tipi yüklenince kesinleşir
    document.fonts.ready.then(() => setTimeout(ortala));
    // telefonda seçim yaparken arama çubuğu çekilir, görsellere yer açılır
    const izle = (el, sinif, pay) => new IntersectionObserver(e => document.documentElement.classList.toggle(sinif, e.at(-1).isIntersecting), { rootMargin: pay }).observe(el);
    izle(mzKalem, 'kalem-ekranda', '-45% 0px -45% 0px');
  }

  // Duvar katmanları: tıklanan katmanın görseli gösterilir.
  // Telefonda kadran: katman adları dönen bir silindirde, ince çentikler ayrı ve yuvarlak bir halkada; sondan sonra baştaki gelir (döngü)
  const katmanlar = $$('.katman-yan li');
  if (katmanlar.length) {
    const liste = $('.katman-yan');
    katmanlar.forEach((li, i) => { li.dataset.i = i; });
    // döngü için iki yana kopyalar (masaüstünde gizli); kopyalar seçilince asıl katman seçilir
    const kopya = () => katmanlar.map(li => { const k = li.cloneNode(true); k.classList.add('klon', 'geldi'); k.setAttribute('aria-hidden', 'true'); $('button', k).tabIndex = -1; return k; });
    liste.prepend(...kopya()); liste.append(...kopya());
    const tumu = $$('li', liste), dugme = li => $('button', li);
    let secili = -1, onceki = -1;
    const kutu = document.createElement('span');
    kutu.className = 'duvar-kutu'; duvar.before(kutu); kutu.append(duvar);
    const sec = i => {
      if (i === secili) return;
      onceki = secili; secili = i;
      tumu.forEach(li => { const s = Number(li.dataset.i) === i; li.classList.toggle('secili', s); dugme(li).setAttribute('aria-pressed', String(s)); });
      const ileri = onceki < 0 || ((i - onceki + katmanlar.length) % katmanlar.length) <= katmanlar.length / 2;
      // son katmanda üç seçenek var (ahşap, taş, panel): sırayla kaplanır, sonuncuda durur
      const resimler = katmanlar[i].dataset.img.split(' ');
      clearTimeout(siradaki);
      const kaplat = k => { kapla(resimler[k], ileri); if (resimler[k + 1]) siradaki = setTimeout(() => kaplat(k + 1), 1900); };
      kaplat(0);
    };
    let siradaki;
    const kapla = (yeni, ileri) => {
      if (duvar.getAttribute('src') === yeni && !kutu.querySelector('.duvar-ust')) return;
      // yeni katman duvarın üstüne sürülür: dışa doğru gidince sağdan, içe doğru gidince soldan (döngüde kısa yön)
      kutu.querySelectorAll('.duvar-ust').forEach(u => u.remove());
      const ust = Object.assign(new Image(), { className: 'duvar-ust ' + (ileri ? 'sagdan' : 'soldan'), alt: '' });
      ust.onload = () => { kutu.append(ust); ust.addEventListener('animationend', () => { duvar.src = yeni; duvar.onload = () => ust.remove(); }, { once: true }); };
      ust.src = yeni;
    };
    const kadran = () => matchMedia('(max-width: 760px)').matches;
    const ortala = (li, nasil = 'smooth') => liste.scrollTo({ left: li.offsetLeft + li.offsetWidth / 2 - liste.clientWidth / 2, behavior: nasil });
    tumu.forEach(li => dugme(li).addEventListener('click', () => { if (kadran()) ortala(li); sec(Number(li.dataset.i)); }));

    // çentik halkası: 10 px'lik çok sayıda ince yüz, her biri 4°; böylece köşeli değil yuvarlak döner
    // tek silindir: çentikler ve adlar aynı yüzeyde; açı = yay uzunluğu / R (px). P: CSS perspektifiyle aynı olmalı
    const P = 900, YUZ = 10, N = 71, ORTA = (N - 1) / 2;
    const halka = Object.assign(document.createElement('div'), { className: 'halka3b' });
    halka.setAttribute('aria-hidden', 'true');
    const yuzler = Array.from({ length: N }, () => halka.appendChild(document.createElement('i')));
    $('.katman-kadran').prepend(halka);

    let kare = 0, durdu, kullanici = false;
    ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(o => liste.addEventListener(o, () => { kullanici = true; }, { passive: true }));
    const egil = () => {
      kare = 0;
      if (!kadran()) { tumu.forEach(li => { dugme(li).style.transform = ''; dugme(li).style.opacity = ''; }); return; }
      const w = katmanlar[0].offsetWidth, merkez = liste.scrollLeft + liste.clientWidth / 2;
      // yarıçap: 90°'deki çentik perspektifle bandın kenarına düşsün (H = görünen yarı genişlik)
      const H = liste.clientWidth / 2 - 10, R = H * P / (P - H);
      const yerlestir = (el, px) => {
        const a = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, px / R));
        el.style.transform = `translateX(${(R * Math.sin(a)).toFixed(2)}px) translateZ(${(R * Math.cos(a) - R).toFixed(2)}px) rotateY(${(a * 180 / Math.PI).toFixed(2)}deg)`;
        return a;
      };
      let en = null, enUzak = Infinity;
      tumu.forEach(li => {
        const px = li.offsetLeft + li.offsetWidth / 2 - merkez, d = px / w;
        if (Math.abs(d) < enUzak) { enUzak = Math.abs(d); en = li; }
        const b = dugme(li), a = Math.abs(px / R);
        // ad akışta zaten px kadar kaymış; silindir konumuna taşımak için akıştaki kaymayı geri al
        yerlestir(b, px);
        b.style.transform = `translateX(${(-px).toFixed(2)}px) ` + b.style.transform;
        b.style.opacity = a >= Math.PI / 2 * .92 ? 0 : Math.max(0, Math.cos(a) * 1.2 - .2).toFixed(2);
      });
      // çentikler: 10 px'de bir, katman başına 14; katman ortasındaki uzun
      const taban = katmanlar[0].offsetLeft + w / 2, u = (merkez - taban) / YUZ, g = Math.floor(u), faz = u - g;
      yuzler.forEach((y, k) => {
        const o = k - ORTA, a = yerlestir(y, (o - faz) * YUZ);
        y.style.transform = `translateX(-${YUZ / 2}px) ` + y.style.transform;
        y.style.opacity = Math.abs((o - faz) * YUZ / R) >= Math.PI / 2 ? 0 : Math.max(.15, Math.cos(a)).toFixed(2);
        y.classList.toggle('uzun', (((g + o) % 14) + 14) % 14 === 0);
      });
      // çevirirken ortaya gelen katmanın görseli hemen gelir
      if (kullanici) sec(Number(en.dataset.i));
      clearTimeout(durdu);
      durdu = setTimeout(() => {
        // kopya ortadaysa aynı görünen asıl katmana sessizce atla: sonsuz döngü
        if (en.classList.contains('klon')) { liste.scrollLeft += katmanlar[Number(en.dataset.i)].offsetLeft - en.offsetLeft; }
        if (kullanici) sec(Number(en.dataset.i));
      }, 140);
    };
    liste.addEventListener('scroll', () => { if (!kare) kare = requestAnimationFrame(egil); }, { passive: true });
    addEventListener('resize', () => { if (!kare) kare = requestAnimationFrame(egil); });
    // bölüm ekrana girince duvar kat kat kendiliğinden kapanır; listeye dokununca durur
    const geldi = () => katmanlar.forEach(li => li.classList.add('geldi'));
    const goster = i => { if (kadran()) ortala(katmanlar[i]); sec(i); };
    const oyna = i => {
      if (kullanici) { geldi(); return; }
      katmanlar[i].classList.add('geldi');
      goster(i);
      if (i < katmanlar.length - 1) setTimeout(() => oyna(i + 1), 850);
    };
    requestAnimationFrame(() => { if (kadran()) { geldi(); ortala(katmanlar[0], 'instant'); } egil(); });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) geldi();
    else new IntersectionObserver((e, g) => {
      if (!e.at(-1).isIntersecting) return;
      g.disconnect();
      Promise.allSettled(katmanlar.flatMap(li => li.dataset.img.split(' ')).map(src => Object.assign(new Image(), { src }).decode())).then(() => oyna(0));
    }, { threshold: .4 }).observe(duvar);
  }

  // gece modu düğmesi: seçim saklanır; elle seçilmediyse gece modu açılır
  const temaD = $('.tema-dugme');
  if (temaD) {
    const kok = document.documentElement;
    const yaz = () => temaD.setAttribute('aria-checked', String(kok.dataset.tema === 'gece'));
    temaD.addEventListener('click', () => { kok.dataset.tema = kok.dataset.tema === 'gece' ? 'gunduz' : 'gece'; localStorage.setItem('tema', kok.dataset.tema); yaz(); });
    yaz();
  }
})();

(() => {
  const ig = document.querySelector('.ig-yapis');
  if (!ig) return;
  const sahne = document.querySelector('.film-ekran');
  let bekliyor = false;
  const guncelle = () => {
    bekliyor = false;
    if (ig.classList.contains('kalk')) return;
    // 100dvh bazı uygulama içi tarayıcılarda gerçek ekrandan uzun; kanca alt çubuğun arkasına girmesin diye ölçülür
    const cubuk = document.querySelector('.alt-cubuk');
    const zemin = cubuk && getComputedStyle(cubuk).display !== 'none' ? cubuk.getBoundingClientRect().top - 8 : innerHeight - 24;
    // kanca ev görüntüsünün içinde kalır ve onunla yükselir; görüntü geçince vincin altında bekler
    const taban = Math.min(zemin - Math.max(0, scrollY), sahne.getBoundingClientRect().bottom - 14);
    ig.style.setProperty('--taban', Math.round(taban) + 'px');
    ig.classList.toggle('park', taban < 150);
  };
  const iste = () => { if (!bekliyor) { bekliyor = true; requestAnimationFrame(guncelle); } };
  addEventListener('scroll', iste, { passive: true });
  addEventListener('resize', iste);
  visualViewport?.addEventListener('resize', iste);
  new ResizeObserver(iste).observe(sahne);
  guncelle();

  // kapatınca: vinç kancayı yukarı çeker, araba sağa, kuleye koşar, vinç sağdan çekilir; aynı sekmede 24 saat kapalı kalır
  const vinc = document.querySelector('.vinc');
  const gizle = () => document.documentElement.classList.add('vinc-yok');
  const grup = ig.parentElement;
  const kare = () => new Promise(requestAnimationFrame);
  // süre saymak yerine hareketin bitmesi beklenir: yavaş telefonda adımlar üst üste binmesin
  const bitsin = async () => { await kare(); await kare(); await Promise.allSettled(grup.getAnimations({ subtree: true }).map(a => a.finished)); };
  ig.querySelector('.ig-kapat').addEventListener('click', async () => {
    sessionStorage.setItem('vinc', Date.now());
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return gizle();
    try {
      // sallanma o anki açıdan yavaşça durur
      const ev = ig.querySelector('.ev');
      ev.style.rotate = getComputedStyle(ev).rotate;
      ig.classList.add('kalk');
      await kare(); await kare();
      ev.style.rotate = '0deg';
      await bitsin();
      ig.classList.add('kos'); vinc.classList.add('kos');
      await bitsin();
      grup.classList.add('git'); document.documentElement.classList.add('vinc-gidiyor');
      await bitsin();
    } finally { gizle(); }
  });
  // açık unutulan sekmeye 24 saat sonra dönülünce sayfa yenilenmeden geri gelir
  document.addEventListener('visibilitychange', () => {
    const kok = document.documentElement;
    if (document.hidden || !kok.classList.contains('vinc-yok') || Date.now() - sessionStorage.getItem('vinc') < 864e5) return;
    kok.classList.remove('vinc-yok', 'vinc-gidiyor');
    ig.classList.remove('kalk', 'kos'); vinc.classList.remove('kos'); grup.classList.remove('git');
    ig.querySelector('.ev').style.rotate = '';
    guncelle();
  });
})();
