"""oto.html: "Kaç metrekare?" alanına ada/parsel ile arsa ölçümü (parsel.php + arsa-olcum.js)."""
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent


def degis(dosya, eski, yeni):
    yol = KOK / dosya
    s = yol.read_text(encoding="utf-8")
    assert s.count(eski) == 1, (dosya, eski[:60])
    yol.write_text(s.replace(eski, yeni), encoding="utf-8")


def alan(id_, etiket, girdi):
    return f'<div class="alan"><label for="{id_}">{etiket}</label>{girdi}</div>'


form = (
    '\n      <details class="arsa" id="arsa">'
    '\n        <summary>Arsanız varsa: ada / parsel ile ölçün</summary>'
    '\n        <form class="arsa-form" id="arsa-form" novalidate>'
    + alan("a-il", "İl", '<select id="a-il" required><option value="">Yükleniyor…</option></select>')
    + alan("a-ilce", "İlçe", '<select id="a-ilce" required disabled></select>')
    + alan("a-mah", "Mahalle / köy", '<select id="a-mah" required disabled></select>')
    + alan("a-ada", "Ada", '<input id="a-ada" inputmode="numeric" pattern="[0-9]+" required>')
    + alan("a-parsel", "Parsel", '<input id="a-parsel" inputmode="numeric" pattern="[0-9]+" required>')
    + alan("a-cekme", "Sınırdan çekme, m", '<input id="a-cekme" type="number" min="0" max="20" step="0.5" value="5">')
    + alan("a-taks", "TAKS", '<input id="a-taks" type="number" min="0" max="1" step="0.01" placeholder="imar durumundan">')
    + alan("a-emsal", "Emsal (KAKS)", '<input id="a-emsal" type="number" min="0" max="5" step="0.01" placeholder="imar durumundan">')
    + '<button class="dugme dugme-cizgi" type="submit">Arsayı ölç</button>'
    '</form>'
    '\n        <p class="arsa-durum" id="a-durum" role="status" aria-live="polite"></p>'
    '\n        <dl class="arsa-sonuc" id="a-sonuc" hidden>'
    '<div><dt>Tapu alanı</dt><dd id="a-tapu"></dd></div>'
    '<div><dt>Çekme sonrası kalan</dt><dd id="a-kalan"></dd></div>'
    '<div><dt>Tek katta en büyük ev</dt><dd id="a-tek"></dd></div>'
    '<div><dt>İki katta toplam</dt><dd id="a-iki"></dd></div>'
    '</dl>'
    '\n        <p class="arsa-not" id="a-not" hidden>İmar durumu (TAKS, emsal, çekme) belediyeden alınır; girilmezse yalnız arsanın biçimi hesaba katılır.</p>'
    '\n        <button type="button" class="dugme dugme-ana" id="a-aktar" hidden>Bu alanı hesaba aktar</button>'
    '\n      </details>'
)
degis("oto.html", '<span class="kdv">KDV hariç</span></output>', '<span class="kdv">KDV hariç</span></output>' + form)

degis("oto.html", '<figure class="plan">\n      <svg viewBox="0 0 420 300" role="img"',
      '<figure class="plan">\n      <svg id="arsa-svg" viewBox="0 0 420 300" role="img" aria-label="Arsanın ölçekli çizimi ve içine yerleşen ev" hidden></svg>\n      <svg id="plan-svg" viewBox="0 0 420 300" role="img"')

degis("oto.html", '<script src="app-oto.js" defer></script>',
      '<script src="arsa-olcum.js" defer></script>\n<script src="app-oto.js" defer></script>')

