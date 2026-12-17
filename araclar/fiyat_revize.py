"""oto.html "Kaç metrekare?" bölümü ada/parsel sorgusu etrafında yeniden kurulur:
üstte sorgu satırı, solda arsa (uydu + parsel + çatı), sağda arsa fişi + m² cetveli (sığmayan kısım taralı)."""
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent


def oku(f):
    return (KOK / f).read_text(encoding="utf-8")


def yaz(f, s):
    (KOK / f).write_text(s, encoding="utf-8")


def degis(s, eski, yeni):
    assert s.count(eski) == 1, eski[:70]
    return s.replace(eski, yeni)


def alan(id_, etiket, girdi, sinif=""):
    return f'<div class="alan{(" " + sinif) if sinif else ""}"><label for="{id_}">{etiket}</label>{girdi}</div>'


# --- HTML ---
h = oku("oto.html")
bas = h.index('<section id="fiyat"')
son = h.index("</section>", bas) + len("</section>")
eski = h[bas:son]
figur = eski[eski.index('<figure class="plan">'):eski.index("</figure>") + len("</figure>")]
birim = eski[eski.index('<p class="birim"'):eski.index("</p>", eski.index('<p class="birim"')) + 4]
cetvel = eski[eski.index('<div class="cetvel">'):eski.index("</output>") + len("</output>")]
cetvel = cetvel.replace('<div class="cetvel">', '<div class="cetvel" id="cetvel">')
haric = eski[eski.index("<h3>Fiyata dahil değil</h3>"):eski.index("</ul>", eski.index("<h3>Fiyata dahil değil</h3>")) + 5]

sorgu = (
    '<form class="parsel-sorgu" id="arsa-form" novalidate>'
    + alan("a-il", "İl", '<select id="a-il" required><option value="">İl</option></select>', "alan-il")
    + alan("a-ilce", "İlçe", '<select id="a-ilce" required disabled></select>')
    + alan("a-mah", "Mahalle / köy", '<select id="a-mah" required disabled></select>', "alan-mah")
    + alan("a-ada", "Ada", '<input id="a-ada" inputmode="numeric" pattern="[0-9]+" autocomplete="off" required>', "alan-no")
    + alan("a-parsel", "Parsel", '<input id="a-parsel" inputmode="numeric" pattern="[0-9]+" autocomplete="off" required>', "alan-no")
    + '<button class="dugme dugme-ana" type="submit"><svg class="ik" aria-hidden="true"><use href="#i-map-2"/></svg>Arsayı göster</button>'
    "</form>"
)
fis = (
    '<dl class="arsa-fis" id="a-sonuc" hidden>'
    '<div class="fis-yer"><dt>Arsa</dt><dd id="a-yer"></dd></div>'
    '<div><dt>Tapu alanı</dt><dd id="a-tapu"></dd></div>'
    '<div><dt>Çekme sonrası</dt><dd id="a-kalan"></dd></div>'
    '<div><dt>Tek katta en çok</dt><dd id="a-tek"></dd></div>'
    '<div><dt>İki katta en çok</dt><dd id="a-iki"></dd></div>'
    "</dl>"
)
imar = (
    '<details class="imar"><summary>İmar değerleri</summary><div class="imar-alanlar">'
    + alan("a-cekme", "Çekme, m", '<input id="a-cekme" type="number" min="0" max="20" step="0.5" value="5">')
    + alan("a-taks", "TAKS", '<input id="a-taks" type="number" min="0" max="1" step="0.01" placeholder="—">')
    + alan("a-emsal", "Emsal", '<input id="a-emsal" type="number" min="0" max="5" step="0.01" placeholder="—">')
    + "</div></details>"
)
yeni = f"""<section id="fiyat" class="fiyat" aria-labelledby="fiyat-baslik">
  <div class="kap fiyat-ic">
    <div class="fiyat-ust">
      <h2 id="fiyat-baslik">Kaç metrekare?</h2>
      {sorgu}
      <p class="arsa-durum" id="a-durum" role="status" aria-live="polite"></p>
    </div>
    {figur}
    <div class="hesap">
      {fis}
      {birim}
      {cetvel}
      <a class="dugme dugme-ana" href="tel:+905455585588"><svg class="ik" aria-hidden="true"><use href="#i-phone"/></svg>Bu alan için ara</a>
      {imar}
      <p class="arsa-not" id="a-not" hidden></p>
      {haric}
    </div>
  </div>
</section>"""
yaz("oto.html", h[:bas] + yeni + h[son:])

