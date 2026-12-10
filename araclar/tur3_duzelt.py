import sys, re
k = sys.argv[1]

# ---------- HTML ----------
p = k + '/index.html'; s = open(p).read()
R = [
    ('          <img class="kare" data-a="1" src="img/asama-5-bitmis.webp" alt="" width="1600" height="900" fetchpriority="high">\n          <div class="kare pafta" data-a="1" aria-hidden="true"></div>\n',
     '          <img class="kare" data-a="1" src="img/asama-1-cizim.webp" alt="Aynı evin mimari proje çizimi: taş cephe, geniş camlar ve düz çatı" width="1600" height="900" fetchpriority="high">\n'),
    ('        <div class="film-cetvel" aria-hidden="true"><i></i></div>\n              </figure>',
     '''        <div class="film-cetvel" aria-hidden="true"><i></i></div>
        <dl class="antet">
          <div><dt>Çizen ve uygulayan</dt><dd>Mehmet Kömürcüoğlu</dd></div>
          <div><dt>Villa birim fiyatı</dt><dd>40.000 TL/m², KDV hariç</dd></div>
          <div><dt>İnşaat süresi</dt><dd>60 gün, anahtar teslim</dd></div>
          <div><dt>Şantiyede</dt><dd><a href="https://www.instagram.com/komurcuoglu_mimarlik/" rel="noopener" target="_blank">Göveçlik, 340 m²</a></dd></div>
        </dl>
      </figure>'''),
    ('<a class="metin-bag" href="#fiyat">Bütçenizi hesaplayın</a>',
     '<a class="fiyat-cip" href="#fiyat"><svg class="ik" aria-hidden="true"><use href="#i-ruler-measure"/></svg>40.000 TL/m²<small>KDV hariç</small></a>'),
    ('Arsanızı ve hayalinizdeki evi konuşalım', 'Arsanızı konuşalım'),
    ('<p>© 2026 Denizli</p>', '<p>© 2026 Kömürcüoğlu Mimarlık</p>'),
    ('<a class="dugme dugme-ana ust-ara"', '<a class="dugme dugme-cizgi ust-ara"'),
]
for a, b in R:
    assert s.count(a) == 1, a[:70]
    s = s.replace(a, b)
i = s.index('<section class="kunye-serit"'); j = s.index('</section>', i) + len('</section>')
s = s[:i].rstrip() + '\n' + s[j:]
s = s.replace('width="768" height="1256" loading="lazy"', 'width="768" height="1256" loading="lazy"')
open(p, 'w').write(s)

# ---------- CSS ----------
p = k + '/site.css'; s = open(p).read()
s = '\n'.join(l for l in s.split('\n') if not re.match(r'\s*\.(pafta \{|film-yazi h1|giris-alt|kunye-serit|kunye-not)', l)
              and 'repeating-linear-gradient(0deg, transparent 0 31px' not in l and 'repeating-linear-gradient(90deg, transparent 0 31px' not in l)
R = [
    ('.film-ekran img[data-a="1"] { filter: grayscale(1) contrast(1.3) brightness(1.05); }', ''),
    ('box-shadow: 0 2px 0 var(--golge-ince), 0 28px 50px -24px var(--golge-derin); }',
     'box-shadow: 0 1px 0 var(--golge-ince), 0 12px 22px -12px var(--golge-derin); }'),
    ('.film-pafta::before, .film-pafta::after { content: ""; position: absolute; inset: 0; z-index: -1; background: var(--beyaz); border: 1px solid var(--cizgi-koyu); transition: transform .2s linear; }',
     '.film-pafta::before, .film-pafta::after { content: ""; position: absolute; inset: 0; z-index: -1; border: 1px solid var(--cizgi-koyu); box-shadow: 0 10px 18px -12px var(--golge-derin); background: linear-gradient(var(--izgara-silik) 1px, transparent 1px) 0 0 / 24px 24px, linear-gradient(90deg, var(--izgara-silik) 1px, transparent 1px) 0 0 / 24px 24px, var(--beyaz); transition: transform .2s linear; }'),
    ('.film-pafta::before { transform: translate(calc(10px + var(--p) * 8px), calc(10px - var(--p) * 6px)) rotate(.8deg); }',
     '.film-pafta::before { transform: translate(calc(10px + var(--p) * 10px), calc(10px - var(--p) * 8px)) rotate(.3deg); }'),
    ('.film-pafta::after { transform: translate(calc(20px + var(--p) * 16px), calc(20px - var(--p) * 12px)) rotate(1.6deg); background: var(--kagit-2); }',
     '.film-pafta::after { transform: translate(calc(20px + var(--p) * 20px), calc(20px - var(--p) * 16px)) rotate(.6deg); }'),
    ('.ust { position: sticky; top: 0; z-index: 20; background: color-mix(in srgb, var(--kagit) 92%, transparent); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); border-bottom: 1px solid var(--cizgi); }',
     '.ust { position: sticky; top: 0; z-index: 20; background: var(--kagit); border-bottom: 1px solid var(--cizgi); }'),
    ('.galeri .kare img { width: 100%; height: 100%; aspect-ratio: 4 / 3.4; object-fit: cover; }',
     '.galeri .kare img { width: 100%; height: 100%; aspect-ratio: 4 / 5; object-fit: cover; }'),
    ('  .galeri li.buyuk .kare img { aspect-ratio: 4 / 3.4; }', '  .galeri li.buyuk .kare img { aspect-ratio: 4 / 5; }'),
    ('.marka { display: flex;', '.marka { min-height: 44px; display: flex;'),
    ('  --ust: 68px;', '  --izgara-silik: rgba(29, 71, 201, .07);\n  --ust: 68px;'),
]
for a, b in R:
    assert s.count(a) == 1, a[:70]
    s = s.replace(a, b)
