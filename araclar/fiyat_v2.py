import sys, re, glob, os
k = sys.argv[1]

# yeni simgeleri sprite'a ekle
p = k + '/index.html'; s = open(p).read()
ek = ''
for n in ['map-2', 'ruler-2', 'armchair', 'fridge', 'pool', 'device-tv']:
    if f'id="i-{n}"' in s:
        continue
    svg = open(f'{k}/kaynak/ikon/{n}.svg').read()
    body = ''.join(re.findall(r'<path[^>]*/>', svg)[1:])
    ek += f'<symbol id="i-{n}" viewBox="0 0 24 24">{body}</symbol>'
s = s.replace('</svg>', ek + '</svg>', 1)

i = s.index('<section id="fiyat"'); j = s.index('</section>', i) + len('</section>')
haric = [('map-2', 'Arsa'), ('ruler-2', 'Mimari proje'), ('armchair', 'Mobilya'), ('fridge', 'Beyaz eşya'), ('pool', 'Peyzaj ve havuz'), ('device-tv', 'TV ve klima')]
lis = ''.join(f'<li><svg class="ik" aria-hidden="true"><use href="#i-{a}"/></svg>{b}</li>' for a, b in haric)
yeni = f'''<section id="fiyat" class="fiyat" aria-labelledby="fiyat-baslik">
  <div class="kap fiyat-ic">
    <figure class="plan">
      <svg viewBox="0 0 420 300" role="img" aria-label="Seçilen alana göre ölçekli ev planı">
        <defs>
          <pattern id="p-m" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M14 0H0v14" fill="none" stroke="var(--izgara-silik)" stroke-width="1"/></pattern>
          <pattern id="p-5m" width="70" height="70" patternUnits="userSpaceOnUse"><rect width="70" height="70" fill="url(#p-m)"/><path d="M70 0H0v70" fill="none" stroke="var(--cizgi)" stroke-width="1"/></pattern>
        </defs>
        <rect width="420" height="300" fill="url(#p-5m)"/>
        <g class="plan-ev">
          <rect id="plan-dis" x="0" y="0" width="0" height="0"/>
          <path id="plan-olcu" d=""/>
          <text id="plan-g" text-anchor="middle"></text>
          <text id="plan-d" text-anchor="middle"></text>
          <text id="plan-a" text-anchor="middle" dy=".35em"></text>
        </g>
        <g class="plan-olcek"><path d="M16 284h70M16 280v8M51 282v4M86 280v8"/><text x="16" y="275">0</text><text x="86" y="275" text-anchor="middle">5 m</text></g>
      </svg>
    </figure>
    <div class="hesap">
      <h2 id="fiyat-baslik">Kaç metrekare?</h2>
      <p class="birim" data-birim="40000"><b>40.000 TL/m²</b> anahtar teslim<span>Aralık 2026</span></p>
      <div class="cetvel">
        <input type="range" id="m2" min="60" max="340" step="5" value="120" aria-label="Kullanım alanı, metrekare">
        <div class="cetvel-olcek" aria-hidden="true"><span style="--v:100">100</span><span style="--v:150">150</span><span style="--v:200">200</span><span style="--v:250">250</span><span style="--v:300">300</span></div>
      </div>
      <output class="sonuc" for="m2" aria-live="polite"><span class="sonuc-m2"><b id="m2-deger">120</b> m²</span><span class="sonuc-tl">≈ <b id="tl-deger">4.800.000</b> TL</span><span class="kdv">KDV hariç</span></output>
      <a class="dugme dugme-ana" href="tel:+905455585588"><svg class="ik" aria-hidden="true"><use href="#i-phone"/></svg>Bu alan için ara</a>
      <h3>Fiyata dahil değil</h3>
      <ul class="haric">{lis}</ul>
    </div>
  </div>
</section>'''
s = s[:i] + yeni + s[j:]
open(p, 'w').write(s)