# --- CSS ---
c = oku("site-oto.css")
a = c.index("/* arsa ölçümü: ada/parsel → ölçekli parsel çizimi */")
b = c.index(".arsa .plan { margin: .8rem 0 0; scroll-margin-top: 110px; }\n") + len(".arsa .plan { margin: .8rem 0 0; scroll-margin-top: 110px; }\n")
css = """/* kaç metrekare: üstte ada/parsel sorgusu, solda arsa, sağda arsa fişi + cetvel */
.fiyat-ic { grid-template-areas: "ust ust" "plan hesap"; align-items: start; row-gap: clamp(1.5rem, 3vw, 2.5rem); }
.fiyat-ust { grid-area: ust; display: grid; gap: 1.1rem; }
.fiyat-ic > .plan { grid-area: plan; position: sticky; top: calc(var(--ust, 72px) + 1rem); }
.fiyat-ic > .hesap { grid-area: hesap; }
.parsel-sorgu { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.35fr) minmax(0, .6fr) minmax(0, .6fr) auto; gap: .6rem; align-items: end; padding: .9rem; background: var(--beyaz); border: 1.5px solid var(--murekkep); }
.parsel-sorgu .dugme { min-height: 46px; white-space: nowrap; }
.arsa-durum { margin: 0; color: var(--gri); min-height: 1.5em; }
.arsa-durum[data-hata] { color: var(--hata); }
.arsa-fis { margin: 0; border-top: 1.5px solid var(--murekkep); font-variant-numeric: tabular-nums; }
.arsa-fis div { display: flex; justify-content: space-between; align-items: baseline; gap: 1rem; padding: .55rem 0; border-bottom: 1px solid var(--cizgi); }
.arsa-fis dt { color: var(--gri); font-size: .92rem; }
.arsa-fis dd { margin: 0; font-weight: 700; text-align: right; }
.arsa-fis .fis-yer dd { font-weight: 600; font-size: .92rem; }
.cetvel.sinirli::after { content: ""; position: absolute; top: 0; height: 44px; left: calc((var(--sinir) - 60) / 280 * 100%); right: 0; pointer-events: none;
  background: repeating-linear-gradient(135deg, rgba(196, 50, 40, .28) 0 2px, transparent 2px 7px); border-left: 2px solid var(--hata); }
.imar summary { cursor: pointer; color: var(--kopya); font-weight: 650; min-height: 44px; display: flex; align-items: center; }
.imar-alanlar { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .6rem; }
.arsa-not { font-size: .88rem; color: var(--gri); margin: 0; }
@media (max-width: 1080px) {
  .fiyat-ic { grid-template-areas: "ust" "plan" "hesap"; }
  .fiyat-ic > .plan { position: static; }
  .parsel-sorgu { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .parsel-sorgu .alan-il, .parsel-sorgu .alan-mah, .parsel-sorgu .dugme { grid-column: 1 / -1; }
}
#arsa-svg { background: var(--murekkep); }
#arsa-svg .parsel-golge { fill: none; stroke: rgba(0,0,0,.55); stroke-width: 5; stroke-linejoin: round; }
#arsa-svg .parsel { fill: rgba(255,255,255,.12); stroke: #fff; stroke-width: 2.5; stroke-linejoin: round; }
#arsa-svg .kaynak { fill: #fff; font-size: 9px; font-weight: 500; opacity: .85; }
#arsa-svg .yapilabilir { fill: rgba(255,255,255,.28); stroke: none; shape-rendering: crispEdges; }
#arsa-svg .ev { fill: none; stroke: #fff; stroke-width: 1; }
#arsa-svg .ev-cati { filter: drop-shadow(1px 2px 2px rgba(0,0,0,.55)); }
#arsa-svg text { font: 600 12px var(--yazi); fill: #fff; font-variant-numeric: tabular-nums; }
#arsa-svg .ev-yazi { font-size: 14px; font-weight: 760; paint-order: stroke; stroke: rgba(0,0,0,.6); stroke-width: 3px; }
#arsa-svg .olcek path { stroke: #fff; stroke-width: 1.5; fill: none; }
"""
yaz("site-oto.css", c[:a] + css + c[b:])

