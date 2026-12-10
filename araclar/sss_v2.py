import sys, re, json, html as H
k = sys.argv[1]
p = k + '/index.html'; s = open(p).read()
i = s.index('<section id="sss"'); j = s.index('</section>', i) + len('</section>')
yeni = '''<section id="sss" class="sss" aria-labelledby="sss-baslik">
  <div class="kap sss-ic">
    <h2 id="sss-baslik">Sık sorulanlar</h2>
    <div class="sorular">
      <details open>
        <summary>Hafif çelik ev prefabrik mi?</summary>
        <div class="yanit"><p>Hayır. Arsanıza özel çizilir, çelik iskelet şantiyede kurulur ve katman katman kapatılır.</p><a class="yanit-bag" href="#kesit"><svg class="ik" aria-hidden="true"><use href="#i-ruler-2"/></svg>Duvarın içi</a></div>
      </details>
      <details>
        <summary>Çelik ev kaç günde biter?</summary>
        <div class="yanit"><p>Villa inşaatı 60 gün. Tasarım bundan önce, görüşmede netleşir.</p><ol class="sure" aria-label="Süreç"><li>Tasarım</li><li class="uzun">İnşaat, 60 gün</li><li>Anahtar</li></ol></div>
      </details>
      <details>
        <summary>Arsam Denizli dışında, olur mu?</summary>
        <div class="yanit"><p>Olur. Denizli merkezliyiz, Türkiye geneli çalışıyoruz; ev sizin arsanıza yapılır.</p></div>
      </details>
      <details>
        <summary>Mesaj mı, arama mı?</summary>
        <div class="yanit"><p>Arama. Mesajlara geç dönebiliyoruz.</p><a class="dugme dugme-ana" href="tel:+905455585588"><svg class="ik" aria-hidden="true"><use href="#i-phone"/></svg>0545 558 55 88</a></div>
      </details>
    </div>
  </div>
</section>'''
s = s[:i] + yeni + s[j:]
# Google soru-cevap verisini görünen metinle eşitle
m = re.search(r'(<script type="application/ld\+json">)(.*?)(</script>)', s, re.S)
d = json.loads(m.group(2))
qa = re.findall(r'<summary>(.*?)</summary>\s*<div class="yanit"><p>(.*?)</p>', yeni, re.S)
d['@graph'][1]['mainEntity'] = [{"@type": "Question", "name": H.unescape(q), "acceptedAnswer": {"@type": "Answer", "text": H.unescape(a)}} for q, a in qa]
s = s[:m.start(2)] + '\n' + json.dumps(d, ensure_ascii=False) + '\n' + s[m.end(2):]
open(p, 'w').write(s)

p = k + '/site.css'; s = open(p).read()
a = '.sorular details p { margin: 0 0 1.25rem; color: var(--gri); max-width: 62ch; }'
b = '''.yanit { display: flex; flex-wrap: wrap; align-items: center; gap: .75rem 1.25rem; padding: 0 0 1.25rem; }
.yanit p { margin: 0; color: var(--gri); max-width: 46ch; }
.yanit-bag { display: inline-flex; align-items: center; gap: .45rem; min-height: 44px; font-weight: 640; color: var(--kopya); text-underline-offset: 4px; }
.sure { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: 1fr 3fr 1fr; width: min(100%, 26rem); font-size: .85rem; font-weight: 620; }
.sure li { padding: .45rem .5rem; border: 1.5px solid var(--murekkep); border-right: 0; text-align: center; background: var(--beyaz); }
.sure li:last-child { border-right: 1.5px solid var(--murekkep); }
.sure .uzun { background: var(--kopya); border-color: var(--kopya); color: var(--yazi-ters); }'''
assert s.count(a) == 1
s = s.replace(a, b)
open(p, 'w').write(s)
print('ok', len(qa))
