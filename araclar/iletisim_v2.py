import sys, re
k = sys.argv[1]
p = k + '/index.html'; s = open(p).read()
i = s.index('<section id="iletisim"'); j = s.index('</section>', i) + len('</section>')
cip = lambda ad, deger, metin, sec='': f'<label class="cip"><input type="radio" name="{ad}" value="{deger}"{sec}><span>{metin}</span></label>'
isler = [('Hafif çelik ev / villa', 'Çelik ev, villa'), ('Tiny house', 'Tiny house'), ('Köy evi restorasyonu', 'Restorasyon'), ('İç mekân tasarımı', 'İç mekân')]
yeni = f'''<section id="iletisim" class="iletisim" aria-labelledby="iletisim-baslik">
  <div class="kap iletisim-ic">
    <div class="iletisim-sol">
      <h2 id="iletisim-baslik">Arsanızı konuşalım</h2>
      <a class="tel-buyuk" href="tel:+905455585588">0545 558 55 88</a>
      <ul class="kunye">
        <li><svg class="ik" aria-hidden="true"><use href="#i-map-pin"/></svg>Denizli Merkez, Türkiye geneli</li>
        <li><svg class="ik" aria-hidden="true"><use href="#i-brand-instagram"/></svg><a href="https://www.instagram.com/komurcuoglu_mimarlik/" rel="noopener" target="_blank">@komurcuoglu_mimarlik</a></li>
      </ul>
    </div>
    <form class="mesaj" id="mesaj" novalidate>
      <fieldset class="secim">
        <legend>Ne yaptıracaksınız?</legend>
        {''.join(cip('is', d, m, ' checked' if n == 0 else '') for n, (d, m) in enumerate(isler))}
      </fieldset>
      <fieldset class="secim">
        <legend>Arsa</legend>
        {cip('arsa', 'Arsam var', 'Var', ' checked')}{cip('arsa', 'Arsa arıyorum', 'Arıyorum')}
      </fieldset>
      <div class="alan-cift">
        <div class="alan">
          <label for="f-yer">İl / ilçe</label>
          <input id="f-yer" name="yer" autocomplete="address-level2" required>
          <p class="hata" id="f-yer-hata" hidden>Evin yapılacağı yeri yazın.</p>
        </div>
        <div class="alan">
          <label for="f-m2">Yaklaşık m²</label>
          <input id="f-m2" name="m2" inputmode="numeric" pattern="[0-9]*">
        </div>
      </div>
      <div class="alan">
        <label for="f-not">Not</label>
        <textarea id="f-not" name="not" rows="2"></textarea>
      </div>
      <div class="onizleme" aria-hidden="true"><p id="onizleme"></p></div>
      <button class="dugme dugme-wp" type="submit"><svg class="ik" aria-hidden="true"><use href="#i-brand-whatsapp"/></svg>WhatsApp’ta gönder</button>
    </form>
  </div>
</section>'''
s = s[:i] + yeni + s[j:]
open(p, 'w').write(s)

p = k + '/site.css'; s = open(p).read()
s = '\n'.join(l for l in s.split('\n') if not re.match(r'(\.iletisim|\.tel-buyuk|\.kunye|\.mesaj|\.secim)', l))
css = '''.iletisim { padding: clamp(4rem, 9vw, 7rem) 0; border-top: 1px solid var(--cizgi); }
.iletisim-ic { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: clamp(2rem, 6vw, 6rem); align-items: start; }
.tel-buyuk { display: inline-block; margin-top: 1.5rem; font-size: clamp(2.2rem, 5.4vw, 4.6rem); font-weight: 760; font-stretch: 115%; font-variation-settings: "wdth" 115; letter-spacing: -0.02em; line-height: 1; text-decoration: none; font-variant-numeric: tabular-nums; white-space: nowrap; background: linear-gradient(var(--kopya), var(--kopya)) 0 100% / 100% 4px no-repeat; padding-bottom: .35rem; }
.tel-buyuk:hover { color: var(--kopya); }
.kunye { list-style: none; padding: 0; margin: 1.75rem 0 0; display: grid; gap: .4rem; color: var(--gri); }
.kunye li { display: flex; align-items: center; gap: .6rem; }
.kunye a { color: var(--murekkep); font-weight: 600; text-underline-offset: 3px; display: inline-flex; align-items: center; min-height: 44px; }
.mesaj { background: var(--beyaz); border: 1.5px solid var(--murekkep); padding: clamp(1.1rem, 2.5vw, 1.75rem); display: grid; gap: 1.1rem; box-shadow: 0 1px 0 var(--golge-ince), 0 12px 22px -12px var(--golge-derin); }
.secim { border: 0; padding: 0; margin: 0; display: flex; flex-wrap: wrap; gap: .45rem; }
.secim legend { width: 100%; margin-bottom: .45rem; padding: 0; font-weight: 560; font-size: .95rem; }
.cip input { position: absolute; opacity: 0; }
.cip span { display: inline-flex; align-items: center; min-height: 44px; padding: .5rem .9rem; border: 1.5px solid var(--cizgi-koyu); border-radius: 2px; cursor: pointer; font-weight: 560; background: var(--beyaz); }
.cip input:checked + span { background: var(--murekkep); border-color: var(--murekkep); color: var(--yazi-ters); }
.cip input:focus-visible + span { outline: 3px solid var(--kopya); outline-offset: 2px; }
.onizleme { position: relative; padding: .8rem .95rem; background: var(--kagit); border-left: 3px solid var(--wp); font-size: .9rem; white-space: pre-line; color: var(--murekkep); }
.onizleme p { margin: 0; }'''
a = '.alan { display: grid;'
assert s.count(a) == 1
s = s.replace(a, css + '\n' + a)
open(p, 'w').write(s)

p = k + '/app.js'; s = open(p).read()
a = s.index('  // WhatsApp mesajı'); b = s.rindex('})();')
js = '''  // WhatsApp mesajı: doldurdukça önizlenir
  const form = $('#mesaj');
  const mesaj = () => {
    const d = new FormData(form);
    return [
      'Merhaba Mehmet Bey, web sitenizden yazıyorum.',
      `İstediğim: ${d.get('is')}`,
      `Arsa: ${d.get('arsa')}`,
      d.get('yer').trim() ? `Yer: ${d.get('yer').trim()}` : '',
      d.get('m2') ? `Yaklaşık alan: ${d.get('m2')} m²` : '',
      d.get('not').trim() ? `Not: ${d.get('not').trim()}` : ''
    ].filter(Boolean).join('\\n');
  };
  const onizle = () => { $('#onizleme').textContent = mesaj(); };
  form.addEventListener('input', onizle);
  form.addEventListener('change', onizle);
  m2.addEventListener('input', onizle);
  onizle();
  form.addEventListener('submit', e => {
    e.preventDefault();
    const yer = $('#f-yer');
    const bos = !yer.value.trim();
    yer.setAttribute('aria-invalid', String(bos));
    $('#f-yer-hata').hidden = !bos;
    if (bos) { yer.setAttribute('aria-describedby', 'f-yer-hata'); yer.focus(); return; }
    window.open(`https://wa.me/${TEL}?text=${encodeURIComponent(mesaj())}`, '_blank', 'noopener');
  });
'''
s = s[:a] + js + s[b:]
open(p, 'w').write(s)
print('ok')
