"""oto.html'e kalem kalem hesap bölümünü, betiğini ve stilini ekler (bir kez çalıştırılır)."""
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent


def ekle(dosya, capa, metin):
    yol = KOK / dosya
    s = yol.read_text(encoding="utf-8")
    assert s.count(capa) == 1, (dosya, capa)
    assert metin.strip()[:40] not in s, f"{dosya} zaten eklenmiş"
    yol.write_text(s.replace(capa, metin + capa, 1), encoding="utf-8")


BOLUM = """<section id="kalem" class="kalem" aria-labelledby="kalem-baslik">
  <div class="kap">
    <h2 id="kalem-baslik">Kalem kalem hesap</h2>
    <div class="dokum">
      <div class="satir sabit" data-birim="40000">
        <span class="kutu" aria-hidden="true"></span>
        <span class="ad">Anahtar teslim ev</span>
        <span class="miktar"><input type="number" id="k-m2" min="60" max="340" step="5" value="120" inputmode="numeric" aria-label="Ev, metrekare"> m² × 40.000</span>
        <output class="tutar"></output>
      </div>
      <div class="satir" data-ad="Mimari proje" data-birim=""><input type="checkbox" id="k-proje"><label class="ad" for="k-proje">Mimari proje</label><span class="miktar">proje</span><output class="tutar"></output></div>
      <div class="satir" data-ad="Havuz" data-birim="" data-olcu="m²"><input type="checkbox" id="k-havuz"><label class="ad" for="k-havuz">Havuz</label><span class="miktar"><input type="number" min="10" max="200" step="1" value="32" inputmode="numeric" aria-label="Havuz, metrekare"> m²</span><output class="tutar"></output></div>
      <div class="satir" data-ad="Peyzaj" data-birim="" data-olcu="m²"><input type="checkbox" id="k-peyzaj"><label class="ad" for="k-peyzaj">Peyzaj</label><span class="miktar"><input type="number" min="20" max="5000" step="10" value="200" inputmode="numeric" aria-label="Peyzaj, metrekare"> m²</span><output class="tutar"></output></div>
      <div class="satir" data-ad="Mobilya" data-birim=""><input type="checkbox" id="k-mobilya"><label class="ad" for="k-mobilya">Mobilya</label><span class="miktar">ev geneli</span><output class="tutar"></output></div>
      <div class="satir" data-ad="Beyaz eşya" data-birim=""><input type="checkbox" id="k-beyaz"><label class="ad" for="k-beyaz">Beyaz eşya</label><span class="miktar">takım</span><output class="tutar"></output></div>
      <div class="satir" data-ad="Klima" data-birim="" data-olcu="adet"><input type="checkbox" id="k-klima"><label class="ad" for="k-klima">Klima</label><span class="miktar"><input type="number" min="1" max="12" step="1" value="3" inputmode="numeric" aria-label="Klima, adet"> adet</span><output class="tutar"></output></div>
      <div class="toplam" aria-live="polite"><span>Toplam <small>KDV hariç</small></span><output id="k-toplam"></output></div>
      <button type="button" class="dugme dugme-wa" id="k-gonder"><span class="ikon-kutu" aria-hidden="true"><svg class="ik"><use href="#i-brand-whatsapp"/></svg></span><span class="yazi">Bu hesabı WhatsApp’ta gönder</span></button>
    </div>
  </div>
</section>

"""

