import sys, re, subprocess
k = sys.argv[1]
S = '/private/tmp/claude-501/s/444655601324'

# çizim parçasını katman sırası (--i) ile yeniden üret
g = open(k + '/araclar/kesit_svg.py').read()
sira = "['tas', 'osb', 'yun', 'celik', 'ic']"
g = g.replace("""svg.append(f'<g class="katman" data-k="{k}">' + ''.join(g) + '</g>')""",
              """svg.append(f'<g class="katman" data-k="{k}" style="--i:{SIRA.index(k)}">' + ''.join(g) + '</g>')""")
g = g.replace("""svg.append(f'<g class="rozet" data-k="{k}" aria-hidden="true">""",
              """svg.append(f'<g class="rozet" data-k="{k}" style="--i:{SIRA.index(k)}" aria-hidden="true">""")
g = g.replace('svg = []', 'SIRA = ' + sira + '\nsvg = []', 1)
open(k + '/araclar/kesit_svg.py', 'w').write(g)
subprocess.run(['python3', '-I', k + '/araclar/kesit_svg.py', S + '/kesit.svgpart'], check=True)
parca = open(S + '/kesit.svgpart').read()

p = k + '/index.html'; s = open(p).read()
i = s.index('<section id="kesit"')
j = s.index('</section>', i) + len('</section>')
eski = s[i:j]
title = re.search(r'<title id="cizim-t">.*?</title>', eski).group(0)
ad = [('tas', 'Doğal taş panel'), ('osb', 'OSB levha'), ('yun', 'Taş yünü'), ('celik', 'Hafif çelik profil'), ('ic', 'İç yüzey')]
anahtar = ''.join(f'<li><i style="--r:var(--m-{a})"></i>{n}</li>' for a, n in ad)
yeni = f'''<section id="kesit" class="kesit" aria-labelledby="kesit-baslik">
  <div class="kap">
    <h2 id="kesit-baslik">Duvarın içinde ne var?</h2>
  </div>
  <figure class="cizim kap kapali">
    <svg viewBox="8 14 614 344" role="img" aria-labelledby="cizim-t">
      {title}
      <defs>
        <pattern id="k-tas" width="46" height="34" patternUnits="userSpaceOnUse"><path d="M1 1l17 1-2 13-15-1zM20 2l24-1 1 11-23 3zM1 17l13 1 3 15H1zM18 16l12-1 2 17-15 1zM33 14l12-1v20l-11 1z" fill="none" stroke="#8C7854" stroke-width="1.1" stroke-linejoin="round"/></pattern>
        <pattern id="k-osb" width="14" height="12" patternUnits="userSpaceOnUse"><path d="M1 3l5 1.5M8 2l5-1M2 8l4-2M8 9l5 1.5" stroke="#9A7A41" stroke-width="1"/></pattern>
        <pattern id="k-yun" width="24" height="12" patternUnits="userSpaceOnUse"><path d="M0 6c3 0 3-5 6-5s3 10 6 10 3-10 6-10 3 5 6 5" fill="none" stroke="#8A7330" stroke-width="1.1"/></pattern>
      </defs>
{parca}
    </svg>
    <ol class="katman-anahtar" aria-label="Dıştan içe katmanlar">{anahtar}</ol>
  </figure>
</section>'''
s = s[:i] + yeni + s[j:]
open(p, 'w').write(s)

# CSS: eski kesit kuralları yerine sade, göstererek anlatan sürüm
p = k + '/site.css'; s = open(p).read()
a = s.index('/* kesit */'); b = s.index('\n.katmanlar button[aria-pressed="true"]::before')
b = s.index('\n', b + 1)
css = '''/* kesit */
.kesit { padding: clamp(4rem, 9vw, 7rem) 0; }
.cizim { margin-top: 2rem; max-width: 1040px; background: var(--beyaz); border: 1.5px solid var(--murekkep); padding: clamp(.75rem, 3vw, 2.5rem); box-shadow: 0 28px 50px -30px var(--golge-derin); }
.cizim svg { width: 100%; height: auto; overflow: visible; }
.cizim text { font: 600 14px var(--yazi); fill: var(--murekkep); }
.cizim .yon { font-size: 16px; font-weight: 600; fill: var(--gri); }
.rozet circle { fill: var(--beyaz); stroke: var(--murekkep); stroke-width: 2; }
.rozet text { font-size: 18px; font-weight: 700; }
.katman, .rozet { transition: transform 1s cubic-bezier(.2, .8, .2, 1); transition-delay: calc(var(--i) * 70ms); }
.cizim.kapali .katman, .cizim.kapali .rozet { transform: translate(calc(var(--i) * -13px), calc(var(--i) * 9px)); }
.katman-anahtar { list-style: none; margin: 1.25rem 0 0; padding: 0; counter-reset: k; display: flex; flex-wrap: wrap; gap: .6rem 1.6rem; }
.katman-anahtar li { counter-increment: k; display: flex; align-items: center; gap: .5rem; font-weight: 600; }
.katman-anahtar li::before { content: counter(k); width: 1.6rem; height: 1.6rem; display: grid; place-items: center; border: 2px solid var(--murekkep); border-radius: 50%; font-size: .8rem; }
.katman-anahtar i { width: 1.1rem; height: 1.1rem; background: var(--r); border: 1px solid var(--murekkep); }'''
s = s[:a] + css + s[b:]
s = '\n'.join(l for l in s.split('\n') if not re.match(r'\s+\.(katmanlar|kesit-ic)', l) or 'fiyat-ic' in l)
s = s.replace('  .kesit-ic, .fiyat-ic, .sss-ic, .iletisim-ic { grid-template-columns: 1fr; }', '  .fiyat-ic, .sss-ic, .iletisim-ic { grid-template-columns: 1fr; }')
s = s.replace('  .cizim { padding: .5rem; }', '  .cizim { padding: .5rem .5rem .9rem; }\n  .katman-anahtar { gap: .45rem 1rem; font-size: .92rem; padding: 0 .25rem; }')
open(p, 'w').write(s)

# JS: seçim kodu yerine ekrana girince katmanların ayrılması
p = k + '/app.js'; s = open(p).read()
a = s.index('  // Duvar kesiti'); b = s.index('  // Kaydırmalı giriş filmi')
s = s[:a] + '''  // Duvar kesiti: ekrana girince katmanlar dıştan içe ayrılır
  const cizim = $('.cizim');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { cizim.classList.remove('kapali'); io.disconnect(); } }, { threshold: .45 });
    io.observe(cizim);
  } else cizim.classList.remove('kapali');

''' + s[b:]
open(p, 'w').write(s)
print('ok')
