import sys, re

CX, CY = 0.62, 0.42           # derinlik yönü (sağ-yukarı)
OX, OY = 24, 318               # ön-alt-sol köşe
H = 210
GAP = 18

def P(x, y, d):
    return (round(OX + x + d * CX, 1), round(OY - y - d * CY, 1))

def poly(pts, **a):
    s = ' '.join(f'{x},{y}' for x, y in pts)
    at = ' '.join(f'{k.replace("_", "-")}="{v}"' for k, v in a.items())
    return f'<polygon points="{s}" {at}/>'

def kutu(x0, x1, d0, d1, y0, y1, on, ust, yan, desen=None):
    on_p = [P(x0, y0, d0), P(x1, y0, d0), P(x1, y1, d0), P(x0, y1, d0)]
    ust_p = [P(x0, y1, d0), P(x1, y1, d0), P(x1, y1, d1), P(x0, y1, d1)]
    yan_p = [P(x1, y0, d0), P(x1, y0, d1), P(x1, y1, d1), P(x1, y1, d0)]
    o = [poly(ust_p, fill=ust, stroke='#1C2124', stroke_width='1', stroke_linejoin='round'),
         poly(yan_p, fill=yan, stroke='#1C2124', stroke_width='1', stroke_linejoin='round'),
         poly(on_p, fill=on, stroke='#1C2124', stroke_width='1', stroke_linejoin='round')]
    if desen:
        o.append(poly(on_p, fill=f'url(#{desen})', stroke='none'))
    return o

# dıştan içe: (anahtar, kalınlık, genişlik, ön, üst, yan, desen)
K = [
    ('tas',   16, 118, '#D3C2A0', '#E6DAC3', '#B3A07C', 'k-tas'),
    ('osb',    7, 196, '#D8B474', '#EBD3A2', '#B8934F', 'k-osb'),
    ('yun',   28, 280, '#CDB45C', '#E2CF89', '#A88F3E', 'k-yun'),
    ('celik', 34, 392, None, None, None, None),
    ('ic',     9, 470, '#F3F2EE', '#FBFBF8', '#CFD0CB', None),
]

d = 0
parca = []
for k, t, w, on, ust, yan, des in K:
    parca.append((k, d, t, w, on, ust, yan, des))
    d += t + GAP

cikti = []
rozet = {}
onceki_w = 0
for k, d0, t, w, on, ust, yan, des in reversed(parca):
    g = []
    if k == 'celik':
        # iki ray + dikmeler
        g += kutu(0, w, d0, d0 + t, H - 9, H, '#B9C1C5', '#D7DCDE', '#949DA2')
        xs = list(range(16, w - 10, 64))
        for x in reversed(xs):
            g += kutu(x, x + 11, d0, d0 + t, 9, H - 9, '#AEB7BC', '#D0D6D9', '#8C969B')
            g.append('<path d="M{0},{1} L{2},{3}" stroke="#7E888D" stroke-width="1"/>'.format(*P(x + 5.5, 12, d0), *P(x + 5.5, H - 12, d0)))
        g += kutu(0, w, d0, d0 + t, 0, 9, '#B9C1C5', '#D7DCDE', '#949DA2')
        sec = min(xs, key=lambda x: abs(x - (280 + w) / 2))
        rozet[k] = P(sec + 5.5, H * 0.52, d0)
    else:
        g += kutu(0, w, d0, d0 + t, 0, H, on, ust, yan, des)
    cikti.append((k, g))

ws = {k: w for k, _, _, w, *_ in parca}
ds = {k: d0 for k, d0, *_ in parca}
sira = [p[0] for p in parca]
for i, k in enumerate(sira):
    if k in rozet:
        continue
    sol = ws[sira[i - 1]] if i else 0
    x = (sol + ws[k]) / 2 + (8 if i else 0)
    rozet[k] = P(x, H * 0.52, ds[k])

SIRA = ['tas', 'osb', 'yun', 'celik', 'ic']
svg = []
for k, g in cikti:
    svg.append(f'<g class="katman" data-k="{k}" style="--i:{SIRA.index(k)}">' + ''.join(g) + '</g>')
for i, k in enumerate(sira, 1):
    x, y = rozet[k]
    svg.append(f'<g class="rozet" data-k="{k}" style="--i:{SIRA.index(k)}" aria-hidden="true"><circle cx="{x}" cy="{y}" r="18"/><text x="{x}" y="{y}" dy=".35em" text-anchor="middle">{i}</text></g>')

dx, dy = P(0, H + 14, 0)
ix, iy = P(ws['ic'], H + 14, d - GAP)
svg.append(f'<text class="yon" x="{OX}" y="{OY + 28}">Dış cephe</text>')
svg.append(f'<text class="yon" x="{ix}" y="{iy}" text-anchor="end">İç mekân</text>')

open(sys.argv[1], 'w').write('\n'.join(svg))
print(P(ws['ic'], 0, d), P(0, H, d), d)
