"""oto.html duvar bölümü: animasyon solda, katman adları sağda alt alta; her katman
animasyonda göründüğü an adı sağdan kayarak gelir. Süreler duvar.webp'nin kurgusundan:
ilk kare 0,4 sn bekler, her geçiş 0,75 sn, perde 0,5 sn."""
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent


def degis(dosya, eski, yeni):
    yol = KOK / dosya
    s = yol.read_text(encoding="utf-8")
    assert s.count(eski) == 1, (dosya, eski[:70])
    yol.write_text(s.replace(eski, yeni), encoding="utf-8")


# yapım sırası; ms = adın çıkacağı an (perde katmanın yarısını geçtiğinde)
KATMAN = [
    ("İç yüzey", "var(--m-ic)", 0),
    ("Hafif çelik profil", "var(--m-celik)", 150),
    ("Taş yünü", "var(--m-yun)", 650),
    ("OSB levha", "var(--m-osb)", 1400),
    ("Nem bariyeri", "#E9EAE6", 2150),
    ("Doğal taş panel", "var(--m-tas)", 2900),
]
liste = "".join(f'<li data-ms="{ms}"><i style="--r:{r}"></i>{ad}</li>' for ad, r, ms in KATMAN)

s = (KOK / "oto.html").read_text(encoding="utf-8")
i = s.index('    <ol class="katman-anahtar"')
j = s.index("</ol>", i) + len("</ol>")
s = s[:i] + f'    <ol class="katman-anahtar katman-yan" aria-label="İçten dışa katmanlar">{liste}</ol>' + s[j:]
(KOK / "oto.html").write_text(s, encoding="utf-8")

degis("app-oto.js", "    r.onload = () => { duvar.src = r.src; };",
      "    r.onload = () => {\n"
      "      duvar.src = r.src;\n"
      "      $$('.katman-yan li').forEach(li => setTimeout(() => li.classList.add('geldi'), Number(li.dataset.ms)));\n"
      "    };")
degis("app-oto.js", "if (matchMedia('(prefers-reduced-motion: reduce)').matches) duvar.src = 'img/duvar-son.jpg';",
      "if (matchMedia('(prefers-reduced-motion: reduce)').matches) { duvar.src = 'img/duvar-son.jpg'; $$('.katman-yan li').forEach(li => li.classList.add('geldi')); }")

degis("site-oto.css", ".duvar-film { margin-top: 2rem; }",
      ".duvar-film { margin-top: 2rem; display: grid; grid-template-columns: minmax(0, 2.4fr) minmax(0, 1fr); gap: clamp(1.25rem, 3vw, 2.5rem); align-items: center; }\n"
      ".katman-yan { margin: 0; flex-direction: column; flex-wrap: nowrap; gap: 0; border-top: 1px solid var(--cizgi); }\n"
      ".katman-yan li { padding: .8rem 0; border-bottom: 1px solid var(--cizgi); font-size: 1.05rem; opacity: 0; transform: translateX(48px); transition: opacity .25s ease, transform .45s cubic-bezier(.25, 1.35, .5, 1); }\n"
      ".katman-yan li.geldi { opacity: 1; transform: none; }\n"
      "@media (max-width: 760px) { .duvar-film { grid-template-columns: minmax(0, 1fr); } .katman-yan li { padding: .55rem 0; font-size: .98rem; } }")
degis("site-oto.css", ".duvar-video { display: block; width: 100%; max-width: calc(66vh * 16 / 9); margin-inline: auto;",
      ".duvar-video { display: block; width: 100%;")
print("duvar yan yerleşim tamam")
