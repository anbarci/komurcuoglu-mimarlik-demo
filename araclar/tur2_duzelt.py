import sys
k = sys.argv[1]

p = k + '/site.css'; s = open(p).read()
R = [
    ('.galeri li:nth-child(6n + 1):not([hidden]) { grid-row: span 2; }', '.galeri li.buyuk { grid-row: span 2; }'),
    ('.galeri li:nth-child(6n + 1) .kare img { aspect-ratio: auto; }', '.galeri li.buyuk .kare img { aspect-ratio: auto; }'),
    ('  .galeri li:nth-child(6n + 1):not([hidden]) { grid-row: auto; }\n  .galeri li:nth-child(6n + 1) .kare img { aspect-ratio: 4 / 3.4; }',
     '  .galeri li.buyuk { grid-row: auto; }\n  .galeri li.buyuk .kare img { aspect-ratio: 4 / 3.4; }\n  .galeri li.tek-son { grid-column: span 2; }\n  .galeri li.tek-son .kare img { aspect-ratio: 16 / 10; }'),
    ('.galeri p strong { color: var(--murekkep); font-weight: 620; margin-right: .35rem; }',
     '.galeri p strong { display: block; color: var(--murekkep); font-weight: 620; }'),
    ('  .film-liste, .film-ipucu { display: none; }', '  .film-liste { display: none; }\n  .film-ipucu { order: 9; }'),
]
for a, b in R:
    assert s.count(a) == 1, a
    s = s.replace(a, b)
open(p, 'w').write(s)

p = k + '/app.js'; s = open(p).read()
R = [
    ("  m2.addEventListener('input', () => { hesapla(); $('#f-m2').value = m2.value; });",
     "  m2.addEventListener('input', () => { hesapla(); $('#f-m2').value = m2.value; });\n  $('#f-m2').value = m2.value;"),
    ("  galeri.classList.add('kisa');\n",
     """  galeri.classList.add('kisa');
  // 3 sütunda son satır boş kalmasın: gerekirse ilk görünenler 2 satır kaplar; 2 sütunda tek kalan son kare tam genişlik.
  const duzenle = () => {
    const gor = $$('li', galeri).filter(li => !li.hidden && !(galeri.classList.contains('kisa') && li.classList.contains('fazla')));
    $$('li', galeri).forEach(li => li.classList.remove('buyuk', 'tek-son'));
    const n = gor.length, buyuk = (3 - n % 3) % 3;
    gor.slice(0, buyuk).forEach(li => li.classList.add('buyuk'));
    if (n % 2) gor[n - 1].classList.add('tek-son');
  };
  duzenle();
"""),
    ("  tumu.addEventListener('click', () => { acildi = true; galeri.classList.remove('kisa'); tumu.hidden = true; });",
     "  tumu.addEventListener('click', () => { acildi = true; galeri.classList.remove('kisa'); tumu.hidden = true; duzenle(); });"),
    ("    tumu.hidden = !kisa;\n  }));", "    tumu.hidden = !kisa;\n    duzenle();\n  }));"),
]
for a, b in R:
    assert s.count(a) == 1, a
    s = s.replace(a, b)
open(p, 'w').write(s)
print('ok')
