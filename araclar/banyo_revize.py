"""Banyo bölümü 2. tur: malzemeler görselin üstünde, ilgili parçanın yanında etiket (göstererek anlat);
başlık satırında seviye + fiyat, görselin altında tam genişlik seviye cetveli. Telefonda numaralı nokta + altta liste."""
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent


def oku(f):
    return (KOK / f).read_text(encoding="utf-8")


def yaz(f, s):
    (KOK / f).write_text(s, encoding="utf-8")


h = oku("oto.html")
a = h.index('<section id="banyo"')
b = h.index("</section>", a) + len("</section>")
gorseller = h[h.index('<img src="img/banyo-ekonomik.webp"', a):h.index("</figure>", a)].strip()
yeni = f"""<section id="banyo" class="banyo" aria-labelledby="banyo-baslik">
  <div class="kap">
    <div class="banyo-ust">
      <h2 id="banyo-baslik">Banyo</h2>
      <output class="banyo-fiyat" for="banyo-seviye" aria-live="polite"><span id="banyo-ad" class="banyo-ad"></span><span class="sonuc-tl">≈ <b id="banyo-tl"></b> TL</span><span class="kdv">KDV hariç</span></output>
    </div>
    <figure class="banyo-gorsel">
      {gorseller}
      <ol class="banyo-etiket" id="banyo-etiket" aria-hidden="true"></ol>
    </figure>
    <div class="banyo-alt">
      <div class="cetvel seviye-cetvel">
        <input type="range" id="banyo-seviye" min="0" max="200" step="1" value="100" aria-label="Banyo kalite seviyesi">
      </div>
      <div class="seviye-adlar" role="group" aria-label="Seviye"><button type="button" data-k="0">Ekonomik</button><button type="button" data-k="1">Orta</button><button type="button" data-k="2">Üst</button></div>
    </div>
    <ol class="banyo-liste" id="banyo-liste"></ol>
  </div>
</section>"""
yaz("oto.html", h[:a] + yeni + h[b:])

c = oku("site-oto.css")
ca = c.index("/* banyo: aynı banyonun üç seviyesi")
cb = c.index("@media (prefers-reduced-motion: reduce) { .banyo-liste li { animation: none; } }\n", ca) + len("@media (prefers-reduced-motion: reduce) { .banyo-liste li { animation: none; } }\n")
css = """/* banyo: aynı banyonun üç seviyesi; malzeme etiketleri görselde ilgili parçanın yanında, cetvel kaydıkça görseller birbirine geçer */
.banyo { padding: clamp(4rem, 9vw, 7rem) 0; border-top: 1px solid var(--cizgi); }
.banyo-ust { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: .5rem 2rem; margin-bottom: clamp(1rem, 2.5vw, 1.75rem); }
.banyo-ust h2 { margin: 0; }
.banyo-fiyat { display: flex; flex-wrap: wrap; align-items: baseline; gap: .2rem .9rem; font-variant-numeric: tabular-nums; }
.banyo-ad { font-weight: 700; color: var(--kopya); font-size: 1.05rem; }
.banyo-gorsel { position: relative; margin: 0; aspect-ratio: 16 / 9; border-radius: var(--kose); overflow: hidden; background: var(--kagit-2); box-shadow: 0 0 0 1px var(--golge-ince), var(--derin-2); }
.banyo-gorsel img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.banyo-etiket { list-style: none; margin: 0; padding: 0; counter-reset: be; }
.banyo-etiket li { position: absolute; left: calc(var(--x) * 1%); top: calc(var(--y) * 1%); counter-increment: be; transition: left .45s cubic-bezier(.2, .8, .2, 1), top .45s cubic-bezier(.2, .8, .2, 1); }
.banyo-etiket li::before { content: counter(be); position: absolute; left: 0; top: 0; translate: -50% -50%; width: 26px; height: 26px; display: grid; place-items: center; border-radius: 50%; background: var(--kopya); color: #fff; font: 700 .78rem var(--yazi); box-shadow: 0 0 0 4px rgba(255, 255, 255, .55), var(--derin-1); }
.banyo-etiket span { position: absolute; top: 0; left: 22px; translate: 0 -50%; white-space: nowrap; padding: .4rem .8rem; border-radius: var(--yuvarlak); background: rgba(248, 249, 248, .94); color: var(--murekkep); font: 600 .88rem var(--yazi); box-shadow: var(--derin-1); animation: etiket-gel .35s ease-out both; }
.banyo-etiket li.sol span { left: auto; right: 22px; }
@keyframes etiket-gel { from { opacity: 0; transform: translateX(-6px); } }
.banyo-etiket li.sol span { animation-name: etiket-gel-sol; }
@keyframes etiket-gel-sol { from { opacity: 0; transform: translateX(6px); } }
.banyo-alt { margin-top: 1.25rem; }
.seviye-cetvel { padding-bottom: 0; }
.seviye-adlar { display: flex; justify-content: space-between; gap: .5rem; margin-top: -.3rem; }
.seviye-adlar button { min-height: 44px; padding: .45rem 1.1rem; border: 0; border-radius: var(--yuvarlak); background: transparent; color: var(--gri); font: 640 .95rem var(--yazi); cursor: pointer; transition: background-color .2s, color .2s, box-shadow .2s; }
.seviye-adlar button[aria-pressed="true"] { background: var(--kopya); color: var(--yazi-ters); box-shadow: var(--parlak-ust), var(--derin-1); }
.banyo-liste { display: none; list-style: none; margin: 1rem 0 0; padding: 0; counter-reset: bl; border-top: 1.5px solid var(--murekkep); }
.banyo-liste li { counter-increment: bl; display: flex; align-items: center; gap: .7rem; padding: .6rem 0; border-bottom: 1px solid var(--cizgi); font-weight: 560; }
.banyo-liste li::before { content: counter(bl); flex: none; width: 24px; height: 24px; display: grid; place-items: center; border-radius: 50%; background: var(--kopya); color: #fff; font: 700 .75rem var(--yazi); }
@media (max-width: 760px) {
  .banyo-etiket span { display: none; }
  .banyo-etiket li::before { width: 22px; height: 22px; font-size: .7rem; }
  .banyo-liste { display: block; }
}
@media (prefers-reduced-motion: reduce) { .banyo-etiket li { transition: none; } .banyo-etiket span { animation: none; } }
"""
yaz("site-oto.css", c[:ca] + css + c[cb:])

