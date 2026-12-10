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

  // Kaydırmalı giriş filmi: ilk 1/9 tasarım (pafta), kalanı video ileri-geri sarılır.
  const film = $('.film');
  const sahne = $('.film-sahne');
  const liste = $$('.film-liste li');
  const video = $('.film-video');
  const sinir = [3.5, 10.5, 17];
  const asamaGoster = n => {
    if (sahne.dataset.asama === String(n)) return;
    sahne.dataset.asama = n;
    liste.forEach((li, i) => { li.classList.toggle('aktif', i === n - 1); li.classList.toggle('gecti', i < n - 1); i === n - 1 ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current'); });
  };
  const pafta = $('.film-pafta');
  let calisiyor = false, sonY = -1, ust = 0, yol = 1, hedef = 0, akis = 0;
  const olc = () => { ust = film.getBoundingClientRect().top + scrollY; yol = Math.max(1, film.offsetHeight - sahne.offsetHeight); sonY = -1; };
  addEventListener('resize', olc, { passive: true });
  const kare = () => {
    const y = scrollY;
    if (y !== sonY) {
      sonY = y;
      const p = Math.min(1, Math.max(0, (y - ust) / yol));
      pafta.style.setProperty('--p', p.toFixed(3));
      const v = p < 1 / 9 ? -1 : (p - 1 / 9) / (8 / 9);
      if (v < 0) { asamaGoster(1); hedef = 0; }
      else if (video.duration) {
        hedef = v * (video.duration - 0.05);
        asamaGoster(2 + sinir.filter(x => hedef >= x).length);
      } else asamaGoster(Math.min(5, 2 + Math.floor(v * 4)));
    }
    // video hedefe yumuşak yaklaşır; önceki atlama bitmeden yenisi istenmez (telefonda çözücü tıkanmasın)
    if (video.duration && !video.seeking && Math.abs(hedef - akis) > 0.04) {
      akis += (hedef - akis) * 0.35;
      if (Math.abs(hedef - akis) < 0.05) akis = hedef;
      video.currentTime = akis;
    }
    if (calisiyor) requestAnimationFrame(kare);
  };
  if ('IntersectionObserver' in window) {
    asamaGoster(1);
    video.addEventListener('loadeddata', () => { sahne.classList.add('video-hazir'); sonY = -1; });
    olc();
    // aralık isteği desteklemeyen sunucuda da ileri-geri sarılsın diye film bellekten oynatılır
    const yukle = () => fetch(video.parentElement.clientWidth * (devicePixelRatio || 1) > 900 ? video.dataset.buyuk : video.dataset.kucuk)
      .then(r => r.ok ? r.blob() : Promise.reject()).then(b => { video.src = URL.createObjectURL(b); }).catch(() => {});
    document.readyState === 'complete' ? yukle() : addEventListener('load', yukle);
    // iOS Safari hiç oynatılmamış videoda kare atlamayı göstermez: ilk dokunuşta bir kez oynat-durdur
    const ac = () => { const p = video.play(); if (p) p.then(() => video.pause()).catch(() => {}); };
    addEventListener('touchstart', ac, { once: true, passive: true });
    new IntersectionObserver(e => { const once = calisiyor; calisiyor = e[0].isIntersecting; if (calisiyor && !once) { olc(); requestAnimationFrame(kare); } }).observe(film);
  } else asamaGoster(5);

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

  // Galeri süzgeci
  const galeri = $('.galeri');
  const tumu = $('#tumu');
  let acildi = false;
  galeri.classList.add('kisa');
  // 3 sütunda son satır boş kalmasın: gerekirse ilk görünenler 2 satır kaplar; 2 sütunda tek kalan son kare tam genişlik.
  const duzenle = () => {
    const gor = $$('li', galeri).filter(li => !li.hidden && !(galeri.classList.contains('kisa') && li.classList.contains('fazla')));
    $$('li', galeri).forEach(li => li.classList.remove('buyuk', 'tek-son'));
    const n = gor.length, buyuk = (3 - n % 3) % 3;
    gor.slice(0, buyuk).forEach(li => li.classList.add('buyuk'));
    if (n % 2) gor[n - 1].classList.add('tek-son');
  };
  duzenle();
  tumu.addEventListener('click', () => { acildi = true; galeri.classList.remove('kisa'); tumu.hidden = true; duzenle(); });
  $$('.suzgec button').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.kat;
    $$('.suzgec button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    $$('li', galeri).forEach(li => { li.hidden = k !== 'hepsi' && li.dataset.kat !== k; });
    const kisa = k === 'hepsi' && !acildi;
    galeri.classList.toggle('kisa', kisa);
    tumu.hidden = !kisa;
    duzenle();
  }));

  // Işık kutusu
  const isik = $('#isik');
  let sira = 0;
  const gorunen = () => $$('li', galeri).filter(li => !li.hidden && getComputedStyle(li).display !== 'none');
  const goster = i => {
    const l = gorunen();
    sira = (i + l.length) % l.length;
    const img = $('img', l[sira]);
    $('#isik-img').src = img.src;
    $('#isik-img').alt = img.alt;
    const p = $('p', l[sira]);
    $('#isik-yazi').textContent = `${$('strong', p).textContent}, ${p.lastChild.textContent.trim()} (${sira + 1} / ${l.length})`;
  };
  if (typeof isik.showModal === 'function') {
    $$('.kare', galeri).forEach(b => b.addEventListener('click', () => {
      goster(gorunen().indexOf(b.closest('li')));
      isik.showModal();
    }));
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
    $$('.kare', galeri).forEach(b => b.addEventListener('click', () => window.open(b.dataset.src, '_blank', 'noopener')));
  }

  // WhatsApp mesajı
  const form = $('#mesaj');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const yer = $('#f-yer');
    const bos = !yer.value.trim();
    yer.setAttribute('aria-invalid', String(bos));
    $('#f-yer-hata').hidden = !bos;
    if (bos) { yer.setAttribute('aria-describedby', 'f-yer-hata'); yer.focus(); return; }
    const d = new FormData(form);
    const satir = [
      'Merhaba Mehmet Bey, web sitenizden yazıyorum.',
      `İstediğim: ${d.get('is')}`,
      `Arsa: ${d.get('arsa')}`,
      `Yer: ${d.get('yer').trim()}`,
      d.get('m2') ? `Yaklaşık alan: ${d.get('m2')} m²` : '',
      d.get('not').trim() ? `Not: ${d.get('not').trim()}` : ''
    ].filter(Boolean).join('\n');
    window.open(`https://wa.me/${TEL}?text=${encodeURIComponent(satir)}`, '_blank', 'noopener');
  });
})();