# --- JS ---
j = oku("app-oto.js")
j = degis(j, "  const arsa = $('#arsa');\n  if (arsa && typeof ArsaOlcum !== 'undefined') {",
          "  const arsaForm = $('#arsa-form');\n  if (arsaForm && typeof ArsaOlcum !== 'undefined') {")
j = degis(j, """    arsa.addEventListener('toggle', async () => {
      if (!arsa.open || yuklendi) return;
      yuklendi = true;
      try { doldur(il, await getir({ t: 'il' }), 'İl seçin'); il.value = '42'; il.dispatchEvent(new Event('change')); }
      catch (e) { durum(e.message, true); yuklendi = false; }
    });""", """    // il listesi bölüme yaklaşınca yüklenir, Denizli seçili gelir
    new IntersectionObserver(async (e, o) => {
      if (!e[0].isIntersecting || yuklendi) return;
      yuklendi = true; o.disconnect();
      try { doldur(il, await getir({ t: 'il' }), 'İl seçin'); il.value = '42'; il.dispatchEvent(new Event('change')); }
      catch (err) { durum(err.message, true); }
    }, { rootMargin: '600px' }).observe(arsaForm);""")
j = degis(j, "      $('#a-durum').textContent = yer ? `${A} m² ev tek katta bu arsaya sığıyor.` : `${A} m² ev tek katta sığmıyor; en çok ${tl(tekKat)} m².`;\n      $('#a-durum').toggleAttribute('data-hata', !yer);",
          "      durum(yer ? '' : `${A} m² tek katta sığmıyor; en çok ${tl(tekKat)} m².`, !yer);")
j = degis(j, "      $('#a-tapu').textContent = m2tr(tapu.alan) + (tapu.nitelik ? ' · ' + tapu.nitelik : '');",
          "      $('#a-yer').textContent = [tapu.ozet, tapu.mevkii].filter(Boolean).join(' · ');\n      $('#a-tapu').textContent = m2tr(tapu.alan) + (tapu.nitelik ? ' · ' + tapu.nitelik : '');")
j = degis(j, """      $('#a-not').textContent = /^\\s*(tarla|bağ|bahçe|zeytin|mera|fındık)/i.test(tapu.nitelik)
        ? `Niteliği ${tapu.nitelik.toLocaleLowerCase('tr')}: imarsız arazide ev izni ve büyüklük sınırı belediyeye göre değişir; TAKS ve emsali imar durumundan girin.`
        : 'İmar durumu (TAKS, emsal, çekme) belediyeden alınır; girilmezse yalnız arsanın biçimi hesaba katılır.';
      $('#a-sonuc').hidden = $('#a-not').hidden = false;
      $('#a-aktar').hidden = tekKat < 60;
      ciz();""", """      const tarim = /^\\s*(tarla|bağ|bahçe|zeytin|mera|fındık)/i.test(tapu.nitelik);
      $('#a-not').textContent = tarim ? `Tarım arazisinde (${tapu.nitelik.toLocaleLowerCase('tr')}) ev izni ve büyüklüğü belediyeye bağlıdır.` : '';
      $('#a-not').hidden = !tarim;
      $('#a-sonuc').hidden = false;
      // cetvelde arsaya sığmayan kısım taralı
      const cet = $('#cetvel'), sinir = Math.floor(tekKat / 5) * 5;
      cet.classList.toggle('sinirli', sinir < Number(m2.max));
      cet.style.setProperty('--sinir', Math.max(Number(m2.min), sinir));
      ciz();""")
j = degis(j, """        hesapla2();
        // telefonda çizim formun çok üstünde kalıyor: sonucun hemen üstüne taşınır
        if (matchMedia('(max-width: 760px)').matches) { $('#a-durum').after($('.plan')); $('.plan').scrollIntoView({ behavior: 'smooth', block: 'start' }); }""",
          """        durum('');
        hesapla2();
        // seçili alan arsaya sığmıyorsa cetvel sığan en büyük eve çekilir
        const sigan = Math.floor(tekKat / 5) * 5;
        if (sigan >= Number(m2.min) && Number(m2.value) > sigan) { m2.value = Math.min(sigan, Number(m2.max)); m2.dispatchEvent(new Event('input')); }""")
j = degis(j, """    $('#a-aktar').addEventListener('click', () => {
      m2.value = Math.min(Number(m2.max), Math.floor(tekKat / 5) * 5);
      m2.dispatchEvent(new Event('input'));
    });
""", "")
yaz("app-oto.js", j)
print("fiyat bölümü yeniden kuruldu")
