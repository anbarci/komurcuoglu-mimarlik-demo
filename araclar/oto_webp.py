"""oto.html: giriş ve duvar filmlerini video yerine bir kez oynayan animasyonlu WebP ile gösterir.

Neden: iPhone'da düşük güç modu ve bazı uygulama içi tarayıcılar videonun kendiliğinden
oynamasını engelliyor; animasyonlu resim her yerde oynar.
"""
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent


def degis(dosya, eski, yeni):
    yol = KOK / dosya
    s = yol.read_text(encoding="utf-8")
    assert s.count(eski) == 1, (dosya, eski[:60])
    yol.write_text(s.replace(eski, yeni), encoding="utf-8")


degis("oto.html",
      '<video class="kare film-video" muted playsinline preload="auto" poster="img/asama-2-temel.webp" aria-hidden="true" data-kucuk="img/film-480.mp4" data-buyuk="img/film-720.mp4"></video>',
      '<img class="kare film-video" alt="" aria-hidden="true" width="960" height="540" data-src="img/film.webp">')
degis("oto.html",
      '<video class="duvar-video" muted playsinline preload="auto" poster="img/duvar-poster.jpg" src="img/duvar.mp4" aria-label=',
      '<img class="duvar-video" src="img/duvar-poster.jpg" data-src="img/duvar.webp" width="960" height="540" loading="lazy" alt=')
degis("oto.html", '"Hafif çelik duvarın katman katman oluşumu: çelik iskelet, taş yünü, OSB levha, nem bariyeri, doğal taş kaplama"></video>',
      '"Hafif çelik duvarın katman katman oluşumu: çelik iskelet, taş yünü, OSB levha, nem bariyeri, doğal taş kaplama">')
degis("oto.html", '<link rel="preload" as="video" href="img/film-720.mp4" type="video/mp4">',
      '<link rel="preload" as="image" href="img/film.webp" type="image/webp">')

js = (KOK / "app-oto.js").read_text(encoding="utf-8")

d0 = js.index("  // Duvar filmi")
d1 = js.index("  // Giriş filmi")
js = js[:d0] + """  // Duvar filmi: ekrana girince bir kez oynayan animasyonlu resim yüklenir, son karede (taş kaplı duvar) kalır
  const duvar = $('.duvar-video');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) duvar.src = 'img/duvar-son.jpg';
  else new IntersectionObserver((e, o) => {
    if (!e[0].isIntersecting) return;
    o.disconnect();
    const r = new Image();
    r.onload = () => { duvar.src = r.src; };
    r.src = duvar.dataset.src;
  }, { threshold: .4 }).observe(duvar);

""" + js[d1:]

g0 = js.index("  // Giriş filmi")
g1 = js.index("\n  }\n", g0) + len("\n  }\n")
js = js[:g0] + """  // Giriş filmi: sayfa açılınca çizim görünür; ardından bir kez oynayan animasyonlu resim yüklenir, bitmiş evde kalır
  const sahne = $('.film-sahne');
  const film = $('.film-video');
  const CIZIM = 1.2;
  const bitir = () => { sahne.dataset.asama = 5; };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) bitir();
  else {
    sahne.dataset.asama = 1;
    const acilis = performance.now();
    const r = new Image();
    r.onload = () => setTimeout(() => {
      film.src = r.src;
      sahne.classList.add('video-hazir');
      bitir();
    }, Math.max(0, CIZIM * 1000 - (performance.now() - acilis)));
    r.onerror = bitir;
    r.src = film.dataset.src;
  }
""" + js[g1:]
(KOK / "app-oto.js").write_text(js, encoding="utf-8")
print("webp geçişi tamam")
