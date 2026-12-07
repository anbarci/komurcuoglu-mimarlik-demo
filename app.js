(() => {
  const $ = (s, k = document) => k.querySelector(s);
  const $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const TEL = '905455585588';
  const tl = n => Math.round(n).toLocaleString('tr-TR');

  // Duvar kesiti
  const cizim = $('.cizim');
  const sec = k => {
    cizim.dataset.aktif = k;
    $$('.katmanlar button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === k)));
  };
  $$('.katmanlar button').forEach(b => {
    b.addEventListener('click', () => sec(b.dataset.k));
    b.addEventListener('mouseenter', () => sec(b.dataset.k));
  });
  $$('.cizim .katman').forEach(g => g.addEventListener('click', () => sec(g.dataset.k)));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(e => {
      if (e[0].isIntersecting) { cizim.classList.add('acik'); io.disconnect(); }
    }, { threshold: 0.45 });
    io.observe(cizim);
  } else cizim.classList.add('acik');

  // Bütçe cetveli
  const m2 = $('#m2');
  const hesapla = () => {
    const birim = Number($('input[name="birim"]:checked').value);
    $('#m2-deger').textContent = m2.value;
    $('#tl-deger').textContent = tl(m2.value * birim);
    m2.setAttribute('aria-valuetext', `${m2.value} metrekare, yaklaşık ${tl(m2.value * birim)} lira`);
  };
  m2.addEventListener('input', hesapla);
  $$('input[name="birim"]').forEach(r => r.addEventListener('change', hesapla));
  $$('.ornekler button').forEach(b => b.addEventListener('click', () => {
    m2.value = b.dataset.m2;
    $(`input[name="birim"][value="${b.dataset.birim}"]`).checked = true;
    hesapla();
  }));
  hesapla();

  // Galeri süzgeci
  const galeri = $('.galeri');
  const tumu = $('#tumu');
  galeri.classList.add('kisa');
  tumu.addEventListener('click', () => { galeri.classList.remove('kisa'); tumu.hidden = true; });
  $$('.suzgec button').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.kat;
    $$('.suzgec button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    $$('li', galeri).forEach(li => { li.hidden = k !== 'hepsi' && li.dataset.kat !== k; });
    galeri.classList.toggle('kisa', k === 'hepsi' && !tumu.hidden);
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
    $('#isik-yazi').textContent = $('p', l[sira]).textContent;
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
