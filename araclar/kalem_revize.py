"""Kalem kalem hesap 2. tur: kart ızgarası yerine yapılandırıcı. Solda büyük sahne görseli (seçilen / üzerine gelinen kalem),
altında küçük görselli seçim satırları (tutar yanında), sağda fiş: ev m² + seçilenler + toplam."""
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent


def oku(f):
    return (KOK / f).read_text(encoding="utf-8")


def yaz(f, s):
    (KOK / f).write_text(s, encoding="utf-8")


# shortcut: yer tutucu birim fiyatlar (kullanıcı onayıyla); Mehmet Bey'in gerçek fiyatları gelince data-birim değerlerini değiştir
KALEM = [
    # k, ad, görsel, birim, ölçü, (değer, min, max, adım), alt metin
    ("proje", "Mimari proje", "img/asama-1-cizim.webp", 60000, "", None, "Mimari proje çizimi: taş cepheli tek katlı ev"),
    ("havuz", "Havuz", "img/avlu-havuz.webp", 9500, "m²", (32, 10, 200, 2), "Avlulu evde havuz ve veranda"),
    ("peyzaj", "Peyzaj", "img/avlu-havadan.webp", 1250, "m²", (200, 20, 5000, 20), "Havadan görünüm: bahçe, havuz ve peyzaj"),
    ("mobilya", "Mobilya", "img/avlu-salon.webp", 185000, "", None, "Taş şömineli, mobilyalı salon"),
    ("beyaz", "Beyaz eşya", "img/avlu-mutfak.webp", 125000, "", None, "Ada mutfak ve ankastre beyaz eşya"),
    ("klima", "Klima", "img/tas-yatak-odasi.webp", 32000, "adet", (3, 1, 12, 1), "Bahçeye açılan yatak odası"),
]

satirlar, sahne = [], ['      <img src="img/avlu-giris.webp" data-k="ev" class="gor" alt="Anahtar teslim tek katlı ev, giriş cephesi" width="1600" height="900" decoding="async">']
for k, ad, img, birim, olcu, sayi, alt in KALEM:
    sahne.append(f'      <img src="{img}" data-k="{k}" alt="{alt}" width="1600" height="900" loading="lazy" decoding="async">')
    adet = ""
    if sayi:
        d, mn, mx, ad_ = sayi
        adet = (f'<span class="adet"><button type="button" class="eksi" aria-label="{ad} azalt">−</button><span class="deger">'
                f'<input type="number" value="{d}" min="{mn}" max="{mx}" step="{ad_}" inputmode="numeric" aria-label="{ad}, {olcu}"><span>{olcu}</span></span>'
                f'<button type="button" class="arti" aria-label="{ad} artır">+</button></span>')
    satirlar.append(
        f'        <li class="secenek" data-k="{k}" data-ad="{ad}" data-birim="{birim}" data-olcu="{olcu}">'
        f'<label><input type="checkbox"><img src="{img}" alt="" width="96" height="96" loading="lazy" decoding="async">'
        f'<span class="secenek-ad"><b>{ad}</b><small class="fiyat"></small></span><span class="isaret" aria-hidden="true"></span></label>{adet}</li>')

h = oku("oto.html")
a = h.index('<section id="kalem"')
b = h.index("</section>", a) + len("</section>")
eski = h[a:b]
ev = eski[eski.index('<div class="ev-satir"'):eski.index("</div>", eski.index('<div class="ev-satir"')) + 6]
yeni = f"""<section id="kalem" class="kalem" aria-labelledby="kalem-baslik">
  <div class="kap">
    <h2 id="kalem-baslik">Kalem kalem hesap</h2>
    <div class="kalem-ic">
      <div class="kalem-sol">
        <figure class="kalem-sahne">
{chr(10).join(sahne)}
          <figcaption id="kalem-sahne-ad">Anahtar teslim ev</figcaption>
        </figure>
        <ul class="secenekler kalem-secim">
{chr(10).join(satirlar)}
        </ul>
      </div>
      <aside class="kalem-sonuc" aria-live="polite">
        <p class="sonuc-ust">Toplam <small>KDV hariç</small></p>
        <output id="k-toplam" class="sonuc-sayi"></output>
        {ev}
        <ul id="k-dokum" class="dokum-liste"></ul>
        <button type="button" class="dugme dugme-wa" id="k-gonder"><span class="ikon-kutu" aria-hidden="true"><svg class="ik"><use href="#i-brand-whatsapp"/></svg></span><span class="yazi">Bu hesabı gönder</span></button>
      </aside>
    </div>
  </div>
</section>"""
yaz("oto.html", h[:a] + yeni + h[b:])

