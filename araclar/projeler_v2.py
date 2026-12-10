import sys, re, html as H
k = sys.argv[1]

p = k + '/index.html'; s = open(p).read()
i = s.index('<section id="projeler"'); j = s.index('</section>', i) + len('</section>')
eski = s[i:j]
ogeler = re.findall(r'<li data-kat="([a-z]+)"[^>]*><button type="button" class="kare" data-src="img/([a-z-]+)\.webp" aria-label="[^:]+: ([^"]+), büyüt"><img src="[^"]+" alt="([^"]+)"', eski)
assert len(ogeler) == 27, len(ogeler)
sira = {'avlu': 0, 'tas': 1, 'modern': 2}
ogeler.sort(key=lambda o: sira[o[0]])
ad = {'avlu': 'Tek katlı yaşam', 'tas': 'Doğal taş villa', 'modern': 'Modern villa'}
ilk = ogeler[0]
sekme = ''.join(f'<button type="button" role="tab" aria-selected="{"true" if kk == "avlu" else "false"}" data-kat="{kk}">{v}</button>' for kk, v in ad.items())
kucuk = ''.join(
    f'<li data-kat="{kat}"{" hidden" if kat != "avlu" else ""}><button type="button" data-src="img/{f}.webp" data-ad="{t}" data-alt="{a}"{" aria-current=\"true\"" if (kat, f) == (ilk[0], ilk[1]) else ""} aria-label="{t}"><img src="img/k/{f}.webp" alt="" width="240" height="392" loading="lazy" decoding="async"></button></li>'
    for kat, f, t, a in ogeler)
yeni = f'''<section id="projeler" class="projeler" aria-labelledby="projeler-baslik">
  <div class="kap">
    <h2 id="projeler-baslik">Tasarladığımız evler</h2>
  </div>
  <div class="kap proje-ic">
    <figure class="proje-ana">
      <button type="button" class="proje-buyut" aria-label="Görseli tam ekran aç"><img id="proje-ana" src="img/{ilk[1]}.webp" alt="{ilk[3]}" width="768" height="1256" loading="lazy"></button>
    </figure>
    <div class="proje-yan">
      <div class="proje-sekme" role="tablist" aria-label="Projeler">{sekme}</div>
      <ul class="proje-kucuk">{kucuk}</ul>
      <p class="kucuk">Konsept tasarım görselleri. Havuz, peyzaj ve mobilya fiyata dahil değildir.</p>
    </div>
  </div>
</section>'''
s = s[:i] + yeni + s[j:]
open(p, 'w').write(s)

# CSS
p = k + '/site.css'; s = open(p).read()
s = '\n'.join(l for l in s.split('\n') if not re.match(r'\s*\.(galeri|suzgec|projeler-bas)', l))
css = '''
/* projeler: proje başına ana görsel + küçük görseller */
.projeler { padding: clamp(4rem, 8vw, 6.5rem) 0; border-top: 1px solid var(--cizgi); }
.proje-ic { margin-top: 2rem; display: grid; grid-template-columns: minmax(0, 6fr) minmax(0, 5fr); gap: clamp(1.5rem, 4vw, 4rem); align-items: start; }
.proje-ana { margin: 0; background: var(--beyaz); border: 1.5px solid var(--murekkep); padding: clamp(.5rem, 1vw, .8rem); box-shadow: 0 1px 0 var(--golge-ince), 0 12px 22px -12px var(--golge-derin); }
.proje-buyut { display: block; width: 100%; padding: 0; border: 0; background: var(--kagit-2); cursor: zoom-in; }
.proje-buyut img { width: 100%; aspect-ratio: 4 / 5; object-fit: cover; }
.proje-yan { display: grid; gap: 1.25rem; }
.proje-sekme { display: flex; flex-wrap: wrap; gap: .25rem 1.5rem; border-bottom: 1px solid var(--cizgi); }
.proje-sekme button { min-height: 44px; padding: .5rem 0; background: none; border: 0; border-bottom: 3px solid transparent; margin-bottom: -1px; font-weight: 640; font-size: 1.05rem; color: var(--gri); cursor: pointer; }
.proje-sekme button[aria-selected="true"] { color: var(--murekkep); border-bottom-color: var(--kopya); }
.proje-kucuk { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: .5rem; }
.proje-kucuk button { display: block; width: 100%; padding: 0; border: 0; background: var(--kagit-2); cursor: pointer; outline-offset: 2px; }
.proje-kucuk img { width: 100%; aspect-ratio: 3 / 4; object-fit: cover; opacity: .75; transition: opacity .2s; }
.proje-kucuk button:hover img, .proje-kucuk button[aria-current="true"] img { opacity: 1; }
.proje-kucuk button[aria-current="true"] { outline: 3px solid var(--kopya); }
.proje-yan .kucuk { margin: 0; }
'''
a = '/* kesit */'
s = s.replace(a, css + '\n' + a, 1)
mob = '  .alan-cift { grid-template-columns: minmax(0, 1fr); }'
s = s.replace(mob, mob + '''
  .proje-ic { grid-template-columns: minmax(0, 1fr); margin-top: 1.25rem; }
  .proje-yan { order: -1; gap: .9rem; }
  .proje-sekme { flex-wrap: nowrap; overflow-x: auto; gap: 1.1rem; scrollbar-width: none; }
  .proje-sekme button { white-space: nowrap; font-size: .98rem; }
  .proje-kucuk { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; gap: .45rem; padding: 3px; scrollbar-width: none; }
  .proje-kucuk li { flex: 0 0 22%; scroll-snap-align: start; }
  .proje-yan .kucuk { order: 9; }''', 1)
tab = '  .fiyat-ic, .sss-ic, .iletisim-ic { grid-template-columns: minmax(0, 1fr); }'
s = s.replace(tab, tab + '\n  .proje-ic { grid-template-columns: minmax(0, 1fr); }\n  .proje-ana { max-width: 640px; }', 1)
open(p, 'w').write(s)

# JS
p = k + '/app.js'; s = open(p).read()
a = s.index('  // Galeri süzgeci'); b = s.index('  // WhatsApp mesajı')
js = '''  // Projeler: sekme projeyi, küçük görsel ana görseli seçer; ana görsel tam ekran açılır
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
  let sira = 0;
  const goster = i => {
    const l = kucukler();
    sira = (i + l.length) % l.length;
    $('#isik-img').src = l[sira].dataset.src;
    $('#isik-img').alt = l[sira].dataset.alt;
    $('#isik-yazi').textContent = `${l[sira].dataset.ad} (${sira + 1} / ${l.length})`;
  };
  if (typeof isik.showModal === 'function') {
    $('.proje-buyut').addEventListener('click', () => {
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

'''
s = s[:a] + js + s[b:]
open(p, 'w').write(s)
print('ok')