css = """
/* arsa ölçümü: ada/parsel → ölçekli parsel çizimi */
.arsa { border-top: 1px solid var(--cizgi); padding-top: .9rem; }
.arsa summary { cursor: pointer; font-weight: 650; color: var(--kopya); min-height: 44px; display: flex; align-items: center; }
.arsa-form { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .7rem; margin-top: .6rem; }
.arsa-form .alan:first-child { grid-column: 1 / -1; }
.arsa-form button { grid-column: 1 / -1; justify-self: start; }
.arsa-durum { margin: .6rem 0 0; color: var(--gri); }
.arsa-durum[data-hata] { color: var(--hata); }
.arsa-sonuc { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .6rem 1rem; margin: .8rem 0; font-variant-numeric: tabular-nums; }
.arsa-sonuc dt { font-size: .85rem; color: var(--gri); }
.arsa-sonuc dd { margin: 0; font-weight: 700; font-size: 1.15rem; }
.arsa-not { font-size: .88rem; color: var(--gri); margin: 0 0 .8rem; }
#arsa-svg .parsel { fill: var(--beyaz); stroke: var(--murekkep); stroke-width: 2.5; stroke-linejoin: round; }
#arsa-svg .yapilabilir { fill: var(--kopya-hale); stroke: none; }
#arsa-svg .ev { fill: var(--kopya); }
#arsa-svg .ev.sigmaz { fill: var(--hata); }
#arsa-svg text { font: 600 12px var(--yazi); fill: var(--kopya); font-variant-numeric: tabular-nums; }
#arsa-svg .ev-yazi { fill: var(--beyaz); font-size: 14px; font-weight: 760; }
#arsa-svg .olcek path { stroke: var(--murekkep); stroke-width: 1.5; fill: none; }
#arsa-svg .olcek text { fill: var(--murekkep); }
"""
(KOK / "site-oto.css").write_text((KOK / "site-oto.css").read_text(encoding="utf-8") + css, encoding="utf-8")