# CSS: eski koyu fiyat kuralları yerine açık, planlı sürüm
p = k + '/site.css'; s = open(p).read()
a = s.index('/* fiyat */') if '/* fiyat */' in s else None
L = s.split('\n')
L = [l for l in L if (not re.match(r'\s*\.(fiyat|tip|m2-etiket|cetvel|sonuc|kdv|hesap|birim|ornekler|haric|fiyat-sag)\b', l) or 'sss-ic' in l) and not l.startswith('  repeating-linear-gradient(90deg, var(--cizgi-koyu) 0 1px') and not l.startswith('  linear-gradient(var(--koyu-cizgi)')]
s = '\n'.join(L)
css = '''
/* fiyat: ölçekli plan + hesap */
.fiyat { padding: clamp(4rem, 9vw, 7rem) 0; border-top: 1px solid var(--cizgi); }
.fiyat-ic { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: clamp(2rem, 5vw, 5rem); align-items: center; }
.plan { margin: 0; background: var(--beyaz); border: 1.5px solid var(--murekkep); padding: clamp(.5rem, 1.5vw, 1rem); box-shadow: 0 1px 0 var(--golge-ince), 0 12px 22px -12px var(--golge-derin); }
.plan svg { display: block; width: 100%; height: auto; }
#plan-dis { fill: var(--beyaz); stroke: var(--murekkep); stroke-width: 5; transition: x .25s, y .25s, width .25s, height .25s; }
#plan-olcu { fill: none; stroke: var(--kopya); stroke-width: 1.2; }
.plan text { font: 600 12px var(--yazi); fill: var(--kopya); font-variant-numeric: tabular-nums; }
#plan-a { font-size: 20px; font-weight: 760; fill: var(--murekkep); }
.plan-olcek path { stroke: var(--murekkep); stroke-width: 1.5; fill: none; }
.plan-olcek text { fill: var(--murekkep); }
.hesap { display: grid; gap: 1rem; }
.birim { margin: 0; color: var(--gri); }
.birim b { color: var(--murekkep); font-size: 1.2rem; margin-right: .3rem; }
.birim span { margin-left: .6rem; font-size: .85rem; }
.cetvel { position: relative; padding-bottom: 1.5rem; }
.cetvel input { -webkit-appearance: none; appearance: none; width: 100%; height: 44px; margin: 0; cursor: pointer; background:
  repeating-linear-gradient(90deg, var(--cizgi-koyu) 0 1px, transparent 1px calc(100% / 56)) 0 100% / 100% 10px no-repeat,
  linear-gradient(var(--murekkep), var(--murekkep)) 0 100% / 100% 1.5px no-repeat; }
.cetvel input::-webkit-slider-runnable-track { height: 44px; background: transparent; }
.cetvel input::-moz-range-track { height: 44px; background: transparent; }
.cetvel input::-webkit-slider-thumb { -webkit-appearance: none; width: 4px; height: 44px; background: var(--kopya); border: 0; border-radius: 0; box-shadow: 0 0 0 6px var(--kopya-hale); }
.cetvel input::-moz-range-thumb { width: 4px; height: 44px; background: var(--kopya); border: 0; border-radius: 0; box-shadow: 0 0 0 6px var(--kopya-hale); }
.cetvel-olcek span { position: absolute; bottom: 0; left: calc((var(--v) - 60) / 280 * 100%); transform: translateX(-50%); font-size: .8rem; color: var(--gri); font-variant-numeric: tabular-nums; }
.cetvel-olcek span::before { content: ""; position: absolute; left: 50%; bottom: 1.3rem; width: 1.5px; height: 18px; background: var(--murekkep); }
.sonuc { display: flex; flex-wrap: wrap; align-items: baseline; gap: .4rem 1rem; font-variant-numeric: tabular-nums; }
.sonuc-m2 { color: var(--gri); }
.sonuc-m2 b { font-size: 1.6rem; color: var(--murekkep); }
.sonuc-tl { font-size: clamp(2.2rem, 4.4vw, 3.6rem); font-weight: 760; font-stretch: 112%; font-variation-settings: "wdth" 112; letter-spacing: -0.02em; line-height: 1; }
.kdv { font-size: .9rem; font-weight: 650; color: var(--gri); }
.hesap .dugme-ana { justify-self: start; }
.hesap h3 { font-size: .95rem; color: var(--gri); font-weight: 600; margin-top: .5rem; }
.haric { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .5rem; }
.haric li { display: flex; align-items: center; gap: .45rem; padding: .5rem .6rem; border: 1px solid var(--cizgi); background: var(--beyaz); font-size: .9rem; font-weight: 560; }
.haric .ik { color: var(--gri); }
'''
a = '/* süreç */' if '/* süreç */' in s else '/* projeler */'
assert a in s
s = s.replace(a, css + '\n' + a, 1)
s = s.replace('  .fiyat-ic, .sss-ic, .iletisim-ic { grid-template-columns: 1fr; }', '  .fiyat-ic, .sss-ic, .iletisim-ic { grid-template-columns: minmax(0, 1fr); }')
mob = '  .alan-cift { grid-template-columns: minmax(0, 1fr); }'
s = s.replace(mob, mob + '\n  .haric { grid-template-columns: repeat(2, minmax(0, 1fr)); }', 1)
open(p, 'w').write(s)

# JS: plan çizimi
p = k + '/app.js'; s = open(p).read()
a = "    m2.setAttribute('aria-valuetext', `${m2.value} metrekare, yaklaşık ${tl(m2.value * birim)} lira`);\n  };"
b = """    m2.setAttribute('aria-valuetext', `${m2.value} metrekare, yaklaşık ${tl(m2.value * birim)} lira`);
    // ölçekli plan: 1 m = 14 birim, en-boy oranı 1,6
    const A = Number(m2.value), g = Math.sqrt(A * 1.6), d = A / g, P = 14;
    const w = g * P, h = d * P, x = (420 - w) / 2, y = (300 - h) / 2 - 6;
    const r = $('#plan-dis'); r.setAttribute('x', x); r.setAttribute('y', y); r.setAttribute('width', w); r.setAttribute('height', h);
    $('#plan-olcu').setAttribute('d', `M${x} ${y - 14}h${w}M${x} ${y - 18}v8M${x + w} ${y - 18}v8M${x - 14} ${y}v${h}M${x - 18} ${y}h8M${x - 18} ${y + h}h8`);
    const m = n => n.toFixed(1).replace('.', ',') + ' m';
    const tg = $('#plan-g'); tg.setAttribute('x', x + w / 2); tg.setAttribute('y', y - 20); tg.textContent = m(g);
    const td = $('#plan-d'); td.setAttribute('transform', `translate(${x - 20} ${y + h / 2}) rotate(-90)`); td.textContent = m(d);
    const ta = $('#plan-a'); ta.setAttribute('x', x + w / 2); ta.setAttribute('y', y + h / 2); ta.textContent = A + ' m²';
  };"""
assert s.count(a) == 1
s = s.replace(a, b)
open(p, 'w').write(s)
print('ok')
