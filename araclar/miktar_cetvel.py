"""+/- sayaçlar yerine küçük cetvel kaydırıcı: değer solda kalın, altında çentikli ince cetvel (sitenin ana m² cetveliyle aynı dil)."""
import re
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
h = (KOK / "oto.html").read_text(encoding="utf-8")

desen = re.compile(r'<span class="adet"><button[^>]*>−</button><span class="deger"><input type="number"([^>]*)><span>([^<]*)</span></span><button[^>]*>\+</button></span>')


def yeni(m):
    ozn = re.sub(r'\s*inputmode="numeric"', "", m.group(1))
    birim = m.group(2)
    deger = re.search(r'value="(\d+)"', ozn).group(1)
    return (f'<span class="miktar"><output class="miktar-deger"><b>{deger}</b> <small>{birim}</small></output>'
            f'<input type="range"{ozn}></span>')


h, n = desen.subn(yeni, h)
assert n == 4, n  # ev + havuz + peyzaj + klima
(KOK / "oto.html").write_text(h, encoding="utf-8")

j = (KOK / "app-oto.js").read_text(encoding="utf-8")
j = j.replace("$('input[type=number]', k)", "$('.miktar input', k)")
a = j.index("  $('.kalem-ic').addEventListener('click', e => {\n    const b = e.target.closest('.eksi, .arti');")
b = j.index("  });\n", a) + len("  });\n")
j = j[:a] + """  // miktar cetveli: değer yazısı kaydırırken güncellenir, kalem seçili değilse seçilir
  $('.kalem-ic').addEventListener('input', e => {
    const r = e.target.closest('.miktar input');
    if (!r) return;
    $('.miktar-deger b', r.parentElement).textContent = tl(r.value);
    const kartEl = r.closest('.secenek');
    if (kartEl) $('input[type=checkbox]', kartEl).checked = true;
  });
""" + j[b:]
e = "anaM2.addEventListener('input', () => { km2.value = anaM2.value; kalemHesap(); });"
assert j.count(e) == 1
j = j.replace(e, "anaM2.addEventListener('input', () => { km2.value = anaM2.value; $('.miktar-deger b', km2.parentElement).textContent = km2.value; kalemHesap(); });")
(KOK / "app-oto.js").write_text(j, encoding="utf-8")

css = """
/* miktar cetveli: +/- sayaç yerine; değer kalın, altında çentikli ince cetvel ve hap tutamak */
.miktar { display: grid; grid-template-columns: minmax(0, 1fr); gap: .1rem; min-width: 150px; }
.miktar-deger { font-variant-numeric: tabular-nums; line-height: 1; }
.miktar-deger b { font-size: 1.15rem; font-weight: 760; color: var(--murekkep); }
.miktar-deger small { color: var(--gri); font-weight: 600; font-size: .8rem; }
.miktar input { -webkit-appearance: none; appearance: none; width: 100%; height: 26px; margin: 0; background:
  repeating-linear-gradient(90deg, var(--cizgi-koyu) 0 1px, transparent 1px 8px) 0 100% / 100% 7px no-repeat,
  linear-gradient(var(--murekkep), var(--murekkep)) 0 100% / 100% 1.5px no-repeat; cursor: pointer; }
.miktar input::-webkit-slider-runnable-track { height: 26px; background: transparent; }
.miktar input::-moz-range-track { height: 26px; background: transparent; }
.miktar input::-webkit-slider-thumb { -webkit-appearance: none; width: 12px; height: 22px; margin-top: 2px; border-radius: var(--yuvarlak); background: var(--kopya); border: 0; box-shadow: 0 0 0 4px var(--kopya-hale), var(--derin-1); }
.miktar input::-moz-range-thumb { width: 12px; height: 22px; border-radius: var(--yuvarlak); background: var(--kopya); border: 0; box-shadow: 0 0 0 4px var(--kopya-hale), var(--derin-1); }
.miktar input:focus-visible { outline: none; }
.miktar input:focus-visible::-webkit-slider-thumb { box-shadow: 0 0 0 4px var(--kopya-soluk), var(--derin-1); }
.kalem-secim .secenek .miktar { display: none; flex: 1 1 100%; margin: .2rem .4rem .3rem calc(48px + .75rem); }
.kalem-secim .secenek.secili .miktar { display: grid; }
.kalem-secim .secenek.secili:has(.miktar) { border-radius: 26px; }
.kalem-sonuc .ev-satir .miktar { width: min(200px, 50%); }
"""
yol = KOK / "site-oto.css"
yol.write_text(yol.read_text(encoding="utf-8") + css, encoding="utf-8")
print("miktar cetveli:", n)
