(() => {
  const $ = (s, k = document) => k.querySelector(s);
  const $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const TEL = '905455585588';
  const tl = n => Math.round(n).toLocaleString('tr-TR');

  // Duvar kesiti: ekrana girince katmanlar dıştan içe ayrılır
  const cizim = $('.cizim');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { cizim.classList.remove('kapali'); io.disconnect(); } }, { threshold: .45 });
    io.observe(cizim);
  } else cizim.classList.remove('kapali');

  // Giriş filmi: sayfa açılınca kendiliğinden oynar; çizim, ardından yapım videosu, sonda bitmiş ev, sonra başa döner.
  const sahne = $('.film-sahne');
  const liste = $$('.film-liste li');
  const video = $('.film-video');
  const sinir = [3.5, 10.5, 17];
  const CIZIM = 3, SON = 3;
  const asamaGoster = n => {
    if (sahne.dataset.asama === String(n)) return;
    sahne.dataset.asama = n;
    liste.forEach((li, i) => { li.classList.toggle('aktif', i === n - 1); li.classList.toggle('gecti', i < n - 1); i === n - 1 ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current'); });
  };
  const sessiz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (sessiz || !('IntersectionObserver' in window)) asamaGoster(5);
  else {
    asamaGoster(1);
    let gorunur = false, baslangic = performance.now();
    const kare = simdi => {
      const sure = video.duration || 0, gecen = (simdi - baslangic) / 1000;
      let p;
      if (gecen < CIZIM || !sure) { asamaGoster(1); p = Math.min(gecen, CIZIM) / (CIZIM + sure + SON || 1); if (!video.paused) video.pause(); }
      else if (!video.ended && gecen < CIZIM + sure) {
        if (video.paused) video.play().catch(() => {});
        asamaGoster(2 + sinir.filter(x => video.currentTime >= x).length);
        p = (CIZIM + video.currentTime) / (CIZIM + sure + SON);
      } else if (gecen < CIZIM + sure + SON) { asamaGoster(5); p = 1; }
      else { video.pause(); video.currentTime = 0; baslangic = simdi; p = 0; }
      sahne.style.setProperty('--p', p.toFixed(3));
      if (gorunur) requestAnimationFrame(kare);
    };
    video.addEventListener('loadeddata', () => { sahne.classList.add('video-hazir'); baslangic = performance.now(); });
    const yukle = () => fetch(innerWidth * (devicePixelRatio || 1) > 900 ? video.dataset.buyuk : video.dataset.kucuk)
      .then(r => r.ok ? r.blob() : Promise.reject()).then(b => { video.src = URL.createObjectURL(b); }).catch(() => {});
    yukle();
    new IntersectionObserver(e => {
      const once = gorunur; gorunur = e[0].isIntersecting;
      if (gorunur && !once) requestAnimationFrame(kare);
      if (!gorunur) video.pause();
    }).observe(sahne);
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
