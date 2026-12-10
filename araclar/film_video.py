import sys
k = sys.argv[1]
p = k + '/index.html'; s = open(p).read()
a = '      <img class="kare" data-a="2" src="img/asama-2-temel.webp"'
b = '''      <video class="kare film-video" muted playsinline preload="auto" poster="img/asama-2-temel.webp" aria-hidden="true"><source src="img/film.mp4" type="video/mp4"></video>
''' + a
assert s.count(a) == 1
s = s.replace(a, b)
open(p, 'w').write(s)

p = k + '/site.css'; s = open(p).read()
a = '.film-kareler img[data-a="1"] {'
b = '''.film-video { object-fit: cover; object-position: 55% 60%; opacity: 0; transition: opacity .5s ease; }
.film-sahne.video-hazir:not([data-asama="1"]) .film-video { opacity: 1; }
.film-sahne.video-hazir .film-kareler img[data-a]:not([data-a="1"]) { visibility: hidden; }
''' + a
assert s.count(a) == 1
s = s.replace(a, b)
s = s.replace('.film-adimlar li { height: 62svh; }', '.film-adimlar li { height: 72svh; }')
open(p, 'w').write(s)

p = k + '/app.js'; s = open(p).read()
i = s.index('  if (\'IntersectionObserver\' in window) {\n    asamaGoster(1);')
j = s.index('  // Bütçe cetveli')
yeni = '''  // Kaydırma konumu filmi ileri-geri oynatır: ilk 1/6 tasarım (pafta), kalanı video (temel, iskelet, yalıtım, bitmiş).
  const film = $('.film');
  const video = $('.film-video');
  const sinir = [4, 12, 20];
  let calisiyor = false, son = -1;
  const ilerleme = () => {
    const r = film.getBoundingClientRect();
    const yol = film.offsetHeight - sahne.offsetHeight;
    return Math.min(1, Math.max(0, -r.top / yol));
  };
  const kare = () => {
    const p = ilerleme();
    if (p !== son) {
      son = p;
      const v = p < 1 / 6 ? 0 : (p - 1 / 6) / (5 / 6);
      if (p < 1 / 6) asamaGoster(1);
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
    if (video.readyState >= 2) sahne.classList.add('video-hazir');
    new IntersectionObserver(e => {
      calisiyor = e[0].isIntersecting;
      if (calisiyor) requestAnimationFrame(kare);
    }).observe(film);
  } else asamaGoster(5);

'''
s = s[:i] + yeni + s[j:]
open(p, 'w').write(s)
print('ok')
