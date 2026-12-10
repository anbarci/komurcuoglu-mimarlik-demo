import sys, re
p = sys.argv[1] + '/site.css'
L = open(p).read().split('\n')
sil = re.compile(r'^\s*\.(giris(?!-alt|-eylem|-p)|giris-gorsel|giris-yazi|ev\b|ev-asama|ev:|ev |adimlar|yukselis|surec)')
L = [l for l in L if not sil.match(l)]
s = '\n'.join(L)
s = s.replace('.giris-alt { margin: 0; font-size: clamp(1.06rem, 1.3vw, 1.25rem); max-width: 40ch; color: var(--gri); }',
              '.giris-alt { margin: 0; font-size: clamp(1.06rem, 1.3vw, 1.25rem); max-width: 40ch; }')
s = s.replace('.antet { margin: .75rem 0 0; display: grid; grid-template-columns: 1fr 1fr;',
              '.antet { margin: 0 auto; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr));')
s = s.replace('.antet div:nth-child(2n) { border-right: 0; }\n.antet div:nth-last-child(-n + 2) { border-bottom: 0; }',
              '.antet div { border-bottom: 0; }\n.antet div:last-child { border-right: 0; }')
film = '''/* kaydırmalı giriş filmi */
.film { position: relative; background: var(--murekkep); }
.film-sahne { position: sticky; top: var(--ust); height: calc(100svh - var(--ust)); overflow: hidden; color: var(--yazi-ters); }
.film-kareler, .film-kareler .kare { position: absolute; inset: 0; width: 100%; height: 100%; }
.film-kareler img { object-fit: cover; object-position: 55% 60%; opacity: 0; transition: opacity .7s ease; }
.film-kareler img[data-a="1"] { filter: grayscale(1) contrast(1.3) brightness(1.05); }
.pafta { opacity: 0; transition: opacity .7s ease; mix-blend-mode: multiply; background:
  repeating-linear-gradient(0deg, transparent 0 39px, rgba(255, 255, 255, .22) 39px 40px),
  repeating-linear-gradient(90deg, transparent 0 39px, rgba(255, 255, 255, .22) 39px 40px), var(--kopya); }
.film-sahne[data-asama="1"] .kare[data-a="1"], .film-sahne[data-asama="2"] .kare[data-a="2"], .film-sahne[data-asama="3"] .kare[data-a="3"],
.film-sahne[data-asama="4"] .kare[data-a="4"], .film-sahne[data-asama="5"] .kare[data-a="5"] { opacity: 1; }
.film-sahne::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(90deg, rgba(20, 24, 26, .82) 0, rgba(20, 24, 26, .55) 38%, rgba(20, 24, 26, 0) 66%), linear-gradient(0deg, rgba(20, 24, 26, .6) 0, rgba(20, 24, 26, 0) 32%); }
.film-yazi { position: absolute; z-index: 1; left: max(var(--kenar), calc((100vw - 1280px) / 2)); top: 50%; translate: 0 -55%; width: min(36rem, 46vw); display: grid; gap: 1.1rem; }
.film-yazi h1 { font-size: clamp(2.1rem, 3.6vw, 3.6rem); font-weight: 760; font-stretch: 112%; font-variation-settings: "wdth" 112; text-wrap: balance; }
.giris-eylem { display: flex; flex-wrap: wrap; align-items: center; gap: .75rem 1.5rem; }
.metin-bag { color: inherit; font-weight: 600; text-underline-offset: 5px; text-decoration-thickness: 2px; min-height: 44px; display: inline-flex; align-items: center; }
.film-adim { position: absolute; z-index: 1; right: max(var(--kenar), calc((100vw - 1280px) / 2)); bottom: clamp(1.5rem, 5vh, 3rem); width: min(24rem, 34vw); background: rgba(20, 24, 26, .72); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); padding: 1rem 1.1rem; border-radius: 2px; }
.film-adim p { margin: .75rem 0 0; display: grid; gap: .2rem; font-size: .95rem; color: var(--koyu-metin); }
.film-adim b { font-size: 1.2rem; color: var(--yazi-ters); }
.film-cubuk { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; }
.film-cubuk li { height: 4px; background: rgba(255, 255, 255, .25); transition: background .3s; }
.film-cubuk li.dolu { background: var(--kopya-acik); }
.film-not { position: absolute; z-index: 1; left: max(var(--kenar), calc((100vw - 1280px) / 2)); bottom: clamp(1rem, 3vh, 1.5rem); margin: 0; font-size: .82rem; color: var(--koyu-yumusak); }
.film-adimlar { list-style: none; margin: calc(-100svh + var(--ust)) 0 0; padding: 0; position: relative; pointer-events: none; }
.film-adimlar li { height: 62svh; }
.film-adimlar li:first-child { height: calc(100svh - var(--ust)); }
.film-adimlar li > * { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.kunye-serit { padding: clamp(1.5rem, 3vw, 2.5rem) 0; border-bottom: 1px solid var(--cizgi); }
.kunye-not { margin-top: 1rem; display: flex; flex-wrap: wrap; align-items: center; gap: .6rem 1rem; font-weight: 520; }
.kunye-not .dugme { min-height: 44px; padding: .5rem 1rem; }'''
a = '/* kesit */'
assert s.count(a) == 1
s = s.replace(a, film + '\n\n' + a)
mob = '  .alan-cift { grid-template-columns: minmax(0, 1fr); }'
assert s.count(mob) == 1
s = s.replace(mob, mob + '''
  .film-sahne::after { background: linear-gradient(0deg, rgba(20, 24, 26, .9) 0, rgba(20, 24, 26, .7) 45%, rgba(20, 24, 26, .1) 75%); }
  .film-yazi { top: auto; bottom: 5.5rem; translate: none; width: auto; right: var(--kenar); gap: .8rem; }
  .film-yazi h1 { font-size: clamp(1.75rem, 7.4vw, 2.3rem); }
  .film-adim { top: 1rem; bottom: auto; left: var(--kenar); right: var(--kenar); width: auto; padding: .7rem .85rem; }
  .film-adim p { margin-top: .5rem; font-size: .88rem; }
  .film-adim b { font-size: 1.05rem; }
  .film-not { bottom: 1rem; font-size: .76rem; }
  .antet { grid-template-columns: 1fr 1fr; }
  .antet div { border-bottom: 1px solid var(--murekkep); }
  .antet div:nth-child(2n) { border-right: 0; }
  .antet div:nth-last-child(-n + 2) { border-bottom: 0; }''')
tab = '  .kesit-ic, .fiyat-ic, .sss-ic, .iletisim-ic { grid-template-columns: 1fr; }'
assert s.count(tab) == 1
s = s.replace(tab, tab + '\n  .film-yazi { width: min(34rem, 60vw); }\n  .film-adim { width: min(20rem, 36vw); }')
open(p, 'w').write(s)
print('ok')
