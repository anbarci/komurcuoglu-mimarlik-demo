import sys
p = sys.argv[1] + '/index.html'
s = open(p).read()

# eski giriş + eski "60 gün" bölümü çıkar, yerine kaydırmalı film + künye şeridi
i = s.index('<section class="giris"')
j = s.index('</section>', i) + len('</section>')
film = '''<section id="surec" class="film" aria-labelledby="giris-baslik">
  <div class="film-sahne" data-asama="5">
    <div class="film-kareler">
      <img class="kare" data-a="1" src="img/asama-5-bitmis.webp" alt="" width="1600" height="900" fetchpriority="high">
      <div class="kare pafta" data-a="1" aria-hidden="true"></div>
      <img class="kare" data-a="2" src="img/asama-2-temel.webp" alt="Zeytinlikler arasında düzlenmiş arsa ve dökülmüş beton temel" width="1600" height="900" loading="lazy">
      <img class="kare" data-a="3" src="img/asama-3-iskelet.webp" alt="Temel üzerinde kurulmuş galvaniz hafif çelik iskelet ve istiflenmiş profiller" width="1600" height="900" loading="lazy">
      <img class="kare" data-a="4" src="img/asama-4-yalitim.webp" alt="OSB levha, taş yünü ve başlamış taş kaplamayla iskeleli ev" width="1600" height="900" loading="lazy">
      <img class="kare" data-a="5" src="img/asama-5-bitmis.webp" alt="Doğal taş, beyaz sıva ve geniş camlı, tamamlanmış tek katlı hafif çelik ev" width="1600" height="900">
    </div>
    <div class="film-yazi">
      <h1 id="giris-baslik">Denizli’de hafif çelik ev. Önce tasarım, sonra 60 günde anahtar.</h1>
      <p class="giris-alt">Arsanıza özel plan, açık m² fiyatı, kuru montajla yükselen çelik iskelet.</p>
      <div class="giris-eylem">
        <a class="dugme dugme-ana" href="tel:+905455585588"><svg class="ik" aria-hidden="true"><use href="#i-phone"/></svg>Hemen ara</a>
        <a class="metin-bag" href="#fiyat">Bütçenizi hesaplayın</a>
      </div>
    </div>
    <div class="film-adim" aria-hidden="true">
      <ol class="film-cubuk"><li></li><li></li><li></li><li></li><li></li></ol>
      <p><b id="film-ad">Anahtar teslim</b><span id="film-cumle">Doğal taş cephe, pencere ve çatı biter; ev size teslim edilir.</span></p>
    </div>
    <p class="film-not">Yapay zekâ ile üretilmiş temsili görsel. Aşağı kaydırın, ev adım adım yükselsin.</p>
  </div>
  <ol class="film-adimlar" aria-label="Çizimden anahtara beş adım">
    <li data-a="1"><b>Tasarım</b> <span>Arsanız, ihtiyacınız ve bütçeniz konuşulur; plan, cephe ve 3D görseller hazırlanır.</span></li>
    <li data-a="2"><b>Temel</b> <span>Arsa düzlenir, ev projeye göre hazırlanan temelin üzerine oturur.</span></li>
    <li data-a="3"><b>Çelik iskelet</b> <span>Galvaniz hafif çelik taşıyıcı sistem kuru montajla yükselir.</span></li>
    <li data-a="4"><b>Yalıtım ve kaplama</b> <span>OSB levha ve taş yünü duvarı kapatır, taş kaplama başlar.</span></li>
    <li data-a="5"><b>Anahtar teslim</b> <span>Doğal taş cephe, pencere ve çatı biter; ev size teslim edilir.</span></li>
  </ol>
</section>

<section class="kunye-serit" aria-label="Proje künyesi">
  <dl class="antet kap">
    <div><dt>Çizen ve uygulayan</dt><dd>Mehmet Kömürcüoğlu</dd></div>
    <div><dt>Villa birim fiyatı</dt><dd>40.000 TL/m², KDV hariç</dd></div>
    <div><dt>Villa inşaat süresi</dt><dd>60 gün, anahtar teslim</dd></div>
    <div><dt>Hizmet alanı</dt><dd>Denizli merkezli, Türkiye geneli</dd></div>
  </dl>
  <p class="kap kunye-not"><svg class="ik" aria-hidden="true"><use href="#i-map-pin"/></svg>Aralık 2026, şantiyeden: Denizli Göveçlik’te 340 m² çelik ev. <a class="dugme dugme-cizgi" href="https://www.instagram.com/komurcuoglu_mimarlik/" rel="noopener" target="_blank"><svg class="ik" aria-hidden="true"><use href="#i-brand-instagram"/></svg>Şantiye videoları</a></p>
</section>'''
s = s[:i] + film + s[j:]

i = s.index('<section id="surec" class="surec"')
j = s.index('</section>', i) + len('</section>')
s = s[:i].rstrip() + '\n' + s[j:]
s = s.replace('<link rel="preload" as="image" href="img/avlu-havuz.webp" fetchpriority="high">', '<link rel="preload" as="image" href="img/asama-5-bitmis.webp" fetchpriority="high">')
s = s.replace('<li><a href="#surec">60 gün</a></li>', '<li><a href="#surec">Süreç</a></li>')
open(p, 'w').write(s)
print('ok', s.count('id="surec"'))