js = r"""
  // Arsa ölçümü: ada/parsel ile Tapu Kadastro'dan geometri (parsel.php), çekme sonrası sığan en büyük ev
  const arsa = $('#arsa');
  if (arsa && window.ArsaOlcum) {
    const O = window.ArsaOlcum, svgNS = 'http://www.w3.org/2000/svg';
    const durum = (metin, hata) => { const d = $('#a-durum'); d.textContent = metin; d.toggleAttribute('data-hata', !!hata); };
    const getir = async q => { const r = await fetch('parsel.php?' + new URLSearchParams(q)); const j = await r.json().catch(() => ({ hata: 'Parsel sorgusu bu sunucuda çalışmıyor' })); if (!r.ok || j.hata) throw new Error(j.hata || 'Parsel sorgusu bu sunucuda çalışmıyor'); return j; };
    const doldur = (sec, liste, bos) => {
      sec.replaceChildren(new Option(bos, ''), ...liste.sort((a, b) => a.ad.localeCompare(b.ad, 'tr')).map(x => new Option(x.ad, x.id)));
      sec.disabled = false;
    };
    const il = $('#a-il'), ilce = $('#a-ilce'), mah = $('#a-mah');
    let yuklendi = false, n = null, z = null, cekmeZ = null, tapu = null;
    arsa.addEventListener('toggle', async () => {
      if (!arsa.open || yuklendi) return;
      yuklendi = true;
      try { doldur(il, await getir({ t: 'il' }), 'İl seçin'); il.value = '42'; il.dispatchEvent(new Event('change')); }
      catch (e) { durum(e.message, true); yuklendi = false; }
    });
    il.addEventListener('change', async () => {
      ilce.disabled = mah.disabled = true; mah.replaceChildren();
      if (!il.value) return;
      try { doldur(ilce, await getir({ t: 'ilce', id: il.value }), 'İlçe seçin'); } catch (e) { durum(e.message, true); }
    });
    ilce.addEventListener('change', async () => {
      mah.disabled = true;
      if (!ilce.value) return;
      try { doldur(mah, await getir({ t: 'mahalle', id: ilce.value }), 'Mahalle seçin'); } catch (e) { durum(e.message, true); }
    });

    const m2tr = v => tl(v) + ' m²';
    const sayi = id => { const v = parseFloat(String($(id).value).replace(',', '.')); return v > 0 ? v : null; };
    let tekKat = 0;
    const ciz = () => {
      const svg = $('#arsa-svg');
      const G = Math.max(...n.map(p => p[0])), Y = Math.max(...n.map(p => p[1]));
      const s = Math.min(380 / G, 240 / Y), ox = (420 - G * s) / 2, oy = (290 - Y * s) / 2;
      const P = (x, y) => `${(ox + x * s).toFixed(1)} ${(oy + y * s).toFixed(1)}`;
      const el = (ad, ozn) => { const e = document.createElementNS(svgNS, ad); for (const k in ozn) e.setAttribute(k, ozn[k]); return e; };
      let kalan = '';
      for (let j = 0; j < z.sy; j++) for (let i = 0; i < z.sx; i++) {
        if (!z.ok[j * z.sx + i]) continue;
        let k = i; while (k + 1 < z.sx && z.ok[j * z.sx + k + 1]) k++;
        kalan += `M${P(i * z.h, j * z.h)}h${((k - i + 1) * z.h * s).toFixed(1)}v${(z.h * s).toFixed(1)}h-${((k - i + 1) * z.h * s).toFixed(1)}z`;
        i = k;
      }
      const parca = [el('path', { class: 'parsel', d: 'M' + n.map(p => P(...p)).join('L') + 'Z' }), el('path', { class: 'yapilabilir', d: kalan })];
      const A = Number(m2.value), yer = O.sigdir(z, A);
      if (yer) {
        parca.push(el('rect', { class: 'ev', x: ox + yer.x * s, y: oy + yer.y * s, width: yer.g * s, height: yer.d * s }));
        const t = el('text', { class: 'ev-yazi', x: ox + (yer.x + yer.g / 2) * s, y: oy + (yer.y + yer.d / 2) * s, 'text-anchor': 'middle', dy: '.35em' }); t.textContent = A + ' m²'; parca.push(t);
      }
      const bes = Math.pow(10, Math.floor(Math.log10(G / 3))), cubuk = bes * s;
      const olcek = el('g', { class: 'olcek' });
      olcek.append(el('path', { d: `M16 288h${cubuk.toFixed(1)}M16 284v8M${(16 + cubuk).toFixed(1)} 284v8` }));
      const t0 = el('text', { x: 16, y: 279 }); t0.textContent = '0'; const t1 = el('text', { x: 16 + cubuk, y: 279, 'text-anchor': 'middle' }); t1.textContent = bes + ' m';
      olcek.append(t0, t1); parca.push(olcek);
      svg.replaceChildren(...parca);
      $('#a-durum').textContent = yer ? `${A} m² ev tek katta bu arsaya sığıyor.` : `${A} m² ev tek katta sığmıyor; en çok ${tl(tekKat)} m².`;
      $('#a-durum').toggleAttribute('data-hata', !yer);
    };
    const hesapla2 = () => {
      if (!n) return;
      const cekme = sayi('#a-cekme') ?? 0, taks = sayi('#a-taks'), emsal = sayi('#a-emsal');
      if (cekme !== cekmeZ) { z = O.izgara(n, cekme); cekmeZ = cekme; }
      const ust = taks ? taks * tapu.alan : Infinity;
      tekKat = O.enBuyuk(z, ust);
      const iki = Math.min(tekKat * 2, emsal ? emsal * tapu.alan : Infinity);
      $('#a-tapu').textContent = m2tr(tapu.alan) + (tapu.nitelik ? ' · ' + tapu.nitelik : '');
      $('#a-kalan').textContent = m2tr(z.kalan);
      $('#a-tek').textContent = m2tr(tekKat);
      $('#a-iki').textContent = m2tr(Math.floor(iki / 5) * 5);
      $('#a-sonuc').hidden = $('#a-not').hidden = false;
      $('#a-aktar').hidden = tekKat < 60;
      ciz();
    };
    $('#arsa-form').addEventListener('submit', async e => {
      e.preventDefault();
      const ada = $('#a-ada').value.trim(), parsel = $('#a-parsel').value.trim();
      if (!mah.value || !/^\d+$/.test(ada) || !/^\d+$/.test(parsel)) { durum('İl, ilçe, mahalle, ada ve parsel girin.', true); return; }
      durum('Tapu Kadastro’dan alınıyor…');
      try {
        tapu = await getir({ t: 'parsel', m: mah.value, a: ada, p: parsel });
        if (!tapu.geometri || tapu.geometri.type !== 'Polygon') throw new Error('Bu parselin çizimi alınamadı');
        n = O.duzle(tapu.geometri.coordinates[0]); cekmeZ = null;
        $('#plan-svg').hidden = true; $('#arsa-svg').hidden = false;
        hesapla2();
      } catch (err) { durum(err.message, true); }
    });
    ['#a-cekme', '#a-taks', '#a-emsal'].forEach(id => $(id).addEventListener('input', hesapla2));
    m2.addEventListener('input', () => { if (n) ciz(); });
    $('#a-aktar').addEventListener('click', () => {
      m2.value = Math.min(Number(m2.max), Math.floor(tekKat / 5) * 5);
      m2.dispatchEvent(new Event('input'));
    });
  }
"""
s = (KOK / "app-oto.js").read_text(encoding="utf-8")
assert s.rstrip().endswith("})();")
s = s.rstrip()[:-len("})();")] + js + "})();\n"
(KOK / "app-oto.js").write_text(s, encoding="utf-8")
print("arsa ölçümü eklendi")
