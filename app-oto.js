(() => {
  const $ = (s, k = document) => k.querySelector(s);
  const $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const TEL = '905455585588';
  const tl = n => Math.round(n).toLocaleString('tr-TR');

  // Duvar filmi: ekrana girince bir kez oynar, son karede (taş kaplı duvar) kalır
  const duvar = $('.duvar-video');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) duvar.addEventListener('loadeddata', () => { duvar.currentTime = duvar.duration; }, { once: true });
  else new IntersectionObserver((e, o) => {
    if (!e[0].isIntersecting) return;
    o.disconnect();
    duvar.play().catch(() => {
      duvar.poster = 'img/duvar-son.jpg';
      ['touchend', 'click'].forEach(t => addEventListener(t, () => duvar.play().catch(() => {}), { once: true, passive: true }));
    });
  }, { threshold: .5 }).observe(duvar);

  // Giriş filmi: sayfa açılınca çizim görünür, video hazır olunca bir kez oynar ve bitmiş evde kalır.
  const sahne = $('.film-sahne');
  const liste = $$('.film-liste li');
  const video = $('.film-video');
  const sinir = [3.5, 10.5, 17];
  const CIZIM = 1.2;
  const asamaGoster = n => {
    if (sahne.dataset.asama === String(n)) return;
    sahne.dataset.asama = n;
    liste.forEach((li, i) => { li.classList.toggle('aktif', i === n - 1); li.classList.toggle('gecti', i < n - 1); i === n - 1 ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current'); });
  };
  const bitir = () => { asamaGoster(5); sahne.style.setProperty('--p', 1); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) bitir();
  else {
    asamaGoster(1);
    const acilis = performance.now();
    const kare = () => {
      const sure = video.duration || 1;
      asamaGoster(2 + sinir.filter(x => video.currentTime >= x).length);
      sahne.style.setProperty('--p', (video.currentTime / sure).toFixed(3));
      if (!video.ended) requestAnimationFrame(kare);
    };
    const basla = () => { sahne.classList.add('video-hazir'); video.playbackRate = 4; requestAnimationFrame(kare); };
    // iOS Safari veriyi ancak play() çağrılınca indirir: hemen oynat-durdur ile ısıt, çizim süresi dolunca baştan oynat
    const dokununca = () => { video.currentTime = 0; video.play().then(basla).catch(() => {}); };
    video.addEventListener('ended', bitir);
    video.defaultPlaybackRate = video.playbackRate = 4;
    video.src = video.dataset.buyuk;
    video.play().then(() => {
      video.pause();
      setTimeout(() => { video.currentTime = 0; video.play().then(basla).catch(bitir); }, Math.max(0, CIZIM * 1000 - (performance.now() - acilis)));
    }).catch(() => {
      // düşük güç modu gibi otomatik oynatma kapalıysa bitmiş ev görünür, ilk dokunuşta film oynar
      bitir();
      ['touchend', 'click'].forEach(t => addEventListener(t, dokununca, { once: true, passive: true }));
    });
  }

  // Bütçe cetveli
  const m2 = $('#m2');
  const hesapla = () => {
    const birim = Number($('.birim').dataset.birim);
    $('#m2-deger').textContent = m2.value;
    $('#tl-deger').textContent = tl(m2.value * birim);
    m2.setAttribute('aria-valuetext', `${m2.value} metrekare, yaklaşık ${tl(m2.value * birim)} lira`);
    // ölçekli plan: 1 m = 14 birim, en-boy oranı 1,6
    const A = Number(m2.value), g = Math.sqrt(A * 1.6), d = A / g, P = 14;
    const w = g * P, h = d * P, x = (420 - w) / 2, y = (300 - h) / 2 - 6;
    const r = $('#plan-dis'); r.setAttribute('x', x); r.setAttribute('y', y); r.setAttribute('width', w); r.setAttribute('height', h);
    $('#plan-olcu').setAttribute('d', `M${x} ${y - 14}h${w}M${x} ${y - 18}v8M${x + w} ${y - 18}v8M${x - 14} ${y}v${h}M${x - 18} ${y}h8M${x - 18} ${y + h}h8`);
    const m = n => n.toFixed(1).replace('.', ',') + ' m';
    const tg = $('#plan-g'); tg.setAttribute('x', x + w / 2); tg.setAttribute('y', y - 20); tg.textContent = m(g);
    const td = $('#plan-d'); td.setAttribute('transform', `translate(${x - 20} ${y + h / 2}) rotate(-90)`); td.textContent = m(d);
    const ta = $('#plan-a'); ta.setAttribute('x', x + w / 2); ta.setAttribute('y', y + h / 2); ta.textContent = A + ' m²';
  };
  m2.addEventListener('input', () => { hesapla(); $('#f-m2').value = m2.value; });
  $('#f-m2').value = m2.value;
  hesapla();

  // Projeler: sekme projeyi, küçük görsel ana görseli seçer; ana görsel tam ekran açılır
  const ana = $('#proje-ana');
  const kucukler = () => $$('.proje-kucuk li:not([hidden]) button');
  const anaYap = btn => {
    $$('.proje-kucuk button').forEach(x => x.removeAttribute('aria-current'));
    btn.setAttribute('aria-current', 'true');
    ana.src = btn.dataset.src; ana.alt = btn.dataset.alt;
  };
  $$('.proje-kucuk button').forEach(btn => btn.addEventListener('click', () => anaYap(btn)));
  $$('.proje-sekme button').forEach(t => t.addEventListener('click', () => {
    $$('.proje-sekme button').forEach(x => x.setAttribute('aria-selected', String(x === t)));
    $$('.proje-kucuk li').forEach(li => { li.hidden = li.dataset.kat !== t.dataset.kat; });
    anaYap(kucukler()[0]);
    $('.proje-kucuk').scrollLeft = 0;
  }));

  // Işık kutusu
  const isik = $('#isik');
  let sira = 0;
  const goster = i => {
    const l = kucukler();
    sira = (i + l.length) % l.length;
    $('#isik-img').src = l[sira].dataset.src;
    $('#isik-img').alt = l[sira].dataset.alt;
    $('#isik-yazi').textContent = `${l[sira].dataset.ad} (${sira + 1} / ${l.length})`;
  };
  if (typeof isik.showModal === 'function') {
    $('.proje-buyut').addEventListener('click', () => {
      goster(kucukler().findIndex(x => x.hasAttribute('aria-current')));
      isik.showModal();
    });
    isik.addEventListener('click', e => {
      const g = e.target.closest('[data-git]');
      if (g) g.dataset.git === 'kapat' ? isik.close() : goster(sira + Number(g.dataset.git));
      else if (e.target === isik || e.target.tagName === 'FIGURE') isik.close();
    });
    isik.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') goster(sira + 1);
      if (e.key === 'ArrowLeft') goster(sira - 1);
    });
  } else {
    $('.proje-buyut').addEventListener('click', () => window.open(ana.src, '_blank', 'noopener'));
  }

  // Kalem kalem hesap: kart seçilince sağdaki dökümde satır olur; birim fiyatı boş kalem toplama girmez
  const evSatir = $('.ev-satir');
  const km2 = $('#k-m2');
  const kartlar = $$('.secenek');
  const kalemHesap = () => {
    const satirlar = [{ ad: 'Anahtar teslim ev', miktar: km2.value + ' m²', tutar: km2.value * evSatir.dataset.birim }];
    kartlar.forEach(k => {
      const sec = $('input[type=checkbox]', k).checked;
      k.classList.toggle('secili', sec);
      if (!sec) return;
      const sayi = $('input[type=number]', k);
      const birim = k.dataset.birim ? Number(k.dataset.birim) : null;
      satirlar.push({ ad: k.dataset.ad, miktar: sayi ? sayi.value + ' ' + k.dataset.olcu : '', tutar: birim === null ? null : (sayi ? sayi.value : 1) * birim });
    });
    $('#k-toplam').textContent = tl(satirlar.reduce((t, s) => t + (s.tutar || 0), 0)) + ' TL';
    const once = new Set($$('#k-dokum li').map(li => li.dataset.ad));
    $('#k-dokum').innerHTML = satirlar.map(s => `<li data-ad="${s.ad}"${once.has(s.ad) ? '' : ' class="yeni"'}><span>${s.ad}${s.miktar ? ` <small>${s.miktar}</small>` : ''}</span><b>${s.tutar === null ? 'görüşmede' : tl(s.tutar) + ' TL'}</b></li>`).join('');
    return satirlar;
  };
  $('.kalem-ic').addEventListener('click', e => {
    const b = e.target.closest('.eksi, .arti');
    if (!b) return;
    const sayi = $('input', b.parentElement);
    const adim = Number(sayi.step) || 1;
    sayi.value = Math.min(Number(sayi.max), Math.max(Number(sayi.min), Number(sayi.value) + (b.classList.contains('arti') ? adim : -adim)));
    const kartEl = b.closest('.secenek');
    if (kartEl) $('input[type=checkbox]', kartEl).checked = true;
    kalemHesap();
  });
  $('.kalem-ic').addEventListener('input', kalemHesap);
  const anaM2 = $('#m2');
  if (anaM2) anaM2.addEventListener('input', () => { km2.value = anaM2.value; kalemHesap(); });
  kalemHesap();
  $('#k-gonder').addEventListener('click', () => {
    const satirlar = kalemHesap();
    const metin = 'Merhaba Mehmet Bey, sitedeki kalem kalem hesaptan yazıyorum.\n'
      + satirlar.map(s => `- ${s.ad}${s.miktar ? ' ' + s.miktar : ''}: ${s.tutar === null ? 'fiyatı görüşmede' : tl(s.tutar) + ' TL'}`).join('\n')
      + '\nToplam (KDV hariç): ' + $('#k-toplam').textContent;
    window.open('https://wa.me/' + TEL + '?text=' + encodeURIComponent(metin), '_blank', 'noopener');
  });

  // WhatsApp mesajı: doldurdukça önizlenir
  const form = $('#mesaj');
  const mesaj = () => {
    const d = new FormData(form);
    return [
      'Merhaba Mehmet Bey, web sitenizden yazıyorum.',
      `İstediğim: ${d.get('is')}`,
      `Arsa: ${d.get('arsa')}`,
      d.get('yer').trim() ? `Yer: ${d.get('yer').trim()}` : '',
      d.get('m2') ? `Yaklaşık alan: ${d.get('m2')} m²` : '',
      d.get('not').trim() ? `Not: ${d.get('not').trim()}` : ''
    ].filter(Boolean).join('\n');
  };
  const onizle = () => { $('#onizleme').textContent = mesaj(); };
  form.addEventListener('input', onizle);
  form.addEventListener('change', onizle);
  m2.addEventListener('input', onizle);
  onizle();
  form.addEventListener('submit', e => {
    e.preventDefault();
    const yer = $('#f-yer');
    const bos = !yer.value.trim();
    yer.setAttribute('aria-invalid', String(bos));
    $('#f-yer-hata').hidden = !bos;
    if (bos) { yer.setAttribute('aria-describedby', 'f-yer-hata'); yer.focus(); return; }
    window.open(`https://wa.me/${TEL}?text=${encodeURIComponent(mesaj())}`, '_blank', 'noopener');
  });
})();
