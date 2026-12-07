// Portfolio interactions: process tracker, image popout, Deliverables menu.
document.documentElement.classList.add('js');

// The hero's entrance runs once on load in CSS; nothing else animates on scroll.

// Process tracker. The stages run as one continuous page; the sticky bar
// marks the stage on screen and its links scroll to each stage.
(function () {
  const bar = document.querySelector('.tabbar');
  if (!bar) return;
  const tabs = [...bar.querySelectorAll('.tab[data-tab]')];
  const panels = tabs.map(t => document.getElementById(t.dataset.tab));
  let cur = null, ticking = false;
  function update() {
    ticking = false;
    const line = bar.getBoundingClientRect().bottom + 40;
    let on = null;
    panels.forEach((p, i) => { if (p.getBoundingClientRect().top <= line) on = i; });
    if (on === panels.length - 1 && panels[on].getBoundingClientRect().bottom < line) on = null;
    if (on === cur) return;
    cur = on;
    tabs.forEach((t, i) => {
      const a = i === on;
      t.classList.toggle('on', a);
      if (a) t.setAttribute('aria-current', 'step'); else t.removeAttribute('aria-current');
    });
    if (on !== null && bar.scrollWidth > bar.clientWidth) {
      const t = tabs[on];
      bar.scrollTo({ left: t.offsetLeft - (bar.clientWidth - t.offsetWidth) / 2, behavior: 'smooth' });
    }
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);
  update();
})();

// Image popout: clicking a picture opens it large in a modal.
// Esc, the close button or a click on the backdrop closes it; arrow keys step through the page's pictures.
(function () {
  const pick = () => [...document.querySelectorAll('main img, .block img, .feat img, .hero img, section img')]
    .filter((im, i, all) => all.indexOf(im) === i)
    .filter(im => { const a = im.closest('a'); return !a || /\.(png|jpe?g|gif|webp|svg)$/i.test(a.getAttribute('href') || ''); })
    .filter(im => !im.closest('nav, .nav, .pcard'));
  let imgs = pick(), cur = -1, last = null;

  const box = document.createElement('div');
  box.className = 'lb'; box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Enlarged image');
  box.innerHTML = '<button class="lb-x" aria-label="Close">×</button>' +
    '<button class="lb-nav lb-prev" aria-label="Previous image">‹</button>' +
    '<figure><img alt=""><figcaption></figcaption></figure>' +
    '<button class="lb-nav lb-next" aria-label="Next image">›</button>';
  document.body.appendChild(box);
  const big = box.querySelector('img'), cap = box.querySelector('figcaption');

  function src(im) { const a = im.closest('a'); return a ? a.getAttribute('href') : (im.currentSrc || im.src); }
  function open(i) {
    imgs = imgs.filter(im => im.isConnected); cur = (i + imgs.length) % imgs.length;
    const im = imgs[cur];
    big.src = src(im); big.alt = im.alt || '';
    cap.textContent = (im.closest('figure') && im.closest('figure').querySelector('figcaption')
      ? im.closest('figure').querySelector('figcaption').textContent : im.alt) || '';
    if (box.hidden) { last = document.activeElement; box.hidden = false; document.documentElement.classList.add('lb-open'); box.querySelector('.lb-x').focus(); }
  }
  function close() { box.hidden = true; big.removeAttribute('src'); document.documentElement.classList.remove('lb-open'); if (last) last.focus(); }
  // only step through pictures that are currently visible (open tab)
  function step(d) {
    const vis = imgs.filter(im => im.offsetParent !== null);
    if (!vis.length) return;
    const k = vis.indexOf(imgs[cur]);
    open(imgs.indexOf(vis[(k + d + vis.length) % vis.length]));
  }

  document.addEventListener('click', e => {
    const im = e.target.closest('img');
    if (im && imgs.includes(im)) { e.preventDefault(); open(imgs.indexOf(im)); }
  });
  box.addEventListener('click', e => {
    if (e.target.closest('.lb-prev')) step(-1);
    else if (e.target.closest('.lb-next')) step(1);
    else if (e.target === box || e.target.closest('.lb-x') || e.target.tagName === 'FIGURE') close();
  });
  document.addEventListener('keydown', e => {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
  });
  imgs.forEach(im => im.classList.add('can-zoom'));
})();

// Deliverables Jump To: close the dropdown after a pick or a click elsewhere.
(function () {
  const d = document.querySelector('.jump');
  if (!d) return;
  d.addEventListener('click', e => { if (e.target.closest('.jump-menu a')) d.open = false; });
  document.addEventListener('click', e => { if (d.open && !d.contains(e.target)) d.open = false; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && d.open) { d.open = false; d.querySelector('summary').focus(); } });
})();

// Past projects row: arrow buttons scroll one card at a time.
(function () {
  const list = document.querySelector('.pp-list');
  if (!list) return;
  const prev = document.querySelector('.pp-prev'), next = document.querySelector('.pp-next');
  const step = () => { const c = list.querySelector('.pp-card'); return c ? c.getBoundingClientRect().width + 16 : 300; };
  const sync = () => {
    if (prev) prev.disabled = list.scrollLeft <= 2;
    if (next) next.disabled = list.scrollLeft + list.clientWidth >= list.scrollWidth - 2;
  };
  if (prev) prev.addEventListener('click', () => list.scrollBy({ left: -step(), behavior: 'smooth' }));
  if (next) next.addEventListener('click', () => list.scrollBy({ left: step(), behavior: 'smooth' }));
  list.addEventListener('scroll', sync, { passive: true });
  window.addEventListener('resize', sync);
  sync();
})();
