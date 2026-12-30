// Duarte Nunes — slide engine. ← → to move, G for all slides, F for full screen. #12 opens slide 12. ?embed&slide=5 shows one slide.
(() => {
  const deck = document.getElementById('deck');
  const slides = [...deck.querySelectorAll('.slide')];
  const total = slides.length;
  const params = new URLSearchParams(location.search);
  const embed = params.has('embed');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = (deck.dataset.nav || '').split(',').filter(Boolean);
  const name = deck.dataset.name || '';
  if (embed) document.body.classList.add('embed');

  // wrap each slide in a cell, add header and footer
  const cells = slides.map((s, i) => {
    const c = document.createElement('div');
    c.className = 'cell'; c.dataset.n = i + 1;
    s.before(c); c.append(s);
    s.setAttribute('role', 'group'); s.setAttribute('aria-roledescription', 'slide'); s.setAttribute('aria-label', `${i + 1} of ${total}`);
    if (!s.hasAttribute('data-bare')) {
      const top = document.createElement('div'); top.className = 's-top'; top.setAttribute('aria-hidden', 'true');
      const k = s.dataset.kick || '';
      const [num, ...rest] = k.split('|');
      top.innerHTML = `<div class="s-kick">${num || ''}${rest.length ? `<span>${rest.join('|')}</span>` : ''}</div>` +
        (nav.length && s.dataset.sec ? `<div class="s-nav">${nav.map(n => n === s.dataset.sec ? `<b>${n}</b>` : `<span>${n}</span>`).join('')}</div>` : '');
      s.prepend(top);
      const bar = document.createElement('div'); bar.className = 's-bar'; bar.style.setProperty('--p', (i + 1) / total); s.prepend(bar);
    }
    const bot = document.createElement('div'); bot.className = 's-bot';
    bot.innerHTML = `<span class="mark"><i></i>${name}</span><span class="src">${s.dataset.src || ''}</span><span class="pg">${String(i + 1).padStart(2, '0')}</span>`;
    s.append(bot);
    return c;
  });

  // dot grids
  deck.querySelectorAll('.dots[data-total]').forEach(el => {
    const t = +el.dataset.total, on = +el.dataset.on;
    el.style.setProperty('--n', el.dataset.cols || t);
    el.setAttribute('role', 'img'); el.setAttribute('aria-label', `${on} out of ${t}`);
    for (let i = 0; i < t; i++) { const d = document.createElement('i'); if (i < on) { d.className = 'on'; d.style.setProperty('--k', i); } el.append(d); }
  });

  // counters
  const fmt = (v, el) => {
    const dec = +(el.dataset.dec || 0);
    return (el.dataset.prefix || '') + v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: el.dataset.group !== 'no' }) + (el.dataset.suffix || '');
  };
  const counters = [...deck.querySelectorAll('[data-count]')];
  const runCount = el => {
    const end = +el.dataset.count;
    if (reduce || document.body.classList.contains('grid')) { el.textContent = fmt(end, el); return; }
    el.textContent = fmt(0, el);
    const delay = +(el.dataset.delay || 300), dur = 1200;
    const t0 = performance.now() + delay;
    const step = t => { const k = Math.max(0, Math.min(1, (t - t0) / dur)); el.textContent = fmt(end * (1 - Math.pow(1 - k, 3)), el); if (k < 1) el._raf = requestAnimationFrame(step); };
    cancelAnimationFrame(el._raf); el._raf = requestAnimationFrame(step);
  };
  counters.forEach(el => el.textContent = fmt(+el.dataset.count, el));

  // scale to screen
  const fit = () => {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    document.documentElement.style.setProperty('--s', s);
    const cw = cells[0].getBoundingClientRect().width;
    if (document.body.classList.contains('grid')) document.documentElement.style.setProperty('--gs', cw / 1920);
  };
  addEventListener('resize', fit);

  // navigation
  let cur = -1;
  const count = document.querySelector('.ui .count');
  const go = (i, push = true, force = false) => {
    i = Math.max(0, Math.min(total - 1, i));
    if (i === cur && !force) return;
    if (cur >= 0) { cells[cur].classList.remove('cur'); slides[cur].classList.remove('on'); }
    cur = i;
    cells[i].classList.add('cur');
    // restart builds on every visit
    requestAnimationFrame(() => requestAnimationFrame(() => {
      slides[i].classList.add('on');
      slides[i].querySelectorAll('[data-count]').forEach(runCount);
    }));
    if (count) count.textContent = `${i + 1} / ${total}`;
    if (push && !embed) history.replaceState(null, '', `#${i + 1}`);
  };
  // embedded decks can be driven by the page around them: postMessage({ deckSlide: n })
  if (embed) addEventListener('message', e => { const n = e.data && e.data.deckSlide; if (n) go(n - 1, false, true); });
  const start = embed ? (+params.get('slide') || 1) - 1 : (parseInt(location.hash.slice(1), 10) || 1) - 1;
  fit(); go(start, false);

  const grid = on => {
    document.body.classList.toggle('grid', on);
    if (on) { slides.forEach(s => s.classList.add('on')); fit(); cells[cur].scrollIntoView({ block: 'center' }); }
    else { slides.forEach((s, k) => k !== cur && s.classList.remove('on')); scrollTo(0, 0); fit(); }
  };
  cells.forEach((c, i) => c.addEventListener('click', () => { if (document.body.classList.contains('grid')) { grid(false); go(i, true, true); } }));

  const fullscreen = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
  if (!embed) {
    addEventListener('keydown', e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const inGrid = document.body.classList.contains('grid');
      if (['g', 'G'].includes(e.key) || (e.key === 'Escape' && inGrid)) { grid(!inGrid); return; }
      if (inGrid) return;
      if (['ArrowRight', 'PageDown', 'ArrowDown'].includes(e.key) || (e.key === ' ' && !e.shiftKey)) { e.preventDefault(); go(cur + 1); }
      else if (['ArrowLeft', 'PageUp', 'ArrowUp'].includes(e.key) || (e.key === ' ' && e.shiftKey)) { e.preventDefault(); go(cur - 1); }
      else if (e.key === 'Home') go(0);
      else if (e.key === 'End') go(total - 1);
      else if (['f', 'F'].includes(e.key)) fullscreen();
    });
    let x0 = null, y0 = null;
    deck.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    deck.addEventListener('touchend', e => {
      if (x0 === null || document.body.classList.contains('grid')) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(cur + (dx < 0 ? 1 : -1));
      x0 = null;
    });
    // tap on the slide: right two thirds forward, left third back
    deck.addEventListener('click', e => {
      if (document.body.classList.contains('grid') || e.target.closest('a, button')) return;
      go(cur + (e.clientX > innerWidth / 3 ? 1 : -1));
    });
    addEventListener('hashchange', () => { const n = parseInt(location.hash.slice(1), 10); if (n) go(n - 1, false); });
  }

  // controls
  const ui = document.querySelector('.ui');
  if (ui) {
    ui.querySelector('[data-act="prev"]')?.addEventListener('click', () => go(cur - 1));
    ui.querySelector('[data-act="next"]')?.addEventListener('click', () => go(cur + 1));
    ui.querySelector('[data-act="grid"]')?.addEventListener('click', () => grid(!document.body.classList.contains('grid')));
    ui.querySelector('[data-act="full"]')?.addEventListener('click', fullscreen);
    let t; const wake = () => { ui.classList.remove('idle'); clearTimeout(t); t = setTimeout(() => ui.classList.add('idle'), 2600); };
    addEventListener('mousemove', wake); addEventListener('keydown', wake); wake();
  }
})();
