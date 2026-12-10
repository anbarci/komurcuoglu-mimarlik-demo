import sys, re
k = sys.argv[1]

# ---------- HTML ----------
p = k + '/index.html'; s = open(p).read()
i = s.index('<section id="surec" class="film"')
j = s.index('</section>', i) + len('</section>')
film = '''<section id="surec" class="film" aria-labelledby="giris-baslik">
  <div class="film-sahne" data-asama="5">
    <div class="film-ic kap">
      <div class="film-yazi">
        <h1 id="giris-baslik">Denizli’de hafif çelik ev. Önce tasarım, sonra 60 günde anahtar.</h1>
        <p class="giris-alt">Arsanıza özel plan, açık m² fiyatı, kuru montajla yükselen çelik iskelet.</p>
        <div class="giris-eylem">
          <a class="dugme dugme-ana" href="tel:+905455585588"><svg class="ik" aria-hidden="true"><use href="#i-phone"/></svg>Hemen ara</a>
          <a class="metin-bag" href="#fiyat">Bütçenizi hesaplayın</a>
        </div>
        <ol class="film-liste" aria-label="Çizimden anahtara beş adım">
          <li data-a="1"><b>Tasarım</b><span>Arsanız, ihtiyacınız ve bütçeniz konuşulur; plan, cephe ve 3D görseller hazırlanır.</span></li>
          <li data-a="2"><b>Temel</b><span>Arsa düzlenir, ev projeye göre hazırlanan temelin üzerine oturur.</span></li>
          <li data-a="3"><b>Çelik iskelet</b><span>Galvaniz hafif çelik taşıyıcı sistem kuru montajla yükselir.</span></li>
          <li data-a="4"><b>Yalıtım ve kaplama</b><span>OSB levha ve taş yünü duvarı kapatır, taş kaplama başlar.</span></li>
          <li data-a="5"><b>Anahtar teslim</b><span>Doğal taş cephe, pencere ve çatı biter; ev size teslim edilir.</span></li>
        </ol>
      </div>
      <figure class="film-pafta">
        <div class="film-ekran">
          <img class="kare" data-a="1" src="img/asama-5-bitmis.webp" alt="" width="1600" height="900" fetchpriority="high">
          <div class="kare pafta" data-a="1" aria-hidden="true"></div>
          <video class="kare film-video" muted playsinline preload="none" poster="img/asama-2-temel.webp" aria-hidden="true" data-kucuk="img/film-480.mp4" data-buyuk="img/film-720.mp4"></video>
          <img class="kare" data-a="2" src="img/asama-2-temel.webp" alt="Zeytinlikler arasında düzlenmiş arsa ve dökülmüş beton temel" width="1600" height="900" loading="lazy">
          <img class="kare" data-a="3" src="img/asama-3-iskelet.webp" alt="Temel üzerinde kurulmuş galvaniz hafif çelik iskelet ve istiflenmiş profiller" width="1600" height="900" loading="lazy">
          <img class="kare" data-a="4" src="img/asama-4-yalitim.webp" alt="OSB levha, taş yünü ve başlamış taş kaplamayla iskeleli ev" width="1600" height="900" loading="lazy">
          <img class="kare" data-a="5" src="img/asama-5-bitmis.webp" alt="Doğal taş, beyaz sıva ve geniş camlı, tamamlanmış tek katlı hafif çelik ev" width="1600" height="900">
        </div>
        <div class="film-cetvel" aria-hidden="true"><i></i></div>
        <figcaption><span id="film-ad">Anahtar teslim</span><span class="film-not">Konsept animasyon, gerçek şantiye değil. Aşağı kaydırdıkça ev yükselir.</span></figcaption>
      </figure>
    </div>
  </div>
  <div class="film-yol" aria-hidden="true"></div>
</section>'''
s = s[:i] + film + s[j:]
open(p, 'w').write(s)

