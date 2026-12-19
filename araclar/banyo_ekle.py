"""oto.html: kalem hesabından sonra "Banyo" bölümü; ekonomik / orta / üst seviye kaydırıcısı, aynı banyonun üç görseli arasında geçiş."""
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent


def degis(dosya, eski, yeni):
    yol = KOK / dosya
    s = yol.read_text(encoding="utf-8")
    assert s.count(eski) == 1, (dosya, eski[:60])
    yol.write_text(s.replace(eski, yeni), encoding="utf-8")


html = """<section id="banyo" class="banyo" aria-labelledby="banyo-baslik">
  <div class="kap banyo-ic">
    <h2 id="banyo-baslik">Banyo</h2>
    <figure class="banyo-gorsel">
      <img src="img/banyo-ekonomik.webp" data-k="0" width="1600" height="900" loading="lazy" decoding="async" alt="Ekonomik banyo: beyaz parlak seramik, köşe duşakabin, ayaklı klozet, beyaz lavabo dolabı">
      <img src="img/banyo-orta.webp" data-k="1" width="1600" height="900" loading="lazy" decoding="async" alt="Orta seviye banyo: büyük ebat mat porselen, sıfır eşikli cam duş, asma klozet, meşe görünümlü dolap">
      <img src="img/banyo-ust.webp" data-k="2" width="1600" height="900" loading="lazy" decoding="async" alt="Üst seviye banyo: traverten kaplama, yağmur başlıklı duş ve taş niş, pirinç armatür, ceviz dolap ve taş lavabo">
    </figure>
    <div class="banyo-panel">
      <div class="cetvel seviye-cetvel">
        <input type="range" id="banyo-seviye" min="0" max="200" step="1" value="100" aria-label="Banyo kalite seviyesi">
      </div>
      <div class="seviye-adlar" role="group" aria-label="Seviye"><button type="button" data-k="0">Ekonomik</button><button type="button" data-k="1">Orta</button><button type="button" data-k="2">Üst</button></div>
      <output class="banyo-fiyat" for="banyo-seviye" aria-live="polite"><span class="sonuc-tl">≈ <b id="banyo-tl"></b> TL</span><span class="kdv">KDV hariç</span></output>
      <ul class="banyo-liste" id="banyo-liste"></ul>
    </div>
  </div>
</section>

<section id="projeler\""""
degis("oto.html", '<section id="projeler"', html)

css = """
/* banyo: aynı banyonun üç seviyesi; cetvel kaydıkça görseller birbirine geçer, bırakınca en yakın seviyeye oturur */
.banyo { padding: clamp(4rem, 9vw, 7rem) 0; border-top: 1px solid var(--cizgi); }
.banyo-ic { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: clamp(1.5rem, 4vw, 4rem); align-items: center; }
.banyo-ic h2 { grid-column: 1 / -1; }
.banyo-gorsel { position: relative; margin: 0; aspect-ratio: 16 / 9; border-radius: var(--kose); overflow: hidden; background: var(--kagit-2); box-shadow: 0 0 0 1px var(--golge-ince), var(--derin-2); }
.banyo-gorsel img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.banyo-panel { display: grid; gap: 1rem; }
.seviye-cetvel { padding-bottom: 0; }
.seviye-adlar { display: flex; justify-content: space-between; gap: .5rem; margin-top: -.4rem; }
.seviye-adlar button { min-height: 44px; padding: .45rem 1rem; border: 0; border-radius: var(--yuvarlak); background: transparent; color: var(--gri); font: 640 .95rem var(--yazi); cursor: pointer; transition: background-color .2s, color .2s, box-shadow .2s; }
.seviye-adlar button[aria-pressed="true"] { background: var(--kopya); color: var(--yazi-ters); box-shadow: var(--parlak-ust), var(--derin-1); }
.banyo-fiyat { display: flex; flex-wrap: wrap; align-items: baseline; gap: .3rem 1rem; font-variant-numeric: tabular-nums; }
.banyo-liste { list-style: none; margin: 0; padding: 0; border-top: 1.5px solid var(--murekkep); }
.banyo-liste li { padding: .6rem 0; border-bottom: 1px solid var(--cizgi); font-weight: 560; animation: banyo-gel .35s ease-out both; }
.banyo-liste li:nth-child(2) { animation-delay: .04s; } .banyo-liste li:nth-child(3) { animation-delay: .08s; } .banyo-liste li:nth-child(4) { animation-delay: .12s; }
@keyframes banyo-gel { from { opacity: 0; transform: translateX(10px); } }
@media (max-width: 1080px) { .banyo-ic { grid-template-columns: minmax(0, 1fr); } }
@media (prefers-reduced-motion: reduce) { .banyo-liste li { animation: none; } }
"""
yol = KOK / "site-oto.css"
yol.write_text(yol.read_text(encoding="utf-8") + css, encoding="utf-8")

js = r"""
  // Banyo seviyeleri: cetvel 0–200, her seviye 100 aralıkla; görseller konuma göre karışır, bırakınca en yakına oturur
  const bSeviye = $('#banyo-seviye');
  if (bSeviye) {
    // shortcut: yer tutucu fiyat ve malzemeler; Mehmet Bey'in gerçek banyo fiyatları gelince değiştir
    const SEVIYE = [
      { ad: 'Ekonomik', tl: 95000, liste: ['Beyaz parlak seramik 30×60', 'Köşe duşakabin, akrilik tekne', 'Ayaklı klozet', 'Beyaz lavabo dolabı, krom batarya'] },
      { ad: 'Orta', tl: 165000, liste: ['Mat porselen 60×120', 'Sıfır eşikli cam duş, lineer gider', 'Gömme rezervuar, asma klozet', 'Meşe görünümlü asma dolap, siyah armatür'] },
      { ad: 'Üst', tl: 290000, liste: ['Doğal traverten kaplama', 'Yağmur başlıklı duş, ışıklı taş niş', 'Pirinç armatür ve kumanda paneli', 'Ceviz dolap, taş lavabo, ışıklı ayna'] },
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
      $('#banyo-tl').textContent = tl(s.tl);
      $('#banyo-liste').replaceChildren(...s.liste.map(m => Object.assign(document.createElement('li'), { textContent: m })));
      bSeviye.setAttribute('aria-valuetext', `${s.ad}, yaklaşık ${tl(s.tl)} lira`);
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
yol = KOK / "app-oto.js"
s = yol.read_text(encoding="utf-8")
assert s.rstrip().endswith("})();")
yol.write_text(s.rstrip()[:-len("})();")] + js + "})();\n", encoding="utf-8")
print("banyo bölümü eklendi")