JS = """  // Kalem kalem hesap: birim fiyatı boş kalem "görüşmede" sayılır, toplama girmez
  const kalemSatir = $$('.dokum .satir');
  const km2 = $('#k-m2');
  const kalemHesap = () => {
    let toplam = 0;
    const acik = [];
    kalemSatir.forEach(sat => {
      const sec = sat.classList.contains('sabit') || $('input[type=checkbox]', sat).checked;
      const sayi = $('input[type=number]', sat);
      const adet = sayi ? Math.max(0, Number(sayi.value) || 0) : 1;
      const birim = sat.dataset.birim ? Number(sat.dataset.birim) : null;
      const out = $('.tutar', sat);
      sat.classList.toggle('secili', sec);
      if (!sec) out.textContent = '';
      else if (birim === null) { out.textContent = 'görüşmede'; acik.push(sat.dataset.ad); }
      else { out.textContent = tl(adet * birim) + ' TL'; toplam += adet * birim; }
    });
    $('#k-toplam').textContent = tl(toplam) + ' TL' + (acik.length ? ' + görüşmede kalemler' : '');
  };
  $('.dokum').addEventListener('input', kalemHesap);
  const anaM2 = $('#m2');
  if (anaM2) anaM2.addEventListener('input', () => { km2.value = anaM2.value; kalemHesap(); });
  kalemHesap();
  $('#k-gonder').addEventListener('click', () => {
    kalemHesap();
    const satirlar = kalemSatir.filter(s => s.classList.contains('secili')).map(s => {
      const sayi = $('input[type=number]', s);
      const olcu = s.classList.contains('sabit') ? 'm²' : (s.dataset.olcu || '');
      const ad = s.dataset.ad || 'Anahtar teslim ev';
      return '- ' + ad + (sayi ? ' ' + sayi.value + ' ' + olcu : '') + ': ' + $('.tutar', s).textContent;
    });
    const metin = 'Merhaba Mehmet Bey, sitedeki kalem kalem hesaptan yazıyorum.\\n' + satirlar.join('\\n') + '\\nToplam (KDV hariç): ' + $('#k-toplam').textContent;
    window.open('https://wa.me/' + TEL + '?text=' + encodeURIComponent(metin), '_blank', 'noopener');
  });

"""

CSS = """/* kalem kalem hesap: açık zeminli döküm fişi */
.kalem { padding: clamp(4rem, 9vw, 7rem) 0; border-top: 1px solid var(--cizgi); }
.dokum { margin-top: 2rem; max-width: 760px; background: var(--beyaz); border-radius: 12px; padding: clamp(1rem, 3vw, 2rem); box-shadow: 0 1px 0 var(--golge-ince), 0 20px 40px -26px var(--golge-derin); display: grid; }
.satir { display: grid; grid-template-columns: 22px minmax(0, 1fr) auto minmax(7.5rem, auto); align-items: center; gap: .9rem; padding: .85rem 0; border-bottom: 1px dashed var(--cizgi-koyu); color: var(--gri); }
.satir.secili { color: var(--murekkep); }
.satir input[type=checkbox] { width: 20px; height: 20px; margin: 0; accent-color: var(--kopya); cursor: pointer; }
.satir .ad { font-weight: 640; cursor: pointer; }
.satir.sabit .ad { cursor: default; }
.satir .kutu { width: 20px; height: 20px; border-radius: 4px; background: var(--kopya); box-shadow: inset 0 0 0 5px var(--beyaz), 0 0 0 1.5px var(--kopya); }
.miktar { font-size: .92rem; color: var(--gri); font-variant-numeric: tabular-nums; white-space: nowrap; }
.miktar input { width: 4.6rem; padding: .35rem .45rem; border: 1px solid var(--cizgi-koyu); border-radius: 6px; font: inherit; color: var(--murekkep); background: var(--kagit); text-align: right; }
.tutar { text-align: right; font-weight: 700; font-variant-numeric: tabular-nums; }
.toplam { display: flex; justify-content: space-between; align-items: baseline; gap: 1rem; padding: 1.2rem 0 1.1rem; flex-wrap: wrap; }
.toplam span { font-weight: 700; }
.toplam small { font-weight: 600; color: var(--gri); margin-left: .4rem; }
#k-toplam { font-size: clamp(1.6rem, 3.4vw, 2.4rem); font-weight: 760; font-stretch: 112%; font-variation-settings: "wdth" 112; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; text-align: right; }
.dokum .dugme-wa { justify-self: start; border-radius: 10px; padding-block: .55rem; box-shadow: 0 1px 2px rgba(20, 24, 26, .18), 0 4px 10px -4px rgba(20, 24, 26, .22); }
@media (max-width: 760px) {
  .satir { grid-template-columns: 22px minmax(0, 1fr) auto; row-gap: .35rem; }
  .satir .miktar { grid-column: 2; }
  .satir .tutar { grid-column: 3; grid-row: 1; }
  .dokum .dugme-wa { justify-self: stretch; }
}

"""

ekle("oto.html", '<section id="projeler"', BOLUM)
ekle("app-oto.js", "  // WhatsApp mesajı", JS)
ekle("site-oto.css", "/* süreç */", CSS)
print("eklendi")