# ---------- CSS ----------
p = k + '/site.css'; s = open(p).read()
a = s.index('/* kaydırmalı giriş filmi */')
b = s.index('/* kesit */')
yeni = '''/* kaydırmalı giriş filmi: kâğıt zeminde pafta çerçeveli video */
.film { position: relative; border-bottom: 1px solid var(--cizgi); }
.film-sahne { position: sticky; top: var(--ust); height: calc(100svh - var(--ust)); min-height: 540px; display: flex; align-items: center; overflow: clip; --p: 0; }
.film-ic { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: clamp(2rem, 4.5vw, 5rem); align-items: center; }
.film-yazi { display: grid; gap: 1.1rem; }
.film-yazi h1 { font-size: clamp(2rem, 3.1vw, 3.3rem); font-weight: 760; font-stretch: 112%; font-variation-settings: "wdth" 112; max-width: 16ch; }
.giris-alt { margin: 0; font-size: clamp(1.02rem, 1.2vw, 1.18rem); max-width: 40ch; color: var(--gri); }
.giris-eylem { display: flex; flex-wrap: wrap; align-items: center; gap: .75rem 1.5rem; }
.metin-bag { color: inherit; font-weight: 620; text-underline-offset: 5px; text-decoration-thickness: 2px; min-height: 44px; display: inline-flex; align-items: center; }
.film-liste { list-style: none; margin: .6rem 0 0; padding: 0; counter-reset: f; border-top: 1px solid var(--cizgi); }
.film-liste li { counter-increment: f; display: grid; grid-template-columns: 1.9rem minmax(0, 1fr); column-gap: .8rem; padding: .55rem 0; border-bottom: 1px solid var(--cizgi); color: var(--gri); transition: color .25s; }
.film-liste li::before { content: counter(f); grid-row: span 2; width: 1.75rem; height: 1.75rem; display: grid; place-items: center; border: 1.5px solid currentColor; border-radius: 50%; font-size: .82rem; font-weight: 700; transition: background-color .25s, color .25s, border-color .25s; }
.film-liste b { font-weight: 640; align-self: center; }
.film-liste span { display: none; font-size: .95rem; line-height: 1.45; margin-top: .2rem; }
.film-liste li.gecti { color: var(--murekkep); }
.film-liste li.aktif { color: var(--murekkep); }
.film-liste li.aktif::before { background: var(--kopya); border-color: var(--kopya); color: var(--yazi-ters); }
.film-liste li.aktif span { display: block; color: var(--gri); }
.film-pafta { margin: 0; position: relative; background: var(--beyaz); border: 1.5px solid var(--murekkep); padding: clamp(.5rem, 1vw, .85rem); box-shadow: 0 2px 0 rgba(28, 33, 36, .06), 0 28px 50px -24px rgba(28, 33, 36, .45); }
.film-pafta::before, .film-pafta::after { content: ""; position: absolute; inset: 0; z-index: -1; background: var(--beyaz); border: 1px solid var(--cizgi-koyu); transition: transform .2s linear; }
.film-pafta::before { transform: translate(calc(10px + var(--p) * 8px), calc(10px - var(--p) * 6px)) rotate(.8deg); }
.film-pafta::after { transform: translate(calc(20px + var(--p) * 16px), calc(20px - var(--p) * 12px)) rotate(1.6deg); background: var(--kagit-2); }
.film-ekran { position: relative; aspect-ratio: 16 / 9; overflow: hidden; background: var(--kagit-2); }
.film-ekran .kare { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity .6s ease; }
.film-ekran img[data-a="1"] { filter: grayscale(1) contrast(1.3) brightness(1.05); }
.pafta { mix-blend-mode: multiply; background:
  repeating-linear-gradient(0deg, transparent 0 31px, rgba(255, 255, 255, .25) 31px 32px),
  repeating-linear-gradient(90deg, transparent 0 31px, rgba(255, 255, 255, .25) 31px 32px), var(--kopya); }
.film-sahne[data-asama="1"] .kare[data-a="1"], .film-sahne[data-asama="2"] .kare[data-a="2"], .film-sahne[data-asama="3"] .kare[data-a="3"],
.film-sahne[data-asama="4"] .kare[data-a="4"], .film-sahne[data-asama="5"] .kare[data-a="5"] { opacity: 1; }
.film-sahne.video-hazir:not([data-asama="1"]) .film-video { opacity: 1; }
.film-sahne.video-hazir .film-ekran img[data-a]:not([data-a="1"]) { visibility: hidden; }
.film-cetvel { position: relative; height: 18px; margin-top: .6rem; background: repeating-linear-gradient(90deg, var(--cizgi-koyu) 0 1px, transparent 1px 2.5%) 0 100% / 100% 7px no-repeat, linear-gradient(var(--cizgi-koyu), var(--cizgi-koyu)) 0 100% / 100% 1px no-repeat; }
.film-cetvel i { position: absolute; left: 0; bottom: 0; height: 3px; width: 100%; background: var(--kopya); transform-origin: 0 50%; transform: scaleX(var(--p)); }
.film-pafta figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: .25rem 1rem; margin-top: .55rem; font-size: .9rem; }
#film-ad { font-weight: 680; }
.film-not { color: var(--gri); }
.film-yol { height: 280svh; margin-top: calc(-100svh + var(--ust)); }
.kunye-serit { padding: clamp(1.5rem, 3vw, 2.5rem) 0; border-bottom: 1px solid var(--cizgi); }
.kunye-not { margin-top: 1rem; display: flex; flex-wrap: wrap; align-items: center; gap: .6rem 1rem; font-weight: 520; }
.kunye-not .dugme { min-height: 44px; padding: .5rem 1rem; }

'''
s = s[:a] + yeni + s[b:]
# eski telefon/tablet film kuralları
s = '\n'.join(l for l in s.split('\n') if not re.match(r'\s+\.(film|antet \{ grid-template-columns: 1fr 1fr)', l))
mob = '  .alan-cift { grid-template-columns: minmax(0, 1fr); }'
assert s.count(mob) == 1
s = s.replace(mob, mob + '''
  .film-sahne { align-items: start; padding-top: .9rem; min-height: 0; }
  .film-ic { gap: 1rem; }
  .film-pafta { order: -1; padding: .4rem; }
  .film-pafta::before { transform: translate(6px, 6px) rotate(.6deg); }
  .film-pafta::after { display: none; }
  .film-pafta figcaption { font-size: .84rem; }
  .film-yazi { gap: .75rem; }
  .film-yazi h1 { font-size: clamp(1.6rem, 6.8vw, 2.1rem); max-width: none; }
  .film-yazi .dugme-ana { display: none; }
  .giris-alt { font-size: .98rem; }
  .film-liste { order: -1; margin: 0; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); border: 0; gap: 4px; }
  .film-liste li { display: block; padding: 0; border: 0; height: 4px; background: var(--cizgi); overflow: hidden; }
  .film-liste li::before, .film-liste li > * { display: none !important; }
  .film-liste li.gecti, .film-liste li.aktif { background: var(--kopya); }
  .antet { grid-template-columns: 1fr 1fr; }
  .antet div { border-bottom: 1px solid var(--murekkep); }
  .antet div:nth-child(2n) { border-right: 0; }
  .antet div:nth-last-child(-n + 2) { border-bottom: 0; }
  .ust-ara { display: none; }''')