css = """
/* kalem kalem hesap 2. tur: büyük sahne + görselli seçim satırları + fiş */
.kalem-ic { align-items: start; }
.kalem-sahne { position: relative; margin: 0; aspect-ratio: 16 / 9; border-radius: var(--kose); overflow: hidden; background: var(--kagit-2); box-shadow: 0 0 0 1px var(--golge-ince), var(--derin-2); }
.kalem-sahne img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity .45s ease; }
.kalem-sahne img.gor { opacity: 1; }
.kalem-sahne figcaption { position: absolute; left: 1rem; bottom: 1rem; padding: .45rem .95rem; border-radius: var(--yuvarlak); background: rgba(248, 249, 248, .94); font-weight: 700; box-shadow: var(--derin-1); }
.kalem-secim { margin-top: 1rem; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .7rem; }
.kalem-secim .secenek { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem .8rem; padding: .55rem .7rem .55rem .55rem; border-radius: var(--yuvarlak); background: var(--beyaz); box-shadow: 0 0 0 1px var(--golge-ince), var(--derin-1); transition: box-shadow .2s, transform .15s; overflow: visible; }
.kalem-secim .secenek:hover { transform: translateY(-1px); }
.kalem-secim .secenek label { display: flex; align-items: center; gap: .75rem; flex: 1 1 auto; min-width: 0; }
.kalem-secim .secenek label::after { content: none; }
.kalem-secim .secenek img { width: 48px; height: 48px; aspect-ratio: 1; border-radius: 50%; object-fit: cover; filter: none; flex: none; }
.kalem-secim .secenek-ad { display: grid; min-width: 0; line-height: 1.2; }
.kalem-secim .secenek-ad b { padding: 0; font-weight: 680; }
.kalem-secim .secenek-ad small { color: var(--gri); font-size: .82rem; font-weight: 600; font-variant-numeric: tabular-nums; }
.kalem-secim .isaret { margin-left: auto; flex: none; width: 30px; height: 30px; border-radius: 50%; box-shadow: inset 0 0 0 1.5px var(--cizgi-koyu);
  background: no-repeat center / 14px url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23545E64' stroke-width='2.5' stroke-linecap='round'%3E%3Cpath d='M12 5v14M5 12h14'/%3E%3C/svg%3E"); transition: background-color .2s; }
.kalem-secim .secenek .adet { display: none; margin: 0 0 0 calc(48px + .75rem); }
.kalem-secim .secenek.secili { box-shadow: 0 0 0 2px var(--kopya), var(--derin-1); }
.kalem-secim .secenek.secili .isaret { box-shadow: none; background-color: var(--kopya); background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5'/%3E%3C/svg%3E"); }
.kalem-secim .secenek.secili .adet { display: inline-grid; }
.kalem-secim .secenek.secili:has(.adet) { border-radius: 26px; }
.kalem-sonuc .ev-satir { padding: .6rem 0; margin: 0; background: none; box-shadow: none; border-radius: 0; border-bottom: 1px dashed var(--cizgi-koyu); }
@media (max-width: 760px) {
  .kalem-secim { grid-template-columns: minmax(0, 1fr); }
}
"""
yol = KOK / "site-oto.css"
yol.write_text(yol.read_text(encoding="utf-8") + css, encoding="utf-8")

j = oku("app-oto.js")
e = "    $('#k-toplam').textContent = tl(satirlar.reduce((t, s) => t + (s.tutar || 0), 0)) + ' TL';"
assert j.count(e) == 1
j = j.replace(e, """    kartlar.forEach(k => {
      const sayi = $('input[type=number]', k);
      $('.kalem-tutar', k).textContent = k.dataset.birim ? `+ ${tl((sayi ? sayi.value : 1) * k.dataset.birim)} TL${sayi ? ` · ${sayi.value} ${k.dataset.olcu}` : ''}` : 'görüşmede';
    });
""" + e)
e2 = "  $('.kalem-ic').addEventListener('input', kalemHesap);"
assert j.count(e2) == 1
j = j.replace(e2, e2 + """
  // sahne: seçilen ya da üzerine gelinen kalemin görseli büyük görünür; boşta en son seçilen ya da ev
  let sonSecilen = 'ev';
  const sahneGoster = k => {
    $$('.kalem-sahne img').forEach(r => r.classList.toggle('gor', r.dataset.k === k));
    $('#kalem-sahne-ad').textContent = k === 'ev' ? 'Anahtar teslim ev' : $(`.secenek[data-k="${k}"]`).dataset.ad;
  };
  kartlar.forEach(k => {
    $('input[type=checkbox]', k).addEventListener('change', e => {
      sonSecilen = e.target.checked ? k.dataset.k : ($$('.secenek.secili').at(-1)?.dataset.k || 'ev');
      sahneGoster(e.target.checked ? k.dataset.k : sonSecilen);
    });
    k.addEventListener('mouseenter', () => sahneGoster(k.dataset.k));
    k.addEventListener('mouseleave', () => sahneGoster(sonSecilen));
  });""")
yaz("app-oto.js", j)
print("kalem 2. tur")
