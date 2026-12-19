"""Duvar katmanları: tıklanınca o katmanın görseli gösterilir (web + telefon).
Telefonda liste, kamera lensi zoom halkası gibi yatay döner kadrana dönüşür: ortadaki katman seçili olur."""
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent


def degis(dosya, eski, yeni):
    yol = KOK / dosya
    s = yol.read_text(encoding="utf-8")
    assert s.count(eski) == 1, (dosya, eski[:60])
    yol.write_text(s.replace(eski, yeni), encoding="utf-8")


# katman → görsel (iç yüzey ve çelik profil aynı aşamada görünür)
GORSEL = ["img/katman-1.webp", "img/katman-1.webp", "img/katman-2.webp", "img/katman-3.webp", "img/katman-4.webp", "img/katman-5.webp"]
h = (KOK / "oto.html").read_text(encoding="utf-8")
a = h.index('<ol class="katman-anahtar katman-yan"')
b = h.index("</ol>", a) + len("</ol>")
eski = h[a:b]
import re
lis = re.findall(r'<li data-ms="(\d+)">(<i [^>]*></i>)([^<]+)</li>', eski)
assert len(lis) == 6
yeni = ('<div class="katman-kadran"><ol class="katman-anahtar katman-yan" aria-label="İçten dışa katmanlar">'
        + "".join(f'<li data-ms="{ms}" data-img="{GORSEL[i]}"><button type="button" aria-pressed="false">{sw}{ad}</button></li>'
                  for i, (ms, sw, ad) in enumerate(lis))
        + "</ol></div>")
(KOK / "oto.html").write_text(h[:a] + yeni + h[b:], encoding="utf-8")

css = """
/* duvar katmanları: tıklanınca o katmanın görseli; telefonda lens halkası gibi yatay kadran */
.duvar-video { transition: opacity .25s ease; }
.duvar-video.degisiyor { opacity: .35; }
.katman-yan li { gap: 0; }
.katman-yan li button { display: flex; align-items: center; gap: .5rem; flex: 1; margin-left: .5rem; padding: .25rem .5rem; border: 0; border-radius: var(--yuvarlak); background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; transition: background-color .2s, color .2s; }
.katman-yan li button:hover { background: var(--kopya-hale); }
.katman-yan li.secili::before { background: var(--kopya); border-color: var(--kopya); color: #fff; }
.katman-yan li.secili button { color: var(--kopya); }
@media (max-width: 760px) {
  .katman-kadran { position: relative; margin-top: .5rem; }
  .katman-kadran::before { content: ""; position: absolute; left: 50%; top: 0; z-index: 1; width: 3px; height: 20px; translate: -50% 0; border-radius: 2px; background: var(--kopya); box-shadow: 0 0 0 3px var(--kopya-hale); }
  .katman-kadran::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(90deg, var(--kagit) 0, transparent 22%, transparent 78%, var(--kagit) 100%); }
  .katman-yan { flex-direction: row; overflow-x: auto; overscroll-behavior-x: contain; scroll-snap-type: x mandatory; scrollbar-width: none; border: 0; padding: 1.7rem calc(50% - 75px) .6rem;
    background: repeating-linear-gradient(90deg, var(--cizgi-koyu) 0 1px, transparent 1px 12px) 0 6px / 100% 9px repeat-x; background-attachment: local; }
  .katman-yan::-webkit-scrollbar { display: none; }
  .katman-yan li { flex: 0 0 150px; flex-direction: column; justify-content: center; gap: .35rem; padding: 0; border: 0; scroll-snap-align: center; font-size: .92rem; text-align: center; }
  .katman-yan li button { flex: none; margin: 0; justify-content: center; text-align: center; white-space: nowrap; transform-origin: 50% 50%; will-change: transform; }
  .katman-yan li::before { transition: background-color .2s, border-color .2s, color .2s; }
}
"""
yol = KOK / "site-oto.css"
yol.write_text(yol.read_text(encoding="utf-8") + css, encoding="utf-8")

js = r"""
  // Duvar katmanları: tıklanan katmanın görseli gösterilir; telefonda yatay kadranda ortaya gelen katman seçilir
  const katmanlar = $$('.katman-yan li');
  if (katmanlar.length) {
    const liste = $('.katman-yan');
    let secili = -1;
    const sec = i => {
      if (i === secili) return;
      secili = i;
      duvar.dataset.elle = '1';
      katmanlar.forEach((li, j) => { li.classList.toggle('secili', j === i); $('button', li).setAttribute('aria-pressed', String(j === i)); });
      const yeni = katmanlar[i].dataset.img;
      if (duvar.getAttribute('src') === yeni) return;
      duvar.classList.add('degisiyor');
      const r = new Image();
      r.onload = () => { duvar.src = yeni; duvar.classList.remove('degisiyor'); };
      r.src = yeni;
    };
    const kadran = () => matchMedia('(max-width: 760px)').matches;
    katmanlar.forEach((li, i) => $('button', li).addEventListener('click', () => {
      if (kadran()) li.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      sec(i);
    }));
    // lens halkası: ortadan uzaklaştıkça katman adı döner ve küçülür
    let kare = 0, durdu, kullanici = false;
    ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(o => liste.addEventListener(o, () => { kullanici = true; }, { passive: true }));
    const egil = () => {
      kare = 0;
      if (!kadran()) { katmanlar.forEach(li => { $('button', li).style.transform = ''; li.style.opacity = ''; }); return; }
      const merkez = liste.scrollLeft + liste.clientWidth / 2;
      let en = 0, enUzak = Infinity;
      katmanlar.forEach((li, i) => {
        const d = (li.offsetLeft + li.offsetWidth / 2 - merkez) / li.offsetWidth;
        if (Math.abs(d) < enUzak) { enUzak = Math.abs(d); en = i; }
        $('button', li).style.transform = `perspective(420px) rotateY(${(-d * 32).toFixed(1)}deg) scale(${(1 - Math.min(Math.abs(d), 2) * .12).toFixed(3)})`;
        if (li.classList.contains('geldi')) li.style.opacity = (1 - Math.min(Math.abs(d), 2) * .3).toFixed(2);
      });
      clearTimeout(durdu);
      if (kullanici) durdu = setTimeout(() => sec(en), 120);
    };
    liste.addEventListener('scroll', () => { if (!kare) kare = requestAnimationFrame(egil); }, { passive: true });
    addEventListener('resize', () => { if (!kare) kare = requestAnimationFrame(egil); });
    // katmanlar gelip bitince kadran son katmanda (taş) durur
    setTimeout(egil, 0);
    new MutationObserver(() => { if (kadran() && katmanlar.every(li => li.classList.contains('geldi'))) { liste.scrollLeft = liste.scrollWidth; egil(); } })
      .observe(katmanlar.at(-1), { attributes: true, attributeFilter: ['class'] });
  }
"""
j = (KOK / "app-oto.js").read_text(encoding="utf-8")
# animasyon yüklenince elle seçilmişse görsel değişmesin
e = "      duvar.src = r.src;\n"
assert j.count(e) == 1
j = j.replace(e, "      if (!duvar.dataset.elle) duvar.src = r.src;\n")
assert j.rstrip().endswith("})();")
j = j.rstrip()[:-len("})();")] + js + "})();\n"
(KOK / "app-oto.js").write_text(j, encoding="utf-8")
print("katman kadranı eklendi")