j = oku("app-oto.js")
ja = j.index("  // Banyo seviyeleri:")
jb = j.rindex("})();")
js = r"""  // Banyo seviyeleri: cetvel 0–200, her seviye 100 aralıkla; görseller konuma göre karışır, bırakınca en yakına oturur.
  // Etiketler görselde ilgili parçanın yanında (x, y yüzde; üç görselde parçalar biraz farklı yerde)
  const bSeviye = $('#banyo-seviye');
  if (bSeviye) {
    // shortcut: yer tutucu fiyat ve malzemeler; Mehmet Bey'in gerçek banyo fiyatları gelince değiştir
    const SEVIYE = [
      { ad: 'Ekonomik', tl: 95000, parca: [['Parlak seramik 30×60', 80, 30], ['Köşe duşakabin, akrilik tekne', 60, 50], ['Ayaklı klozet', 68, 86], ['Beyaz dolap, krom batarya', 30, 75]] },
      { ad: 'Orta', tl: 165000, parca: [['Mat porselen 60×120', 79, 25], ['Sıfır eşikli cam duş', 59, 56], ['Asma klozet, gömme rezervuar', 72, 85], ['Meşe asma dolap, siyah armatür', 30, 78]] },
      { ad: 'Üst', tl: 290000, parca: [['Doğal traverten', 79, 25], ['Yağmur duş, ışıklı taş niş', 60, 52], ['Pirinç kumanda ve armatür', 75, 58], ['Ceviz dolap, taş lavabo', 30, 78]] },
    ];
    const resimler = $$('.banyo-gorsel img'), dugmeler = $$('.seviye-adlar button');
    let etkin = -1;
    const goster = () => {
      const v = Number(bSeviye.value), k = Math.round(v / 100);
      resimler.forEach(r => { r.style.opacity = Math.max(0, 1 - Math.abs(v - 100 * Number(r.dataset.k)) / 100); });
      if (k === etkin) return;
      etkin = k;
      const s = SEVIYE[k];
      dugmeler.forEach(d => d.setAttribute('aria-pressed', String(Number(d.dataset.k) === k)));
      $('#banyo-ad').textContent = s.ad;
      $('#banyo-tl').textContent = tl(s.tl);
      const et = $('#banyo-etiket');
      if (!et.children.length) et.append(...s.parca.map(() => document.createElement('li')));
      s.parca.forEach(([ad, x, y], i) => {
        const li = et.children[i];
        li.style.setProperty('--x', x); li.style.setProperty('--y', y);
        li.classList.toggle('sol', x > 65);
        li.replaceChildren(Object.assign(document.createElement('span'), { textContent: ad }));
      });
      $('#banyo-liste').replaceChildren(...s.parca.map(([ad]) => Object.assign(document.createElement('li'), { textContent: ad })));
      bSeviye.setAttribute('aria-valuetext', `${s.ad}, yaklaşık ${tl(s.tl)} lira: ${s.parca.map(p => p[0]).join(', ')}`);
    };
    const otur = hedef => {
      const bas = Number(bSeviye.value), t0 = performance.now(), sure = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 280;
      const adim = t => { const k = sure ? Math.min(1, (t - t0) / sure) : 1; bSeviye.value = bas + (hedef - bas) * (1 - Math.pow(1 - k, 3)); goster(); if (k < 1) requestAnimationFrame(adim); };
      requestAnimationFrame(adim);
    };
    bSeviye.addEventListener('input', goster);
    bSeviye.addEventListener('change', () => otur(Math.round(Number(bSeviye.value) / 100) * 100));
    dugmeler.forEach(d => d.addEventListener('click', () => otur(Number(d.dataset.k) * 100)));
    // klavyede ok tuşu bir seviye atlar (adım 1 olduğu için yoksa yerinden oynamaz)
    bSeviye.addEventListener('keydown', e => {
      const yon = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (!yon) return;
      e.preventDefault();
      otur(Math.min(200, Math.max(0, (Math.round(Number(bSeviye.value) / 100) + yon) * 100)));
    });
    goster();
  }
"""
yaz("app-oto.js", j[:ja] + js + j[jb:])
print("banyo 2. tur")
