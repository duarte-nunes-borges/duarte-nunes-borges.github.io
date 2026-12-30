// Duarte Nunes — home. Hero with a short reel, four main projects, an accordion of six posters, a slide viewer.
// Links tailored with ?for=marketing or ?for=business change the role line and the project order.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const P = Object.fromEntries((window.PROJECTS || []).map(p => [p.id, p]));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- order: what a recruiter for this role should see first ----------
  const forRole = new URLSearchParams(location.search).get('for');
  const role = ['marketing', 'business'].includes(forRole) ? forRole : 'product';
  document.querySelectorAll('[data-for]').forEach(el => { el.hidden = el.dataset.for !== role; });
  const ORDER = {
    product: ['raven-soul', 'hunted', 'gen-g', 'fulllife', 'fragzone', 'reset', 'wolverine', 'hades-ii', 'epicurium', 'lego-batman'],
    marketing: ['hunted', 'raven-soul', 'gen-g', 'fulllife', 'hades-ii', 'wolverine', 'reset', 'fragzone', 'epicurium', 'lego-batman'],
    business: ['fulllife', 'hunted', 'gen-g', 'raven-soul', 'fragzone', 'epicurium', 'reset', 'wolverine', 'hades-ii', 'lego-batman']
  }[role].filter(id => P[id]);
  const featIds = ORDER.slice(0, 4), moreIds = ORDER.slice(4);

  // ---------- nav ----------
  const nav = document.querySelector('.nav');
  const onScroll = () => { nav.classList.toggle('solid', scrollY > 20); nav.style.setProperty('--p', Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)).toFixed(4)); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const INK = { 'hunted': '#C62D33', 'gen-g': '#8A6A1F', 'fulllife': '#7A6431', 'raven-soul': '#6A3FD0' };

  // ---------- hero reel: two frames per main project, a progress bar per project ----------
  const reel = document.querySelector('.reel');
  if (reel) {
    const DUR = 3200, frames = [], segs = [];
    const box = reel.querySelector('.frames'), bars = reel.querySelector('.bars');
    featIds.forEach((id, pi) => {
      const p = P[id], list = p.reel || p.gallery.slice(0, 2);
      const bar = document.createElement('i'); bar.innerHTML = '<b></b>'; bar.style.setProperty('--dur', list.length * DUR + 'ms'); bars.append(bar); segs.push(bar);
      list.forEach(f => {
        const el = document.createElement('div'); el.className = 'fr';
        if (f.spread) {
          el.classList.add('spread'); el.style.setProperty('--sbg', f.bg || '#15161A'); el.style.setProperty('--sacc', p.acc);
          el.innerHTML = f.spread.map((src, i) => `<img class="s${i + 1}" src="${src}" alt="" loading="lazy">`).join('');
        } else {
          if (f.fit === 'contain') el.classList.add('contain');
          if (f.bg) el.style.background = f.bg;
          el.innerHTML = f.video ? `<video muted loop playsinline preload="metadata" poster="${f.img}" src="${f.video}"></video>` : `<img src="${f.img}" alt="" ${frames.length > 1 ? 'loading="lazy"' : ''}>`;
        }
        box.append(el); frames.push({ el, pi, p });
      });
    });
    const cap = reel.querySelector('.cap');
    let k = -1, timer;
    const show = n => {
      if (k >= 0) { frames[k].el.classList.remove('on'); const v = frames[k].el.querySelector('video'); if (v) v.pause(); }
      k = n; const f = frames[k];
      f.el.classList.add('on'); const v = f.el.querySelector('video'); if (v) { v.currentTime = 0; v.play().catch(() => {}); }
      const first = !k || frames[k - 1].pi !== f.pi;
      if (first) {
        segs.forEach((b, i) => { b.classList.toggle('done', i < f.pi); b.classList.remove('on'); });
        void segs[f.pi].offsetWidth; segs[f.pi].classList.add('on');
        reel.style.setProperty('--acc', f.p.acc); reel.style.setProperty('--acc-ink', INK[f.p.id] || f.p.acc); reel.href = '#' + f.p.id;
        cap.querySelector('small').textContent = f.p.kind;
        cap.querySelector('b').textContent = f.p.title;
        cap.querySelector('span').textContent = f.p.goal || f.p.brief;
      }
    };
    const tick = () => { show((k + 1) % frames.length); timer = setTimeout(tick, DUR); };
    if (reduce) show(0); else tick();
    document.addEventListener('visibilitychange', () => { clearTimeout(timer); if (!document.hidden && !reduce) timer = setTimeout(tick, DUR); });
  }

  // ---------- slide viewer ----------
  const lb = document.querySelector('.lb');
  const LB = { p: null, i: 0 };
  function openLB(p, k) { LB.p = p; LB.i = k; renderLB(true); lb.showModal(); window.__lenis?.stop(); }
  lb.addEventListener('close', () => window.__lenis?.start());
  function renderLB(rebuildThumbs) {
    const p = LB.p, s = p.slides[LB.i], view = lb.querySelector('.view');
    view.innerHTML = '';
    let el;
    if (s.deck && p.deck) { el = document.createElement('iframe'); el.src = `${p.deck}?embed&slide=${s.deck}`; el.title = s.cap; }
    else if (s.video) { el = document.createElement('video'); Object.assign(el, { src: s.video, poster: s.img, controls: true, muted: true, autoplay: true, loop: true, playsInline: true }); }
    else { el = document.createElement('img'); el.src = s.img; el.alt = s.cap; }
    view.append(el);
    const th = lb.querySelector('.thumbs');
    if (rebuildThumbs) {
      th.innerHTML = p.slides.map((x, k) => `<button type="button" data-k="${k}" aria-label="Slide ${k + 1}: ${esc(x.cap)}"><img src="${x.img}" alt=""></button>`).join('');
      th.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { LB.i = +b.dataset.k; renderLB(); }));
    }
    th.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-current', k === LB.i ? 'true' : 'false'));
    lb.querySelector('.bar p').textContent = `${p.title} · ${s.cap}`;
    const open = lb.querySelector('.bar a');
    open.hidden = !(s.deck && p.deck); if (!open.hidden) open.href = `${p.deck}#${s.deck}`;
  }
  lb.querySelector('.prev').addEventListener('click', () => { LB.i = (LB.i - 1 + LB.p.slides.length) % LB.p.slides.length; renderLB(); });
  lb.querySelector('.next').addEventListener('click', () => { LB.i = (LB.i + 1) % LB.p.slides.length; renderLB(); });
  lb.querySelector('.x').addEventListener('click', () => lb.close());
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowRight') lb.querySelector('.next').click(); if (e.key === 'ArrowLeft') lb.querySelector('.prev').click(); });
  lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('box') || e.target.classList.contains('view')) lb.close(); });
  lb.addEventListener('close', () => { lb.querySelector('.view').innerHTML = ''; });

  const buttons = p => [p.page ? `<a class="btn solid" href="${p.page}">Discover the project</a>` : '', p.deck ? `<a class="btn" href="${p.deck}">Watch the deck, ${p.deckCount} slides</a>` : ''].join('');
  const FACT = ['Course', 'Date', 'Duration', 'Team'];
  // skills and tools of a project, side by side in one small panel; tools carry their logo
  const TLOGO = { 'Google Forms': 'google-forms.svg', 'SteamDB': 'steamdb.svg', 'Gamalytic': 'gamalytic.svg', 'Figma': 'figma.svg', 'MySQL': 'mysql.svg', 'Excel': 'excel.svg', 'Notion': 'notion.svg', 'Canva': 'canva.svg', 'Miro': 'miro.svg' };
  const kit = p => {
    const sk = p.skills || p.chips || [], tl = p.tools || [];
    return `<div class="kit${tl.length ? '' : ' solo'}">
      <div class="ksk"><h4>Skills used</h4><ul>${sk.map(c => `<li>${esc(c)}</li>`).join('')}</ul></div>
      ${tl.length ? `<div class="ktl"><h4>Tools</h4><ul>${tl.map(t => `<li><span class="ti">${TLOGO[t] ? `<img src="assets/logos/tools/${TLOGO[t]}" alt="" width="20" height="20">` : `<b aria-hidden="true">${esc(t[0])}</b>`}</span>${esc(t)}</li>`).join('')}</ul></div>` : ''}
    </div>`;
  };

  // ---------- main projects ----------
  const feats = document.querySelector('.feats');
  featIds.forEach((id, n) => {
    const p = P[id], g = p.gallery || p.slides.slice(0, 5);
    const lbp = { ...p, slides: g.concat(p.slides.filter(s => !g.some(x => x.img === s.img))) };
    const el = document.createElement('article');
    el.className = 'proj' + (n % 2 ? ' flip' : ''); el.id = id;
    el.style.setProperty('--acc', p.acc); el.style.setProperty('--acc-ink', INK[id] || p.acc);
    const extra = lbp.slides.length > g.length ? `<button type="button" class="btn" data-all>See all ${lbp.slides.length} visuals</button>` : '';
    el.innerHTML = `<header class="phead"><div><span class="kind">${esc(p.kind)}</span><h3>${esc(p.title)}</h3>
        <dl class="pfacts">${p.meta.map((m, i) => `<div><dt>${FACT[i] || ''}</dt><dd>${esc(m)}</dd></div>`).join('')}</dl></div></header>
      <div class="pgrid">
        <div class="media">
          <button type="button" class="stage" aria-label="Enlarge this visual"></button>
          <p class="mcap" aria-live="polite"></p>
          <div class="strip" role="group" aria-label="Visuals of ${esc(p.title)}">${g.map((s, k) => `<button type="button" data-k="${k}" class="${s.fit === 'contain' ? 'contain' : ''} ${s.video ? 'play' : ''}" aria-pressed="${k ? 'false' : 'true'}" aria-label="${esc(s.cap)}"><img src="${s.img}" alt="" loading="lazy"></button>`).join('')}</div>
        </div>
        <div class="info">
          <section><h4>The brief</h4><p class="goal">${esc(p.goal || p.brief)}</p></section>
          <section><h4>What I delivered</h4><ul class="del">${(p.delivered || [p.part]).map(d => `<li>${esc(d)}</li>`).join('')}</ul></section>
          ${kit(p)}
          <p class="honest">School project. ${esc(p.honest)}</p>
          <div class="btns">${buttons(p)}${p.page ? '' : extra.replace('class="btn"', 'class="btn solid"')}${p.page && !p.deck ? extra : ''}</div>
        </div>
      </div>`;
    const stage = el.querySelector('.stage'), mcap = el.querySelector('.mcap'), thumbs = [...el.querySelectorAll('.strip button')];
    let cur = 0;
    const pick = k => {
      cur = k; const s = g[k];
      stage.classList.toggle('contain', s.fit === 'contain');
      stage.innerHTML = (s.video ? `<video muted loop playsinline autoplay poster="${s.img}" src="${s.video}"></video>` : `<img src="${s.img}" alt="${esc(s.cap)}">`) + '<span class="zoom">Enlarge</span>';
      mcap.textContent = s.cap;
      thumbs.forEach((t, i) => t.setAttribute('aria-pressed', i === k ? 'true' : 'false'));
      const v = stage.querySelector('video'); if (v) { v.muted = true; if (reduce) v.removeAttribute('autoplay'); }
    };
    pick(0);
    // the main visual moves on by itself while the project is on screen, until the visitor picks one
    let auto = !reduce, seen = false, timer = 0;
    const AUTO = 5000;
    const next = () => { if (!auto || !seen) return; pick((cur + 1) % g.length); arm(); };
    const arm = () => { clearTimeout(timer); el.style.setProperty('--auto', AUTO + 'ms'); el.classList.remove('ticking'); void el.offsetWidth; if (auto && seen) { el.classList.add('ticking'); timer = setTimeout(next, AUTO); } };
    const stop = () => { auto = false; clearTimeout(timer); el.classList.remove('ticking'); };
    new IntersectionObserver(([e]) => { seen = e.isIntersecting && e.intersectionRatio > .35; arm(); }, { threshold: [0, .35, .6] }).observe(el.querySelector('.media'));
    el.querySelector('.media').addEventListener('pointerenter', () => { clearTimeout(timer); el.classList.remove('ticking'); });
    el.querySelector('.media').addEventListener('pointerleave', arm);
    thumbs.forEach(t => t.addEventListener('click', () => { stop(); pick(+t.dataset.k); }));
    stage.addEventListener('click', () => { stop(); openLB(lbp, cur); });
    const all = el.querySelector('[data-all]'); if (all) all.addEventListener('click', () => openLB(lbp, 0));
    feats.append(el);
  });

  // ---------- reveal each block once, as it comes into view ----------
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    document.querySelectorAll('.proj .phead, .proj .media, .proj .info, .sechead, .acc, .skill, .tool, .extra, .col').forEach(n => { n.classList.add('rv'); io.observe(n); });
  }

  // ---------- six posters ----------
  const acc = document.querySelector('.acc');
  const pans = moreIds.map((id, n) => {
    const p = P[id];
    const el = document.createElement('div');
    el.className = 'pan'; el.tabIndex = 0; el.setAttribute('role', 'listitem'); el.id = id; el.style.setProperty('--acc', p.acc);
    el.setAttribute('aria-label', `${p.title}, ${p.kind}`);
    el.innerHTML = `${p.art ? `<div class="art" style="background-image:url(${p.art})"></div>` : '<div class="ph"></div>'}
      <span class="label" aria-hidden="true">${esc(p.title)}</span>
      <div class="body"><span class="kind">${esc(p.kind)}</span><h3>${esc(p.title)}</h3><p class="meta">${p.meta.map(esc).join(' · ')}</p>
        <p class="b">${esc(p.brief)} ${esc(p.part)}</p><p class="h">School project. ${esc(p.honest)}</p>
        <div class="btns">${p.slides.length ? `<button type="button" class="btn solid" data-slides>See the slides</button>` : ''}${p.page ? `<a class="btn" href="${p.page}">Open the case</a>` : ''}</div></div>`;
    el.addEventListener('click', e => { if (!el.classList.contains('open')) { e.preventDefault(); open(n); } });
    el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === el) { e.preventDefault(); open(n); } });
    el.addEventListener('mouseenter', () => { if (matchMedia('(hover: hover) and (min-width: 861px)').matches) open(n); });
    const sb = el.querySelector('[data-slides]'); if (sb) sb.addEventListener('click', e => { e.stopPropagation(); openLB(p, 0); });
    acc.append(el); return el;
  });
  const open = n => pans.forEach((pn, k) => pn.classList.toggle('open', k === n));
  open(0);

  // ---------- links from the skills section ----------
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-show]'); if (!a) return;
    e.preventDefault();
    const id = a.dataset.show, el = document.getElementById(id);
    if (moreIds.includes(id)) open(moreIds.indexOf(id));
    if (el) window.__lenis ? window.__lenis.scrollTo(el, { offset: -(innerHeight - el.offsetHeight) / 2 }) : el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  });

  // ---------- copy e-mail ----------
  const toast = document.querySelector('.toast');
  document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); toast.textContent = 'E-mail copied'; }
    catch { toast.textContent = b.dataset.copy; }
    toast.classList.add('on'); setTimeout(() => toast.classList.remove('on'), 1800);
  }));


  // ---------- smooth scroll and scroll-driven touches (GSAP + Lenis) ----------
  if (!reduce && window.gsap && window.ScrollTrigger && window.Lenis) {
    const { gsap, ScrollTrigger } = window; gsap.registerPlugin(ScrollTrigger); if (window.SplitText) gsap.registerPlugin(window.SplitText);
    document.body.classList.add('gs');
    const lenis = new window.Lenis({ lerp: .09, anchors: { offset: -80 } }); window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    // the figures band speeds up and turns around with the scroll
    const tk = document.querySelector('.ticker .track'); let anim = null, vel = 0, dir = 1;
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: self => { vel = Math.min(1.5, Math.abs(self.getVelocity()) / 2500); dir = self.direction; } });
    gsap.ticker.add(() => { if (!anim && tk) { anim = tk.getAnimations()[0]; if (anim) anim.currentTime = 48000 * 200 + (anim.currentTime || 0); } if (anim && !tk.matches(':hover')) anim.playbackRate = dir * (1 + vel * 7); vel *= .92; });
    // section titles come up line by line
    if (window.SplitText) document.querySelectorAll('.sechead h2, .sechead p, #ct-t').forEach(el => window.SplitText.create(el, { type: 'lines', mask: 'lines', autoSplit: true, onSplit: self => gsap.from(self.lines, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: el, start: 'top 90%', once: true } }) }));
    addEventListener('load', () => ScrollTrigger.refresh());
  }

  // ---------- page transition: the screen fills with the project's colour, then its page opens ----------
  (() => {
    const cur = document.createElement('div'); cur.className = 'hcurtain'; cur.setAttribute('aria-hidden', 'true'); cur.innerHTML = '<i></i><i></i><i></i><i></i><i></i><i></i>';
    document.body.append(cur);
    let came = null; try { came = sessionStorage.getItem('dn-cc'); sessionStorage.removeItem('dn-cc'); } catch (e) {}
    if (came && !reduce) { cur.style.setProperty('--cc', came); cur.classList.add('back'); requestAnimationFrame(() => requestAnimationFrame(() => cur.classList.add('open'))); setTimeout(() => cur.classList.remove('back', 'open'), 1200); }
    addEventListener('pageshow', e => { if (e.persisted) cur.classList.remove('cover'); });
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="projects/"]'); if (!a || reduce || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const id = (a.getAttribute('href').match(/projects\/([a-z-]+)\.html/) || [])[1], p = P[id];
      e.preventDefault(); cur.style.setProperty('--cc', p ? (INK[id] || p.acc) : '#111216'); cur.classList.add('cover');
      setTimeout(() => { location.href = a.href; }, 600);
    });
  })();
})();