s = re.sub(r'@supports not \(background: color-mix\(in srgb, red, blue\)\) \{ \.ust \{ background: var\(--kagit\); \} \}\n?', '', s)
ek = '''
/* giriş anteti ve fiyat çipi */
.film-pafta .antet { margin: .7rem 0 0; grid-template-columns: repeat(4, minmax(0, 1fr)); font-size: .92rem; }
.film-pafta .antet div { padding: .5rem .7rem; border-bottom: 0; }
.film-pafta .antet div:nth-child(2n) { border-right: 1px solid var(--murekkep); }
.film-pafta .antet div:last-child { border-right: 0; }
.film-pafta .antet a { color: var(--kopya); font-weight: 650; text-underline-offset: 3px; }
.fiyat-cip { display: inline-flex; align-items: center; gap: .5rem; min-height: 48px; padding: .55rem 1rem; border: 1.5px solid var(--murekkep); border-radius: 2px; background: var(--beyaz); color: inherit; font-weight: 700; text-decoration: none; font-variant-numeric: tabular-nums; }
.fiyat-cip small { font-weight: 500; color: var(--gri); }
.fiyat-cip:hover { border-color: var(--kopya); }
'''
a = '/* kesit */'
s = s.replace(a, ek + '\n' + a, 1)
tab = '  .film-pafta { order: -1; }'
assert s.count(tab) == 1
s = s.replace(tab, tab + '''
  .film-liste { order: 0; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); border: 0; position: relative; }
  .film-liste::before { content: ""; position: absolute; left: 10%; right: 10%; top: .9rem; height: 2px; background: var(--cizgi); }
  .film-liste li { display: grid; justify-items: center; grid-template-columns: none; padding: 0; border: 0; text-align: center; position: relative; }
  .film-liste li::before { grid-row: auto; background: var(--kagit); }
  .film-liste li.gecti::before { background: var(--murekkep); color: var(--yazi-ters); border-color: var(--murekkep); }
  .film-liste b { font-size: .8rem; line-height: 1.2; margin-top: .35rem; visibility: hidden; }
  .film-liste li.aktif b { visibility: visible; }
  .film-pafta .antet { grid-template-columns: 1fr 1fr; }
  .film-pafta .antet div:nth-child(2n) { border-right: 0; }
  .film-pafta .antet div:nth-child(-n + 2) { border-bottom: 1px solid var(--murekkep); }''')
mob = '  .film-pafta::after { display: none; }'
assert s.count(mob) == 1
s = s.replace(mob, '  .film-pafta::after { transform: translate(16px, 16px) rotate(.5deg); }')
s = s.replace('  .film-pafta::before { transform: translate(6px, 6px) rotate(.6deg); }', '  .film-pafta::before { transform: translate(8px, 8px) rotate(.25deg); }')
open(p, 'w').write(s)

# ---------- JS ----------
p = k + '/app.js'; s = open(p).read()
R = [
    ("liste.forEach((li, i) => { li.classList.toggle('aktif', i === n - 1); li.classList.toggle('gecti', i < n - 1); });",
     "liste.forEach((li, i) => { li.classList.toggle('aktif', i === n - 1); li.classList.toggle('gecti', i < n - 1); li.toggleAttribute('aria-current', i === n - 1); });"),
    ("fetch(innerWidth < 900 ? video.dataset.kucuk : video.dataset.buyuk)",
     "fetch(video.parentElement.clientWidth * (devicePixelRatio || 1) > 900 ? video.dataset.buyuk : video.dataset.kucuk)"),
]
for a, b in R:
    assert s.count(a) == 1, a[:70]
    s = s.replace(a, b)
open(p, 'w').write(s)
print('ok')
