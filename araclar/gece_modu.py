"""oto.html gece modu: <html data-tema="gece">, değişken paleti + sabit açık renkli yerlerin karşılığı, üst çubukta ay/güneş düğmesi.
Seçim localStorage'da; yoksa cihazın açık/koyu ayarı izlenir. Sayfa açılırken parlama olmasın diye <head> içinde erken betik."""
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent


def degis(dosya, eski, yeni):
    yol = KOK / dosya
    s = yol.read_text(encoding="utf-8")
    assert s.count(eski) == 1, (dosya, eski[:60])
    yol.write_text(s.replace(eski, yeni), encoding="utf-8")


degis("oto.html", '<link rel="stylesheet" href="site-oto.css">',
      '<script>document.documentElement.dataset.tema = localStorage.getItem("tema") || (matchMedia("(prefers-color-scheme: dark)").matches ? "gece" : "gunduz");</script>\n'
      '<link rel="stylesheet" href="site-oto.css">')
degis("oto.html", '    <a class="dugme dugme-cizgi ust-ara" href="tel:+905455585588">',
      '    <button type="button" class="tema-dugme" aria-label="Gece modu" aria-pressed="false">'
      '<svg class="ik ay" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>'
      '<svg class="ik gunes" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></g></svg>'
      '</button>\n    <a class="dugme dugme-cizgi ust-ara" href="tel:+905455585588">')

css = """
/* gece modu */
html[data-tema="gece"] {
  --kagit: #121618; --kagit-2: #1A1F22; --beyaz: #1F2528; --murekkep: #E7EBED; --gri: #9DA8AE; --cizgi: #30393E; --cizgi-koyu: #5E6A70;
  --kopya: #4C6FEA; --kopya-koyu: #3D5FDA; --kopya-acik: #8FA8F5; --kopya-hale: rgba(110, 140, 240, .22); --kopya-soluk: #2B3C72;
  --hata: #FF8277; --golge-ince: rgba(0, 0, 0, .35); --golge-derin: rgba(0, 0, 0, .75); --izgara-silik: rgba(110, 140, 240, .08);
  --parlak-ust: inset 0 1px 0 rgba(255, 255, 255, .12); color-scheme: dark;
}
.tema-dugme { display: grid; place-items: center; width: 44px; height: 44px; margin-left: .75rem; border: 0; border-radius: 50%; background: var(--beyaz); color: var(--murekkep); cursor: pointer; box-shadow: 0 0 0 1px var(--cizgi), var(--derin-1); transition: background-color .2s, transform .15s; }
.tema-dugme:hover { transform: translateY(-1px); }
.tema-dugme .gunes, html[data-tema="gece"] .tema-dugme .ay { display: none; }
html[data-tema="gece"] .tema-dugme .gunes { display: block; }
html[data-tema="gece"] .marka img { filter: invert(1); }
html[data-tema="gece"] .banyo-etiket span, html[data-tema="gece"] .kalem-sahne figcaption { background: rgba(31, 37, 40, .92); color: var(--murekkep); }
html[data-tema="gece"] .banyo-etiket li::before { box-shadow: 0 0 0 4px rgba(0, 0, 0, .35), var(--derin-1); }
html[data-tema="gece"] .film-yazi, html[data-tema="gece"] .film-pafta { background: var(--beyaz); }
html[data-tema="gece"] img:not(.marka img):not(.duvar-video):not(.duvar-ust) { filter: brightness(.92); }
@media (max-width: 760px) {
  html[data-tema="gece"] .katman-kadran { background: linear-gradient(180deg, rgba(255, 255, 255, .06), rgba(255, 255, 255, 0) 45%), linear-gradient(90deg, rgba(0, 0, 0, .45), rgba(0, 0, 0, 0) 28%, rgba(0, 0, 0, 0) 72%, rgba(0, 0, 0, .45)), var(--kagit-2);
    box-shadow: inset 0 10px 14px -12px rgba(0, 0, 0, .8), inset 0 -10px 14px -12px rgba(0, 0, 0, .8), 0 1px 0 rgba(255, 255, 255, .05), var(--derin-1); }
  .tema-dugme { width: 40px; height: 40px; margin-left: auto; margin-right: .5rem; }
}
"""
yol = KOK / "site-oto.css"
yol.write_text(yol.read_text(encoding="utf-8") + css, encoding="utf-8")

js = r"""
  // gece modu düğmesi: seçim saklanır; elle seçilmediyse cihazın ayarı izlenir
  const temaD = $('.tema-dugme');
  if (temaD) {
    const kok = document.documentElement;
    const yaz = () => { const g = kok.dataset.tema === 'gece'; temaD.setAttribute('aria-pressed', String(g)); temaD.setAttribute('aria-label', g ? 'Gündüz modu' : 'Gece modu'); };
    temaD.addEventListener('click', () => { kok.dataset.tema = kok.dataset.tema === 'gece' ? 'gunduz' : 'gece'; localStorage.setItem('tema', kok.dataset.tema); yaz(); });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => { if (!localStorage.getItem('tema')) { kok.dataset.tema = e.matches ? 'gece' : 'gunduz'; yaz(); } });
    yaz();
  }
"""
yol = KOK / "app-oto.js"
s = yol.read_text(encoding="utf-8")
assert s.rstrip().endswith("})();")
yol.write_text(s.rstrip()[:-len("})();")] + js + "})();\n", encoding="utf-8")
print("gece modu eklendi")
