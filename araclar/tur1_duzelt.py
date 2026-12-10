import sys, re
k = sys.argv[1]

p = k + '/index.html'; s = open(p).read()
R = [
    ('<input type="range" id="m2" min="35" max="340" step="5" value="120"', '<input type="range" id="m2" min="60" max="340" step="5" value="120"'),
    ('<span style="--v:50">50</span>', ''),
    ('<span class="sonuc-tl">≈ <b id="tl-deger">4.800.000</b> TL</span></output>',
     '<span class="sonuc-tl">≈ <b id="tl-deger">4.800.000</b> TL</span><span class="kdv">KDV hariç</span></output>'),
    ('Birim fiyat döneme göre değişebilir; net teklif görüşmeden sonra verilir.</p>',
     'Birim fiyat döneme göre değişebilir; net teklif görüşmeden sonra verilir. 60 m² altı için tiny house fiyatına bakın.</p>\n        <div class="hesap-eylem"><a class="dugme dugme-ana" href="tel:+905455585588"><svg class="ik" aria-hidden="true"><use href="#i-phone"/></svg>Bu alan için ara</a><a class="metin-bag" href="#iletisim">WhatsApp mesajına ekle</a></div>'),
    ('<p class="kucuk">Görseller konsept tasarım çalışmalarıdır, tamamlanmış yapı fotoğrafı değildir.</p>',
     '<p class="kucuk">Görseller konsept tasarım çalışmalarıdır, tamamlanmış yapı fotoğrafı değildir. Görsellerdeki havuz, peyzaj ve mobilya villa fiyatına dahil değildir.</p>'),
]
for a, b in R:
    assert s.count(a) == 1, a
    s = s.replace(a, b)
# galeri: ilk 8 görünür (masaüstünde 3 sütuna, telefonda 2 sütuna boşluksuz oturur)
lis = re.findall(r'<li data-kat="[a-z]+"(?: class="fazla")?>', s)
for n, li in enumerate(lis):
    yeni = re.sub(r' class="fazla"', '', li)
    if n >= 8:
        yeni = yeni.replace('>', ' class="fazla">')
    s = s.replace(li, yeni, 1) if li != yeni else s
open(p, 'w').write(s)

p = k + '/site.css'; s = open(p).read()
R = [
    ('repeating-linear-gradient(90deg, var(--cizgi-koyu) 0 1px, transparent 1px calc(100% / 61))', 'repeating-linear-gradient(90deg, var(--cizgi-koyu) 0 1px, transparent 1px calc(100% / 56))'),
    ('left: calc((var(--v) - 35) / 305 * 100%)', 'left: calc((var(--v) - 60) / 280 * 100%)'),
    ('.sonuc-m2 { font-size: 1.25rem;', '.kdv { align-self: center; padding: .3rem .6rem; border: 1.5px solid var(--kopya-acik); border-radius: 2px; font-weight: 650; font-size: .95rem; color: var(--kopya-soluk); }\n.hesap-eylem { display: flex; flex-wrap: wrap; align-items: center; gap: .75rem 1.5rem; }\n.sonuc-m2 { font-size: 1.25rem;'),
    ('  .galeri li:nth-child(6n + 1):not([hidden]) { grid-row: auto; grid-column: span 2; }\n  .galeri li:nth-child(6n + 1) .kare img { aspect-ratio: 4 / 3; }',
     '  .galeri li:nth-child(6n + 1):not([hidden]) { grid-row: auto; }\n  .galeri li:nth-child(6n + 1) .kare img { aspect-ratio: 4 / 3.4; }\n  .ses blockquote p { text-indent: 0; }'),
    ('.kunye a { text-underline-offset: 3px; }', '.kunye a { text-underline-offset: 3px; display: inline-flex; align-items: center; min-height: 44px; }'),
]
for a, b in R:
    assert s.count(a) == 1, a
    s = s.replace(a, b)
open(p, 'w').write(s)

p = k + '/app.js'; s = open(p).read()
R = [
    ("    b.addEventListener('mouseenter', () => sec(b.dataset.k));\n", ''),
    ("  m2.addEventListener('input', hesapla);", "  m2.addEventListener('input', () => { hesapla(); $('#f-m2').value = m2.value; });"),
    ("    $('#isik-yazi').textContent = $('p', l[sira]).textContent;",
     "    const p = $('p', l[sira]);\n    $('#isik-yazi').textContent = `${$('strong', p).textContent}, ${p.lastChild.textContent.trim()} (${sira + 1} / ${l.length})`;"),
]
for a, b in R:
    assert s.count(a) == 1, a
    s = s.replace(a, b)
open(p, 'w').write(s)
print('ok')
