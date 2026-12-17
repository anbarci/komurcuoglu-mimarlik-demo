"""Kalem kalem hesap v2: fotoğraflı seçim kartları + sağda sonuç paneli (oto.html)."""
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent


def degistir(dosya, bas, son, yeni):
    yol = KOK / dosya
    s = yol.read_text(encoding="utf-8")
    i = s.index(bas)
    j = s.index(son, i)
    yol.write_text(s[:i] + yeni + s[j:], encoding="utf-8")


# birim boş = fiyatı görüşmede
KALEMLER = [
    ("proje", "Mimari proje", "img/asama-1-cizim.webp", "", None),
    ("havuz", "Havuz", "img/avlu-havuz.webp", "m²", (32, 10, 200, 2)),
    ("peyzaj", "Peyzaj", "img/avlu-havadan.webp", "m²", (200, 20, 5000, 20)),
    ("mobilya", "Mobilya", "img/avlu-salon.webp", "", None),
    ("beyaz", "Beyaz eşya", "img/avlu-mutfak.webp", "", None),
    ("klima", "Klima", "img/tas-yatak-odasi.webp", "adet", (3, 1, 12, 1)),
]


def kart(k, ad, gorsel, olcu, miktar):
    adet = ""
    if miktar:
        v, mn, mx, adim = miktar
        adet = (f'<span class="adet"><button type="button" class="eksi" aria-label="{ad} azalt">−</button>'
                f'<input type="number" value="{v}" min="{mn}" max="{mx}" step="{adim}" inputmode="numeric" aria-label="{ad}, {olcu}">'
                f'<span>{olcu}</span><button type="button" class="arti" aria-label="{ad} artır">+</button></span>')
    return (f'        <li class="secenek" data-k="{k}" data-ad="{ad}" data-birim="" data-olcu="{olcu}">\n'
            f'          <label><input type="checkbox"><img src="{gorsel}" alt="" loading="lazy" decoding="async"><b>{ad}</b></label>\n'
            f'          {adet}\n'
            f'        </li>\n')


BOLUM = ('<section id="kalem" class="kalem" aria-labelledby="kalem-baslik">\n'
         '  <div class="kap">\n'
         '    <h2 id="kalem-baslik">Kalem kalem hesap</h2>\n'
         '    <div class="kalem-ic">\n'
         '      <div class="kalem-sol">\n'
         '        <div class="ev-satir" data-birim="40000"><b>Anahtar teslim ev</b>'
         '<span class="adet"><button type="button" class="eksi" aria-label="Ev alanını azalt">−</button>'
         '<input type="number" id="k-m2" value="120" min="60" max="340" step="5" inputmode="numeric" aria-label="Ev, metrekare">'
         '<span>m²</span><button type="button" class="arti" aria-label="Ev alanını artır">+</button></span></div>\n'
         '        <ul class="secenekler">\n'
         + "".join(kart(*x) for x in KALEMLER) +
         '        </ul>\n'
         '      </div>\n'
         '      <aside class="kalem-sonuc" aria-live="polite">\n'
         '        <p class="sonuc-ust">Toplam <small>KDV hariç</small></p>\n'
         '        <output id="k-toplam" class="sonuc-sayi"></output>\n'
         '        <ul id="k-dokum" class="dokum-liste"></ul>\n'
         '        <button type="button" class="dugme dugme-wa" id="k-gonder"><span class="ikon-kutu" aria-hidden="true"><svg class="ik"><use href="#i-brand-whatsapp"/></svg></span><span class="yazi">Bu hesabı gönder</span></button>\n'
         '      </aside>\n'
         '    </div>\n'
         '  </div>\n'
         '</section>\n\n')