tab = '  .kesit-ic, .fiyat-ic, .sss-ic, .iletisim-ic { grid-template-columns: 1fr; }'
assert s.count(tab) == 1
s = s.replace(tab, tab + '''
  .film-ic { grid-template-columns: minmax(0, 1fr); max-width: 720px; }
  .film-sahne { align-items: start; padding-top: 1.25rem; }
  .film-pafta { order: -1; }''')
s = s.replace('.antet { margin: 0 auto; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); border: 1.5px solid var(--murekkep); background: var(--beyaz); max-width: 34rem; }',
              '.antet { margin: 0 auto; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); border: 1.5px solid var(--murekkep); background: var(--beyaz); }')
s = s.replace('.antet dt { font-size: .78rem;', '.antet dt { font-size: .84rem;')
open(p, 'w').write(s)

# ---------- JS ----------
p = k + '/app.js'; s = open(p).read()
a = s.index('  // Kaydırmalı giriş filmi')
b = s.index('  // Bütçe cetveli')
yeni = '''  // Kaydırmalı giriş filmi: ilk 1/9 tasarım (pafta), kalanı video ileri-geri sarılır.
  const film = $('.film');
  const sahne = $('.film-sahne');
  const liste = $$('.film-liste li');
  const video = $('.film-video');
  const sinir = [3.5, 10.5, 17];
  const asamaGoster = n => {
    if (sahne.dataset.asama === String(n)) return;
    sahne.dataset.asama = n;
    $('#film-ad').textContent = `${n} / 5 · ${$('b', liste[n - 1]).textContent}`;
    liste.forEach((li, i) => { li.classList.toggle('aktif', i === n - 1); li.classList.toggle('gecti', i < n - 1); });
  };
  let calisiyor = false, son = -1;
  const kare = () => {
    const r = film.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / (film.offsetHeight - sahne.offsetHeight)));
    if (p !== son) {
      son = p;
      sahne.style.setProperty('--p', p.toFixed(3));
      const v = p < 1 / 9 ? -1 : (p - 1 / 9) / (8 / 9);
      if (v < 0) asamaGoster(1);
      else if (video.duration) {
        const t = v * (video.duration - 0.05);
        if (Math.abs(video.currentTime - t) > 0.03) video.currentTime = t;
        asamaGoster(2 + sinir.filter(x => t >= x).length);
      } else asamaGoster(Math.min(5, 2 + Math.floor(v * 4)));
    }
    if (calisiyor) requestAnimationFrame(kare);
  };
  if ('IntersectionObserver' in window) {
    asamaGoster(1);
    video.addEventListener('loadeddata', () => { sahne.classList.add('video-hazir'); son = -1; });
    // aralık isteği desteklemeyen sunucuda da ileri-geri sarılsın diye film bellekten oynatılır
    const yukle = () => fetch(innerWidth < 900 ? video.dataset.kucuk : video.dataset.buyuk)
      .then(r => r.ok ? r.blob() : Promise.reject()).then(b => { video.src = URL.createObjectURL(b); }).catch(() => {});
    document.readyState === 'complete' ? yukle() : addEventListener('load', yukle);
    new IntersectionObserver(e => { calisiyor = e[0].isIntersecting; if (calisiyor) requestAnimationFrame(kare); }).observe(film);
  } else asamaGoster(5);

'''
s = s[:a] + yeni + s[b:]
open(p, 'w').write(s)
print('ok')