JS = r"""  // Kalem kalem hesap: kart seçilince sağdaki dökümde satır olur; birim fiyatı boş kalem toplama girmez
  const evSatir = $('.ev-satir');
  const km2 = $('#k-m2');
  const kartlar = $$('.secenek');
  const kalemHesap = () => {
    const satirlar = [{ ad: 'Anahtar teslim ev', miktar: km2.value + ' m²', tutar: km2.value * evSatir.dataset.birim }];
    kartlar.forEach(k => {
      const sec = $('input[type=checkbox]', k).checked;
      k.classList.toggle('secili', sec);
      if (!sec) return;
      const sayi = $('input[type=number]', k);
      const birim = k.dataset.birim ? Number(k.dataset.birim) : null;
      satirlar.push({ ad: k.dataset.ad, miktar: sayi ? sayi.value + ' ' + k.dataset.olcu : '', tutar: birim === null ? null : (sayi ? sayi.value : 1) * birim });
    });
    $('#k-toplam').textContent = tl(satirlar.reduce((t, s) => t + (s.tutar || 0), 0)) + ' TL';
    $('#k-dokum').innerHTML = satirlar.map(s => `<li><span>${s.ad}${s.miktar ? ` <small>${s.miktar}</small>` : ''}</span><b>${s.tutar === null ? 'görüşmede' : tl(s.tutar) + ' TL'}</b></li>`).join('');
    return satirlar;
  };
  $('.kalem-ic').addEventListener('click', e => {
    const b = e.target.closest('.eksi, .arti');
    if (!b) return;
    const sayi = $('input', b.parentElement);
    const adim = Number(sayi.step) || 1;
    sayi.value = Math.min(Number(sayi.max), Math.max(Number(sayi.min), Number(sayi.value) + (b.classList.contains('arti') ? adim : -adim)));
    const kartEl = b.closest('.secenek');
    if (kartEl) $('input[type=checkbox]', kartEl).checked = true;
    kalemHesap();
  });
  $('.kalem-ic').addEventListener('input', kalemHesap);
  const anaM2 = $('#m2');
  if (anaM2) anaM2.addEventListener('input', () => { km2.value = anaM2.value; kalemHesap(); });
  kalemHesap();
  $('#k-gonder').addEventListener('click', () => {
    const satirlar = kalemHesap();
    const metin = 'Merhaba Mehmet Bey, sitedeki kalem kalem hesaptan yazıyorum.\n'
      + satirlar.map(s => `- ${s.ad}${s.miktar ? ' ' + s.miktar : ''}: ${s.tutar === null ? 'fiyatı görüşmede' : tl(s.tutar) + ' TL'}`).join('\n')
      + '\nToplam (KDV hariç): ' + $('#k-toplam').textContent;
    window.open('https://wa.me/' + TEL + '?text=' + encodeURIComponent(metin), '_blank', 'noopener');
  });

"""

CSS = """/* kalem kalem hesap: solda fotoğraflı seçim kartları, sağda sonuç paneli */
.kalem { padding: clamp(4rem, 9vw, 7rem) 0; border-top: 1px solid var(--cizgi); }
.kalem-ic { margin-top: 2rem; display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 4fr); gap: clamp(1.5rem, 3vw, 2.5rem); align-items: start; }
.ev-satir { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: .9rem 1.1rem; background: var(--beyaz); border-radius: 12px; box-shadow: 0 1px 0 var(--golge-ince), 0 10px 24px -18px var(--golge-derin); font-size: 1.05rem; }
.adet { display: inline-flex; align-items: center; gap: .2rem; font-variant-numeric: tabular-nums; }
.adet button { width: 34px; height: 34px; border: 1px solid var(--cizgi-koyu); border-radius: 50%; background: var(--kagit); color: var(--murekkep); font: 600 1.1rem/1 var(--yazi); cursor: pointer; }
.adet button:hover { background: var(--beyaz); }
.adet input { width: 3.8rem; border: 0; background: none; font: 700 1rem var(--yazi); color: var(--murekkep); text-align: right; -moz-appearance: textfield; }
.adet input::-webkit-outer-spin-button, .adet input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
.adet span { color: var(--gri); font-size: .9rem; margin-right: .3rem; }
.secenekler { list-style: none; margin: 1rem 0 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .9rem; }
.secenek { position: relative; display: grid; background: var(--beyaz); border-radius: 12px; overflow: hidden; box-shadow: 0 1px 0 var(--golge-ince), 0 10px 24px -18px var(--golge-derin); transition: box-shadow .2s, transform .2s; }
.secenek label { display: grid; cursor: pointer; }
.secenek input[type=checkbox] { position: absolute; opacity: 0; pointer-events: none; }
.secenek img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; display: block; filter: saturate(.85); transition: filter .2s; }
.secenek b { padding: .7rem .9rem .75rem; font-weight: 680; }
.secenek label::after { content: ""; position: absolute; top: .6rem; right: .6rem; width: 26px; height: 26px; border-radius: 50%; background: rgba(248, 249, 248, .92); box-shadow: inset 0 0 0 1.5px var(--cizgi-koyu); }
.secenek .adet { padding: 0 .7rem .7rem; display: none; }
.secenek.secili { box-shadow: 0 0 0 2px var(--kopya), 0 14px 26px -18px var(--golge-derin); }
.secenek.secili img { filter: none; }
.secenek.secili label::after { background: var(--kopya) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12l5 5L20 7'/%3E%3C/svg%3E") center / 16px no-repeat; box-shadow: none; }
.secenek.secili .adet { display: inline-flex; }
.secenek:has(input:focus-visible) { outline: 2px solid var(--kopya); outline-offset: 3px; }
.kalem-sonuc { position: sticky; top: calc(var(--ust) + 1.5rem); background: var(--beyaz); border-radius: 14px; padding: clamp(1.1rem, 2.4vw, 1.6rem); box-shadow: 0 1px 0 var(--golge-ince), 0 24px 44px -28px var(--golge-derin); display: grid; gap: .9rem; }
.sonuc-ust { margin: 0; font-weight: 700; }
.sonuc-ust small { color: var(--gri); font-weight: 600; margin-left: .35rem; }
.sonuc-sayi { display: block; padding: 1rem 1.1rem; border-radius: 10px; background: var(--kopya-acik, #E7ECFA); color: var(--kopya); font-size: clamp(1.7rem, 3vw, 2.4rem); font-weight: 760; font-stretch: 112%; font-variation-settings: "wdth" 112; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.dokum-liste { list-style: none; margin: 0; padding: 0; display: grid; }
.dokum-liste li { display: flex; justify-content: space-between; gap: 1rem; padding: .6rem 0; border-bottom: 1px dashed var(--cizgi-koyu); font-size: .95rem; animation: dokum-gel .3s cubic-bezier(.3, 1.3, .5, 1) both; }
.dokum-liste small { color: var(--gri); margin-left: .3rem; }
.dokum-liste b { font-variant-numeric: tabular-nums; white-space: nowrap; }
@keyframes dokum-gel { from { opacity: 0; transform: translateX(14px); } }
.kalem-sonuc .dugme-wa { width: 100%; justify-content: flex-start; border-radius: 10px; padding-block: .55rem; box-shadow: 0 1px 2px rgba(20, 24, 26, .18), 0 4px 10px -4px rgba(20, 24, 26, .22); }
@media (max-width: 1080px) {
  .kalem-ic { grid-template-columns: minmax(0, 1fr); }
  .kalem-sonuc { position: static; }
}
@media (max-width: 760px) {
  .secenekler { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .6rem; }
  .ev-satir { flex-wrap: wrap; }
}

"""

degistir("oto.html", '<section id="kalem"', '<section id="projeler"', BOLUM)
degistir("app-oto.js", "  // Kalem kalem hesap", "  // WhatsApp mesajı", JS)
degistir("site-oto.css", "/* kalem kalem hesap", "/* süreç */", CSS)
print("kalem v2 yazıldı")
