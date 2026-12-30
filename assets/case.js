// Duarte Nunes — project pages. Reads window.CASE, builds the page, then runs the motion of its theme.
(() => {
  const C = window.CASE;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rich = s => esc(s).replace(/\*(.+?)\*/g, '<em>$1</em>');
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const R = '../';
  const GS = !reduce && window.gsap && window.ScrollTrigger;
  let lenis = null, VEL = 0;
  document.body.dataset.theme = C.theme;

  // every project, in portfolio order: title, kind, one line, picture, colour
  const ORDER = ['raven-soul', 'hunted', 'gen-g', 'fulllife', 'fragzone', 'reset', 'wolverine', 'hades-ii', 'epicurium', 'lego-batman'];
  const PROJ = {
    'raven-soul': ['Raven Soul', 'Student game studio', 'The launch plan of a mobile game made by a 14-student studio.', 'assets/art/raven.jpg', '#9D74FF'],
    'hunted': ['Hunted', 'Publisher pitch', 'A horror game pitched to a publisher, with a concept tested on 15 players.', 'assets/img/hunted/cover.jpg', '#E0393F'],
    'gen-g': ['Gen.G Esports', 'E-commerce audit & UX redesign', 'An esports shop audited, then redesigned in Figma.', 'assets/img/geng/cover.jpg', '#D4AF5A'],
    'fulllife': ['FullLife × EWC 2027', 'Data strategy with SQL', 'Five sales questions answered in SQL, and a data plan for Riyadh.', 'assets/art/fulllife.jpg', '#A8843E'],
    'fragzone': ['FragZone', 'Business plan · I was CEO', 'A business plan for a paintball arena built on game maps.', 'assets/art/fragzone.jpg', '#8FDB5A'],
    'reset': ['RESET by Vanetty', 'Gamified product concept', 'A remix platform that turns an EP into a game.', 'assets/art/reset.jpg', '#F5B700'],
    'wolverine': ["Marvel's Wolverine", 'Global communication plan', 'The global launch plan of an upcoming AAA game.', 'assets/art/wolverine.jpg', '#FFD21F'],
    'hades-ii': ['Hades II', 'Creative brief & launch campaign', 'A creative brief and campaign for a 1.0 launch.', 'assets/art/hades.jpg', '#FF7A3D'],
    'epicurium': ['Epicurium', 'Marketing study', 'A streaming platform for food lovers, priced in three tiers.', 'assets/art/epicurium.jpg', '#9C3A1E'],
    'lego-batman': ['LEGO Batman', 'Launch campaign', 'A launch campaign for families and fans at once.', 'assets/art/lego-city.jpg', '#D62828'],
  };
  const LOGO = { 'Excel': 'excel.svg', 'PowerPoint': 'powerpoint.svg', 'Word': 'word.svg', 'Google Sheets': 'google-sheets.svg', 'Google Slides': 'google-slides.svg', 'Google Docs': 'google-docs.svg', 'Google Forms': 'google-forms.svg', 'MySQL': 'mysql.svg', 'SQL (MySQL)': 'mysql.svg', 'Google Analytics 4': 'ga4.svg', 'SteamDB': 'steamdb.svg', 'Steamworks': 'steamworks.svg', 'itch.io': 'itchio.svg', 'Twitch Tracker': 'twitch.svg', 'Figma': 'figma.svg', 'FigJam': 'figma.svg', 'Miro': 'miro.svg', 'Canva': 'canva.svg', 'CapCut': 'capcut.svg', 'Photoshop': 'photoshop.svg', 'Illustrator': 'illustrator.svg', 'Premiere Pro': 'premiere.svg', 'After Effects': 'aftereffects.svg', 'Notion': 'notion.svg', 'Trello': 'trello.svg', 'Jira': 'jira.svg', 'Microsoft Teams': 'teams.svg', 'Claude': 'claude.svg', 'Gamalytic': 'gamalytic.svg', 'VG Insights': 'vginsights.webp', 'Sensor Tower': 'sensortower.svg', 'AppMagic': 'appmagic.png' };

  // ---------- one viewer for every visual ----------
  const LB = [];
  const lbIndex = (img, cap) => { if (!img) return -1; let i = LB.findIndex(x => x.img === img); if (i < 0) { LB.push({ img, cap }); i = LB.length - 1; } return i; };
  const media = (v, where) => {
    if (!v) return '';
    if (v.video) return `<video muted loop playsinline ${where === 'kv' ? 'autoplay' : ''} poster="${R + v.img}" src="${R + v.video}"></video>`;
    if (v.code) return `<div class="code" data-code="${esc(v.code)}"></div>`;
    if (v.compare) return `<div class="compare" style="--x:50%"><img src="${R + v.compare[0]}" alt="${esc(v.labels?.[0] || 'Before')}"><img class="after" src="${R + v.compare[1]}" alt="${esc(v.labels?.[1] || 'After')}"><span class="tag l">${esc(v.labels?.[0] || 'Before')}</span><span class="tag r">${esc(v.labels?.[1] || 'After')}</span><span class="bar" aria-hidden="true"></span></div>`;
    return `<img src="${R + v.img}" alt="${esc(v.cap || '')}" ${where === 'kv' ? '' : 'loading="lazy"'}>`;
  };
  const facts = (C.facts || []).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  let li0 = 0;
  const letters = C.title.split(' ').map(w => `<span class="w">${[...w].map(ch => `<span class="ch" style="--i:${li0++}" data-c="${esc(ch)}">${esc(ch)}</span>`).join('')}</span>`).join(' ');
  const count = n => typeof n === 'object'
    ? `${esc(n.pre || '')}<span data-to="${n.to}" data-dec="${n.dec || 0}">${reduce ? Number(n.to).toLocaleString('en-US', { minimumFractionDigits: n.dec || 0, maximumFractionDigits: n.dec || 0 }) : '0'}</span>${esc(n.suf || '')}`
    : esc(n);
  const bgw = w => `<span class="bgw" aria-hidden="true">${esc(w)}</span>`;

  // ---------- themed dividers ----------
  const DIV = {
    raven: '<path pathLength="1" d="M0 52 C 180 8, 360 74, 540 36 S 860 4, 1020 40 S 1140 46, 1166 28"/><path pathLength="1" d="M1158 18 l14 10 l14 -12 M1186 16 l10 -6"/>',
    hunted: '<polyline pathLength="1" points="0,38 430,38 455,38 472,10 494,66 514,22 532,38 560,38 574,30 588,38 1200,38"/>',
    geng: '<path pathLength="1" d="M0 35 H560 M640 35 H1200"/><path pathLength="1" d="M600 13 L622 35 L600 57 L578 35 Z"/>',
    fulllife: '<path pathLength="1" d="M0 52 Q150 12 300 46 T600 40 T900 47 T1200 32"/><path pathLength="1" d="M0 64 Q180 36 360 60 T720 56 T1080 60 T1200 54" opacity=".45"/>',
    fragzone: '<path pathLength="1" d="M0 35 H470 l16 -18 H714 l16 18 H1200"/><path pathLength="1" d="M520 50 H680 M540 58 H660"/>',
    reset: () => { let d = 'M0 35'; for (let x = 0; x <= 1200; x += 8) { const a = 4 + 26 * Math.abs(Math.sin(x / 90)) * Math.abs(Math.sin(x / 23)); d += ` L${x} ${35 + (x / 8 % 2 ? a : -a)}`; } return `<path pathLength="1" d="${d}"/>`; },
    wolverine: '<path pathLength="1" d="M520 64 L604 6"/><path pathLength="1" d="M566 66 L650 8"/><path pathLength="1" d="M612 68 L696 10"/>',
    hades: () => { let d = 'M0 50'; for (let x = 0; x < 1200; x += 40) d += ` H${x + 10} V18 H${x + 34} V42 H${x + 18} V30 H${x + 26} V50`; return `<path pathLength="1" d="${d} H1200"/>`; },
    epicurium: '<path pathLength="1" d="M420 44 c 30 -28 60 28 90 0 s 60 28 90 0 s 60 28 90 0 s 60 28 90 0"/><path pathLength="1" d="M560 22 c 10 -10 -6 -18 4 -26 M600 24 c 10 -10 -6 -18 4 -26 M640 22 c 10 -10 -6 -18 4 -26" opacity=".6"/>',
    lego: () => [...Array(24)].map((_, i) => `<circle cx="${30 + i * 49}" cy="35" r="13" style="transition-delay:${i * 40}ms"/>`).join(''),
  };
  const divider = () => { const d = DIV[C.theme]; return d ? `<svg class="div" viewBox="0 0 1200 70" aria-hidden="true">${typeof d === 'function' ? d() : d}</svg>` : ''; };

  // ---------- page ----------
  const deckBtn = C.deck ? `<a class="btn solid" href="${R + C.deck}">Watch the deck${C.deckCount ? `, ${C.deckCount} slides` : ''}</a>` : '';
  const allBtn = (C.slides || []).length ? `<button class="btn ${C.deck ? '' : 'solid'}" type="button" data-all>See all ${C.slides.length} slides</button>` : '';
  let html = `
  <header class="chero" id="top"><canvas class="fx" aria-hidden="true"></canvas>
    <div class="wrap">
      <div class="htx">
        <span class="lbl">${esc(C.kind)}</span>
        <h1 class="${C.title.length > 13 ? 'long' : ''}" aria-label="${esc(C.title)}">${letters}</h1>
        <p class="line">${esc(C.line)}</p>
        <dl class="facts">${facts}</dl>
        <div class="btns">${deckBtn}${allBtn}<a class="btn" href="#how">How I worked</a></div>
        <p class="note">School project. ${esc(C.honest)}</p>
      </div>
      <div class="kvw"><figure class="kv">${media(C.hero, 'kv')}</figure></div>
    </div>
    <span class="cue" aria-hidden="true"></span>
  </header>`;

  // ---------- the project in one minute: everything a recruiter needs, in one place ----------
  const B = C.brief || {}, X = C.context || {};
  const numsHtml = (C.numbers || []).map((n, i) => `<div class="onum${String(n.n).length > 7 ? ' long' : ''}" style="--k:${i}"><b>${count(n.n)}</b><span>${esc(n.label)}</span></div>`).join('');
  const statsHtml = (X.stats || []).map((s, i) => `<div class="cst${String(s.n).length > 6 ? ' long' : ''}" style="--k:${i}"><b>${count(s.n)}</b><span>${esc(s.label)}</span></div>`).join('');
  html += `
  <section class="sec ov" id="overview">${bgw('Overview')}<div class="wrap">
    <span class="lbl rv">The project in one minute</span>
    <div class="ovgrid">
      <div class="cell c-brief rv" style="--k:0"><h4>The brief</h4><p class="ask split">${rich(B.ask || C.line)}</p>${B.limits ? `<ul class="chips">${B.limits.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>
      <div class="cell c-nums rv" style="--k:1"><h4>In numbers</h4><div class="onums">${numsHtml}</div>${C.numbersNote ? `<p class="src">${esc(C.numbersNote)}</p>` : ''}</div>
      ${X.title ? `<div class="cell c-ctx rv" style="--k:2"><h4>The context</h4><p class="ctxt split"><b>${esc(X.title)}</b> ${esc(X.lead || '')}</p>${statsHtml ? `<div class="cstats">${statsHtml}</div>` : ''}${X.text ? `<p class="src">${esc(X.text)}</p>` : ''}</div>` : ''}
      <div class="cell c-skills rv" style="--k:3"><h4>Skills</h4><div class="tags">${(C.skills || []).map((s, i) => `<span style="--k:${i}">${esc(s)}</span>`).join('')}</div>
        ${(C.tools || []).length ? `<h4 class="gap">Tools</h4><div class="tags">${C.tools.map((t, i) => `<span style="--k:${i}">${LOGO[t] ? `<img src="${R}assets/logos/tools/${LOGO[t]}" alt="">` : ''}${esc(t)}</span>`).join('')}</div>` : ''}
        <p class="honest">School project. ${esc(C.honest)}</p></div>
      ${C.delivered ? `<div class="cell c-del rv" style="--k:4"><h4>${esc(C.deliveredTitle || 'What I delivered')}</h4><ol class="dlist">${C.delivered.map((d, i) => `<li style="--k:${i}"><button type="button" data-lb="${lbIndex(d.img, d.t)}"><span class="dt"><img src="${R + d.img}" alt="" loading="lazy"></span><span class="dx"><b>${esc(d.t)}</b><small>${esc(d.p)}</small></span></button></li>`).join('')}</ol></div>` : ''}
    </div>
  </div></section>
  <div class="mq" aria-hidden="true"><div class="mrow">${[...Array(2)].map(() => `<span>${[C.kind, ...(C.skills || [])].map(t => `<b>${esc(t)}</b><i></i>`).join('')}</span>`).join('')}</div><div class="mrow rev">${[...Array(2)].map(() => `<span>${(C.steps || []).map(t => `<b>${esc(t.t)}</b><i></i>`).join('')}</span>`).join('')}</div></div>`;

  if (C.strip) html += `
  <section class="sec" id="story">${bgw(C.strip.label || 'The idea')}<div class="wrap">
    <span class="lbl rv">${esc(C.strip.label || 'The idea')}</span>
    <h2 class="rv">${esc(C.strip.title)}</h2>
    ${C.strip.lead ? `<p class="lead split">${esc(C.strip.lead)}</p>` : ''}
  </div>
  <div class="hstrip" tabindex="0" data-lenis-prevent-wheel aria-label="${esc(C.strip.title)}, scroll sideways">${C.strip.items.map((it, i) => `<figure class="rv" style="--k:${i}"><button type="button" data-lb="${lbIndex(it.img, it.t + ': ' + it.s)}"><img src="${R + it.img}" alt="" loading="lazy"></button><figcaption><b>${esc(it.t)}</b><span>${esc(it.s)}</span></figcaption></figure>`).join('')}</div>
  ${C.strip.note ? `<div class="wrap"><p class="snote">${esc(C.strip.note)}</p></div>` : ''}
  </section>`;

  html += `
  <section class="sec" id="how">${bgw('Process')}<div class="wrap">
    <span class="lbl rv">How I worked</span>
    <h2 class="rv">${esc(C.howTitle || 'From the brief to the pitch, step by step')}</h2>
    <div class="steps">
      <div class="list">${C.steps.map((s, i) => { if (s.v?.img) lbIndex(s.v.img, s.v.cap || s.t);
        return `<article class="step" data-n="${String(i + 1).padStart(2, '0')}" data-k="${i}"><h3>${esc(s.t)}</h3><p>${esc(s.p)}</p>${s.li ? `<ul>${s.li.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}<div class="mob" style="position:relative;aspect-ratio:16/9">${media(s.v)}</div></article>`; }).join('')}</div>
      <div class="stage" aria-live="polite">${C.steps.map((s, i) => `<div class="layer ${s.v?.fit === 'contain' ? 'contain' : ''}" data-k="${i}">${media(s.v)}${s.v?.cap ? `<span class="cap">${esc(s.v.cap)}</span>` : ''}</div>`).join('')}<span class="snum" aria-hidden="true"></span><button class="zoom" type="button">Enlarge</button></div>
    </div>
  </div></section>`;

  html += `${divider()}
  <section class="sec" id="shows">${bgw('Takeaways')}<div class="wrap">
    <span class="lbl rv">What it shows</span>
    <h2 class="rv">${esc(C.showsTitle || 'What this project says about how I work')}</h2>
    <div class="takes">${(C.takeaways || []).map((t, i) => `<p class="take rv" style="--k:${i}"><span class="tn">${String(i + 1).padStart(2, '0')}</span><span class="split">${esc(t)}</span></p>`).join('')}</div>
  </div></section>`;

  const slideStart = LB.length;
  if ((C.slides || []).length) html += `
  <section class="sec" id="slides">${bgw('Slides')}<div class="wrap">
    <span class="lbl rv">Every slide</span>
    <h2 class="rv">${esc(C.slidesTitle || 'The deck, slide by slide')}</h2>
    <div class="slides">${C.slides.map((s, i) => `<button type="button" class="rv" style="--k:${i % 8}" data-lb="${lbIndex(s.img, s.cap)}" aria-label="${esc(s.cap)}"><img src="${R + s.img}" alt="" loading="lazy"></button>`).join('')}</div>
  </div></section>`;

  // the end: any project, the top of this page, or the portfolio
  const at = ORDER.indexOf(C.id), others = [...ORDER.slice(at + 1), ...ORDER.slice(0, at)];
  html += `
  <section class="sec more" id="more">${bgw('Next')}<div class="wrap">
    <span class="lbl rv">Keep exploring</span>
    <h2 class="rv">Pick the next project</h2>
    <div class="mgrid">${others.map((id, i) => { const p = PROJ[id]; return `<a class="mcard rv ${i ? '' : 'first'}" style="--k:${i};--pc:${p[4]}" href="${id}.html"><span class="mi"><img src="${R + p[3]}" alt="" loading="lazy"></span><span class="mt">${i ? '' : '<em>Next</em>'}<small>${esc(p[1])}</small><b>${esc(p[0])}</b><span>${esc(p[2])}</span></span></a>`; }).join('')}</div>
    <div class="btns end rv"><a class="btn" href="#top" data-top>Back to the top</a><a class="btn solid" href="${R}index.html#work">Back to the portfolio</a></div>
  </div></section>
  <footer class="foot"><div class="wrap"><span>Duarte Nunes · School projects, Gaming Business School</span><a href="${R}index.html">duarte-nunes-borges.github.io</a></div></footer>`;

  $('main').innerHTML = html;
  document.title = `${C.title} · Duarte Nunes`;
  $('.cnav .t').textContent = C.title;

  // ---------- projects menu in the top bar ----------
  const back = $('.cnav a.back');
  const menuBtn = document.createElement('button'); menuBtn.type = 'button'; menuBtn.className = 'mbtn'; menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.innerHTML = '<i aria-hidden="true"></i>Projects';
  back.replaceWith(menuBtn);
  const menu = document.createElement('div'); menu.className = 'pmenu'; menu.setAttribute('role', 'dialog'); menu.setAttribute('aria-label', 'All projects'); menu.hidden = true;
  menu.innerHTML = `<div class="pm-in"><div class="pm-list"><a class="pm-home" href="${R}index.html">← Portfolio home</a><ol>${ORDER.map((id, i) => { const p = PROJ[id]; return `<li style="--k:${i};--pc:${p[4]}"><a href="${id}.html" data-id="${id}" ${id === C.id ? 'aria-current="page"' : ''}><b>${esc(p[0])}</b><small>${esc(p[1])}</small></a></li>`; }).join('')}</ol></div><div class="pm-view" aria-hidden="true">${ORDER.map(id => `<img src="${R + PROJ[id][3]}" alt="" data-id="${id}" loading="lazy">`).join('')}</div></div>`;
  document.body.append(menu);
  const pv = id => $$('.pm-view img', menu).forEach(im => im.classList.toggle('on', im.dataset.id === id));
  const openMenu = o => { if (lenis) o ? lenis.stop() : lenis.start(); menu.hidden = false; requestAnimationFrame(() => menu.classList.toggle('open', o)); menuBtn.setAttribute('aria-expanded', o); document.body.classList.toggle('menu-open', o); if (o) { pv(C.id); $('a[aria-current]', menu)?.focus(); } else setTimeout(() => { if (!menu.classList.contains('open')) menu.hidden = true; }, 500); };
  menuBtn.onclick = () => openMenu(!menu.classList.contains('open'));
  $$('ol a', menu).forEach(a => { a.addEventListener('mouseenter', () => pv(a.dataset.id)); a.addEventListener('focus', () => pv(a.dataset.id)); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { openMenu(false); menuBtn.focus(); } });

  // ---------- curtain: opens on arrival, closes before leaving ----------
  const cur = document.createElement('div'); cur.className = 'curtain'; cur.setAttribute('aria-hidden', 'true');
  cur.innerHTML = `${'<i></i>'.repeat(6)}<b class="ct">${esc(C.title)}</b><span class="cn"></span>`;
  document.body.prepend(cur);
  const start = () => { document.body.classList.add('go'); };
  if (reduce) { cur.remove(); start(); }
  else {
    document.body.classList.add('intro');
    if (C.theme === 'fulllife') { const cn = $('.cn', cur), t0 = performance.now(); const f = n => { const k = clamp((n - t0) / 650); cn.textContent = `Loading data · ${Math.round(k * 100)}%`; if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
    if (C.theme === 'fragzone') $('.cn', cur).textContent = 'Loading map…';
    setTimeout(() => { cur.classList.add('out'); start(); }, 720);
    setTimeout(() => { cur.classList.add('gone'); document.body.classList.remove('intro'); }, 1900);
  }
  const leave = (href, color) => {
    if (reduce) { location.href = href; return; }
    cur.classList.remove('out', 'gone'); cur.style.setProperty('--cc', color); $('.ct', cur).textContent = ''; $('.cn', cur).textContent = '';
    void cur.offsetWidth; cur.classList.add('cover');
    try { sessionStorage.setItem('dn-cc', color); } catch (e) {}
    setTimeout(() => { location.href = href; }, 620);
  };
  addEventListener('pageshow', e => { if (e.persisted) { cur.classList.remove('cover'); cur.classList.add('out', 'gone'); } });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const href = a.getAttribute('href');
    if (a.hasAttribute('data-top')) { e.preventDefault(); lenis ? lenis.scrollTo(0, { duration: 1.6 }) : scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); return; }
    if (href.startsWith('#')) { const t = document.querySelector(href); if (t && lenis) { e.preventDefault(); lenis.scrollTo(t, { offset: -70, duration: 1.4 }); } return; }
    if (!/\.html/.test(href)) return;
    const id = (href.match(/([a-z-]+)\.html/) || [])[1];
    if (/decks\//.test(href)) return;
    e.preventDefault(); openMenu(false);
    leave(href, PROJ[id]?.[4] || '#111216');
  });

  // ---------- hero title: each world writes it its own way ----------
  if (!reduce && ['fragzone', 'reset', 'fulllife'].includes(C.theme)) {
    const G = C.theme === 'fulllife' ? '0123456789' : '!<>-_\\/[]{}=+*^?#ABCDEFGHJKLMNOPQRSTUVWXYZ';
    $$('.chero .ch').forEach((s, i) => { const fin = s.dataset.c; let n = 0; const end = 14 + i * 2; const iv = setInterval(() => { if (!document.body.classList.contains('go')) return; n++; s.textContent = n >= end ? fin : G[Math.floor(Math.random() * G.length)]; if (n >= end) clearInterval(iv); }, 38); });
  }

  // ---------- top bar ----------
  const nav = $('.cnav');
  // ---------- scroll-linked motion: hero, big words, step rail ----------
  const hero = $('.chero'), list = $('.steps .list'), words = $$('.bgw');
  let rq = 0;
  const onScroll = () => {
    rq = 0; const y = scrollY, H = innerHeight;
    nav.classList.toggle('solid', y > 40); nav.style.setProperty('--p', (y / Math.max(1, document.documentElement.scrollHeight - H)).toFixed(4));
    if (reduce || GS) { if (list) { const r = list.getBoundingClientRect(); list.style.setProperty('--sp', clamp((H * .5 - r.top) / r.height).toFixed(3)); } return; }
    hero.style.setProperty('--hp', clamp(y / (hero.offsetHeight * .9)).toFixed(3));
    words.forEach(w => { const r = w.parentElement.getBoundingClientRect(); const k = clamp((H - r.top) / (H + r.height)); w.style.transform = `translate3d(${(.5 - k) * 40}%, 0, 0)`; });
    if (list) { const r = list.getBoundingClientRect(); list.style.setProperty('--sp', clamp((H * .5 - r.top) / r.height).toFixed(3)); }
  };
  addEventListener('scroll', () => { if (!rq) rq = requestAnimationFrame(onScroll); }, { passive: true }); onScroll();

  // ---------- headings: each word rises out of its own mask ----------
  $$('.sec h2').forEach(h => { let i = 0; h.innerHTML = h.textContent.split(' ').map(w => `<span class="wm"><span style="--i:${i++}">${esc(w)}</span></span>`).join(' '); });

  // ---------- reveals, counters, dividers ----------
  const counters = el => $$('[data-to]', el).forEach(n => {
    const to = +n.dataset.to, dec = +n.dataset.dec, t0 = performance.now(), D = 1600;
    const f = now => { const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 4); n.textContent = (to * e).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); if (k < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  });
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; e.target.classList.add('in'); if (!reduce) counters(e.target); io.unobserve(e.target); }), { rootMargin: '0px 0px -12% 0px' });
  $$('.rv, .div').forEach(n => io.observe(n));
  if (reduce) $$('.rv, .div').forEach(n => n.classList.add('in'));

  // ---------- steps: the stage follows the step at mid-screen ----------
  const layers = $$('.stage .layer'), steps = $$('.step'), stage = $('.stage'), snum = $('.snum');
  let cur0 = -1, hitT = 0;
  const typeCode = el => {
    if (!el || el.dataset.done) return; el.dataset.done = 1;
    const src = el.dataset.code, hl = s => esc(s).replace(/(--[^\n]*)/g, '<span class="c">$1</span>').replace(/\b(WITH|AS|SELECT|FROM|JOIN|LEFT|ON|WHERE|GROUP BY|ORDER BY|HAVING|CASE|WHEN|THEN|ELSE|END|SUM|COUNT|AVG|ROUND|MAX|MIN|LOWER|TRIM|UNION ALL|AND|IN|IS|NOT|NULL|DESC)\b/g, '<span class="k">$1</span>');
    if (reduce) { el.innerHTML = hl(src); return; }
    let i = 0; const step = () => { i = Math.min(src.length, i + 3); el.textContent = src.slice(0, i); if (i < src.length) requestAnimationFrame(step); else el.innerHTML = hl(src); }; step();
  };
  const show = k => {
    if (k === cur0) return; const first = cur0 < 0; cur0 = k;
    steps.forEach((s, i) => s.classList.toggle('on', i === k));
    layers.forEach((l, i) => { l.classList.toggle('on', i === k); const v = $('video', l); if (v) i === k ? v.play().catch(() => {}) : v.pause(); });
    typeCode($('.code', layers[k]));
    if (snum) snum.textContent = String(k + 1).padStart(2, '0');
    if (!first && !reduce && stage) { stage.classList.remove('hit'); void stage.offsetWidth; stage.classList.add('hit'); clearTimeout(hitT); hitT = setTimeout(() => stage.classList.remove('hit'), 900); }
  };
  let tick = 0;
  const pickStep = () => { tick = 0; const mid = innerHeight * .5; let k = 0; steps.forEach((st, i) => { if (st.getBoundingClientRect().top < mid) k = i; }); show(k); };
  addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(pickStep); }, { passive: true });
  addEventListener('resize', pickStep);
  show(0); pickStep();
  const mio = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; typeCode($('.code', e.target)); const v = $('video', e.target); if (v) v.play().catch(() => {}); }), { threshold: .4 });
  $$('.step .mob').forEach(m => mio.observe(m));

  // before / after: drag anywhere on the picture
  $$('.compare').forEach(c => {
    const set = x => { const r = c.getBoundingClientRect(); c.style.setProperty('--x', clamp((x - r.left) / r.width, 0, 1) * 100 + '%'); };
    let drag = false;
    c.addEventListener('pointerdown', e => { drag = true; c.setPointerCapture(e.pointerId); set(e.clientX); });
    c.addEventListener('pointermove', e => { if (drag) set(e.clientX); });
    c.addEventListener('pointerup', () => drag = false);
    if (!reduce) { let t = 0; const hint = () => { if (drag || t > 1) return; t += .008; c.style.setProperty('--x', (50 + Math.sin(t * Math.PI * 2) * 18) + '%'); requestAnimationFrame(hint); }; new IntersectionObserver(([e], o) => { if (e.isIntersecting) { hint(); o.disconnect(); } }, { threshold: .6 }).observe(c); }
  });

  // sideways strip: drag with the mouse
  $$('.hstrip').forEach(h => { let x0 = 0, s0 = 0, down = false, moved = false;
    h.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; x0 = e.clientX; s0 = h.scrollLeft; });
    addEventListener('pointermove', e => { if (!down) return; const d = e.clientX - x0; if (Math.abs(d) > 4) moved = true; h.scrollLeft = s0 - d; });
    addEventListener('pointerup', () => { down = false; });
    h.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); } }, true); });

  // ---------- viewer ----------
  const dlg = document.createElement('dialog'); dlg.className = 'lb';
  dlg.innerHTML = `<div class="in"><div class="top"><span class="n"></span><button class="x" type="button" aria-label="Close">×</button></div><div class="mid"><button class="nv p" type="button" aria-label="Previous">‹</button><figure><img alt=""><figcaption></figcaption></figure><button class="nv q" type="button" aria-label="Next">›</button></div><div></div></div>`;
  document.body.append(dlg);
  let li = 0;
  const lb = i => { li = (i + LB.length) % LB.length; const s = LB[li]; const im = $('img', dlg); im.classList.remove('sw'); void im.offsetWidth; im.classList.add('sw'); im.src = R + s.img; im.alt = s.cap || ''; $('figcaption', dlg).textContent = s.cap || ''; $('.n', dlg).textContent = `${li + 1} / ${LB.length}`; if (!dlg.open) { dlg.showModal(); lenis?.stop(); } };
  dlg.addEventListener('close', () => lenis?.start());
  $('.x', dlg).onclick = () => dlg.close(); $('.p', dlg).onclick = () => lb(li - 1); $('.q', dlg).onclick = () => lb(li + 1);
  dlg.addEventListener('click', e => { if (e.target.classList.contains('in') || e.target.tagName === 'FIGURE') dlg.close(); });
  dlg.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') lb(li - 1); if (e.key === 'ArrowRight') lb(li + 1); });
  $$('[data-lb]').forEach(b => b.addEventListener('click', () => lb(+b.dataset.lb)));
  const all = $('[data-all]'); if (all) all.onclick = () => lb(slideStart);
  $('.stage .zoom').onclick = () => { const s = C.steps[cur0]?.v; const i = s?.img ? LB.findIndex(x => x.img === s.img) : -1; lb(i >= 0 ? i : 0); };


  // =====================================================================
  // GSAP + Lenis: smooth scroll and scroll-driven motion (when loaded)
  // =====================================================================
  if (GS) {
    const { gsap, ScrollTrigger } = window; gsap.registerPlugin(ScrollTrigger); if (window.SplitText) gsap.registerPlugin(window.SplitText);
    document.body.classList.add('gs');
    if (window.Lenis) { lenis = new window.Lenis({ lerp: .09, wheelMultiplier: 1, smoothWheel: true }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); if (document.body.classList.contains('intro')) { lenis.stop(); setTimeout(() => lenis.start(), 1300); } }

    // hero: the text lifts away, the picture comes forward and tilts, the scene fades
    gsap.timeline({ scrollTrigger: { trigger: '.chero', start: 'top top', end: 'bottom top', scrub: .6 } })
      .to('.htx', { yPercent: -18, opacity: 0, ease: 'none' }, 0)
      .to('.kvw', { y: 140, scale: .82, rotateX: 22, transformPerspective: 1400, transformOrigin: '50% 0%', ease: 'none' }, 0)
      .to('canvas.fx', { opacity: .15, ease: 'none' }, 0);

    // big outlined words: slide across as each section passes
    $$('.bgw').forEach(w => gsap.fromTo(w, { xPercent: 12 }, { xPercent: -38, ease: 'none', scrollTrigger: { trigger: w.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));

    // paragraphs that matter come in line by line
    if (window.SplitText) $$('.split').forEach(el => window.SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true, onSplit: self => gsap.from(self.lines, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: el, start: 'top 88%', once: true } }) }));

    // overview cells: unfold one after the other
    gsap.utils.toArray('.ovgrid .cell').forEach((c, i) => gsap.fromTo(c, { clipPath: 'inset(0 0 100% 0 round 22px)', y: 40 }, { clipPath: 'inset(0 0 0% 0 round 22px)', y: 0, duration: 1.2, ease: 'expo.out', delay: (i % 2) * .12, scrollTrigger: { trigger: c, start: 'top 90%', once: true } }));
    gsap.utils.toArray('.dlist li').forEach((li, i) => gsap.from(li, { y: 30, opacity: 0, duration: .8, ease: 'power3.out', delay: .3 + i * .07, scrollTrigger: { trigger: '.dlist', start: 'top 90%', once: true } }));

    // the storyboard scrolls sideways while the page scrolls down
    const strip = $('.hstrip');
    if (strip && innerWidth > 980) {
      strip.classList.add('pinx'); $('#story').classList.add('pinsec');
      const dist = () => Math.max(0, strip.scrollWidth - innerWidth + 60);
      const tw = gsap.to(strip, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '#story', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: .8, invalidateOnRefresh: true, anticipatePin: 1 } });
      $$('figure', strip).forEach(fg => gsap.fromTo($('img', fg), { xPercent: -8, scale: 1.16 }, { xPercent: 8, ease: 'none', scrollTrigger: { trigger: fg, containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } }));
    }

    // grids: pictures uncover themselves
    ScrollTrigger.batch('.slides button, .mcard', { start: 'top 92%', once: true, onEnter: els => gsap.fromTo(els, { clipPath: 'inset(100% 0 0 0 round 14px)', y: 50 }, { clipPath: 'inset(0% 0 0 0 round 14px)', y: 0, duration: 1.1, ease: 'expo.out', stagger: .07 }) });
    ScrollTrigger.batch('.take', { start: 'top 88%', once: true, onEnter: els => gsap.from(els, { y: 60, opacity: 0, duration: 1, ease: 'expo.out', stagger: .12 }) });

    // the steps' visual: a slow drift while you read, a punch when the step changes
    const stg = $('.stage'); if (stg) gsap.fromTo(stg, { rotateY: -6, rotateX: 4, transformPerspective: 1600 }, { rotateY: 6, rotateX: -4, ease: 'none', scrollTrigger: { trigger: '.steps', start: 'top center', end: 'bottom center', scrub: true } });

    // speed of the scroll leans the pictures, speeds up the scene and the keyword bands
    const lean = gsap.utils.toArray('.slides button, .mcard, .dlist .dt, .hstrip figure');
    const setters = lean.map(el => gsap.quickTo(el, 'skewY', { duration: .5, ease: 'power3' }));
    let mx = 0, dir = 1;
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: self => { const v = self.getVelocity(); VEL = Math.min(2, Math.abs(v) / 2500); dir = self.direction; const sk = gsap.utils.clamp(-5, 5, v / -400); setters.forEach(q => q(sk)); } });
    gsap.ticker.add(() => { VEL *= .93; if (VEL < .03) setters.forEach(q => q(0)); });
    // keyword bands: two rows, opposite ways, faster when you scroll
    const rows = $$('.mq .mrow'); const pos = rows.map(() => 0);
    gsap.ticker.add((t, dt) => rows.forEach((r, i) => { const w = r.firstElementChild.offsetWidth || 1; pos[i] -= (i ? -1 : 1) * dir * (0.6 + VEL * 6) * dt / 16; pos[i] = ((pos[i] % w) + w) % w; r.style.transform = `translate3d(${-pos[i]}px,0,0)`; }));

    // the end grid: a small lift for the next project card
    const first = $('.mcard.first'); if (first) gsap.fromTo($('img', first), { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: first, start: 'top bottom', end: 'bottom top', scrub: true } });

    addEventListener('load', () => ScrollTrigger.refresh());
  }

  // ---------- hero scenes: one per world ----------
  const cv = $('canvas.fx'), ctx = cv.getContext('2d');
  let W = 0, H = 0; const dpr = Math.min(2, devicePixelRatio || 1);
  const size = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); addEventListener('resize', size);
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const glow = (x, y, r, c, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, 'transparent'); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.28); ctx.fill(); };
  const motes = o => {
    const P = [...Array(o.n)].map(() => ({ x: rnd(0, 1), y: rnd(0, 1), r: rnd(o.r[0], o.r[1]), s: rnd(.4, 1), c: pick(o.c), p: rnd(0, 6.28) }));
    return t => P.forEach(p => {
      const sp = 1 + VEL * 3; p.x += o.vx * p.s / 1000 * sp; p.y += o.vy * p.s / 1000 * sp;
      if (p.y < -.05) p.y = 1.05; if (p.y > 1.05) p.y = -.05; if (p.x > 1.05) p.x = -.05; if (p.x < -.05) p.x = 1.05;
      const x = p.x * W + Math.sin(t * o.wob + p.p) * 12, y = p.y * H, a = o.a * (o.tw ? .5 + .5 * Math.sin(t * 3 + p.p * 5) : 1);
      if (o.glow) { ctx.globalAlpha = a * .25; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(x, y, p.r * 4, 0, 6.28); ctx.fill(); }
      ctx.globalAlpha = a; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(x, y, p.r, 0, 6.28); ctx.fill();
    });
  };
  // something that happens every few seconds: returns 0..1 progress of the current event, or -1
  const every = (gap, dur) => { let next = rnd(.8, 2), s = -1, data = null; return (t, make) => { if (s < 0 && t > next) { s = t; data = make(); } if (s >= 0) { const k = (t - s) / dur; if (k > 1) { s = -1; next = t + gap * rnd(.7, 1.3); return [-1]; } return [k, data]; } return [-1]; }; };

  const SCENE = {
    raven: (() => { const m = motes({ n: 70, c: ['#9D74FF', '#5EE6FF', '#C9B6FF'], r: [1, 2.6], vx: 0, vy: -1.6, wob: .8, a: .8, glow: true, tw: true }), ev = every(6, 5.5);
      return t => { m(t); const [k, f] = ev(t, () => ({ y: rnd(.12, .5), n: 7 + Math.floor(rnd(0, 5)), s: rnd(.8, 1.3) }));
        if (k >= 0) { ctx.strokeStyle = '#D9CCFF'; ctx.lineWidth = 1.6; for (let i = 0; i < f.n; i++) { const row = Math.abs(i - f.n / 2); const x = -80 + k * (W + 200) - row * 26 * f.s, y = f.y * H + row * 14 * f.s + Math.sin(t * 2 + i) * 4, fl = Math.sin(t * 14 + i * 1.7) * 5 * f.s; ctx.globalAlpha = .7 * Math.sin(k * Math.PI); ctx.beginPath(); ctx.moveTo(x - 8 * f.s, y - fl); ctx.quadraticCurveTo(x - 4 * f.s, y - fl * .3, x, y); ctx.quadraticCurveTo(x + 4 * f.s, y - fl * .3, x + 8 * f.s, y - fl); ctx.stroke(); } } }; })(),
    hunted: (() => { const m = motes({ n: 90, c: ['#F2E6D0'], r: [.6, 1.6], vx: .3, vy: .5, wob: .4, a: .35 }), ev = every(4.5, 2.6);
      return t => { m(t); const [k, e] = ev(t, () => ({ x: rnd(.08, .92), y: rnd(.2, .85), s: rnd(.7, 1.4) }));
        if (k >= 0) { const a = Math.min(1, k * 5, (1 - k) * 4), blink = Math.abs(Math.sin(k * 11)) < .12 ? .1 : 1, x = e.x * W, y = e.y * H, d = 16 * e.s;
          [x - d, x + d].forEach(ex => { glow(ex, y, 26 * e.s, 'rgba(224,57,63,.9)', a * .5); ctx.globalAlpha = a; ctx.fillStyle = '#FF6A5A'; ctx.beginPath(); ctx.ellipse(ex, y, 5 * e.s, 3.2 * e.s * blink, 0, 0, 6.28); ctx.fill(); }); }
        if (Math.sin(t * 7) > .985) { ctx.globalAlpha = .16; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); } }; })(),
    geng: (() => { const m = motes({ n: 60, c: ['#D4AF5A', '#FFE6A6'], r: [.8, 2], vx: .2, vy: -.6, wob: .5, a: .7, tw: true }), ev = every(5, 1.6);
      return t => { m(t); const [k] = ev(t, () => 1); if (k >= 0) { const x = -W * .4 + k * W * 1.8; const g = ctx.createLinearGradient(x - 160, 0, x + 160, 0); g.addColorStop(0, 'transparent'); g.addColorStop(.5, 'rgba(255,230,166,.16)'); g.addColorStop(1, 'transparent'); ctx.globalAlpha = 1; ctx.save(); ctx.transform(1, 0, -.4, 1, 0, 0); ctx.fillStyle = g; ctx.fillRect(x - 160, 0, 320 + H, H); ctx.restore(); } }; })(),
    fulllife: (() => { const m = motes({ n: 160, c: ['#A8843E', '#C9A86A', '#8A6A2E'], r: [.5, 1.4], vx: 9, vy: .6, wob: .3, a: .55 }), B = [...Array(46)].map((_, i) => rnd(.15, 1) * (.5 + .5 * Math.sin(i / 4)) + .1);
      return t => { m(t); const grow = Math.min(1, t / 2.2), bw = W / B.length; ctx.fillStyle = '#A8843E'; B.forEach((b, i) => { const h = H * .3 * b * grow * (.85 + .15 * Math.sin(t * .8 + i)); ctx.globalAlpha = .1; ctx.fillRect(i * bw + 2, H - h, bw - 4, h); });
        ctx.globalAlpha = .2; ctx.strokeStyle = '#A8843E'; ctx.lineWidth = 1.4; for (let k = 0; k < 3; k++) { ctx.beginPath(); for (let x = 0; x <= W; x += 16) { const y = H * (.6 + k * .08) + Math.sin(x / 140 + t * .4 + k) * 14; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); } }; })(),
    fragzone: (() => { let tx = .7, ty = .4, x = .5, y = .5, lock = 0, nt = 0;
      return t => { const hz = H * .58, c = '#8FDB5A'; ctx.strokeStyle = c; ctx.lineWidth = 1; for (let i = -14; i <= 14; i++) { ctx.globalAlpha = .22; ctx.beginPath(); ctx.moveTo(W / 2 + i * 18, hz); ctx.lineTo(W / 2 + i * W * .16, H); ctx.stroke(); } for (let k = 0; k < 14; k++) { const z = ((k + t * .7) % 14) / 14, yy = hz + (H - hz) * z * z; ctx.globalAlpha = .1 + .3 * z; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke(); } ctx.globalAlpha = .5; ctx.fillStyle = c; ctx.fillRect(0, hz, W, 1);
        if (t > nt) { tx = rnd(.1, .9); ty = rnd(.15, .8); nt = t + rnd(2, 3.5); lock = 0; } x += (tx - x) * .045; y += (ty - y) * .045; const near = Math.hypot(tx - x, ty - y) < .01; lock = near ? Math.min(1, lock + .04) : 0;
        const cx = x * W, cy = y * H, r = 34 - lock * 10; ctx.globalAlpha = .55; ctx.strokeStyle = lock > .5 ? '#B8FF5A' : c; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.28); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx - r - 14, cy); ctx.lineTo(cx - 8, cy); ctx.moveTo(cx + 8, cy); ctx.lineTo(cx + r + 14, cy); ctx.moveTo(cx, cy - r - 14); ctx.lineTo(cx, cy - 8); ctx.moveTo(cx, cy + 8); ctx.lineTo(cx, cy + r + 14); ctx.stroke();
        if (lock > .5) { ctx.globalAlpha = .7 * lock; ctx.fillStyle = '#B8FF5A'; ctx.font = '700 11px "Chakra Petch", monospace'; ctx.fillText('TARGET LOCKED', cx + r + 10, cy - r); } }; })(),
    reset: t => { const n = 64, bw = W / n; for (let i = 0; i < n; i++) { const h = (Math.abs(Math.sin(i * .37 + t * 2.1)) * .6 + Math.abs(Math.sin(i * .11 - t * 1.3)) * .4) * H * .32; ctx.globalAlpha = .28; ctx.fillStyle = i % 2 ? '#F5B700' : '#FF4FD8'; ctx.fillRect(i * bw + 1, H - h, bw - 3, h); }
      const cx = W * .82, cy = H * .3, R0 = Math.min(W, H) * .32; ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * .9); ctx.strokeStyle = '#F4F4F0'; for (let r = R0 * .3; r < R0; r += 7) { ctx.globalAlpha = .05 + (r / R0) * .05; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 0, r, 0, 5.6); ctx.stroke(); } ctx.globalAlpha = .5; ctx.fillStyle = '#F5B700'; ctx.beginPath(); ctx.arc(0, 0, R0 * .22, 0, 6.28); ctx.fill(); ctx.globalAlpha = .9; ctx.fillStyle = '#101012'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, 6.28); ctx.fill(); ctx.restore(); },
    wolverine: (() => { const S = [...Array(40)].map(() => ({ x: rnd(0, 1), y: rnd(0, 1), l: rnd(8, 26), s: rnd(.4, 1) })), ev = every(4.2, 1.1);
      return t => { S.forEach(p => { p.x += .0016 * p.s; p.y -= .0024 * p.s; if (p.y < -.05 || p.x > 1.05) { p.x = rnd(-.1, .9); p.y = 1.05; } ctx.globalAlpha = .55; ctx.strokeStyle = p.s > .7 ? '#FFD21F' : '#D7261E'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(p.x * W, p.y * H); ctx.lineTo(p.x * W - p.l * .6, p.y * H + p.l); ctx.stroke(); });
        const [k, e] = ev(t, () => ({ x: rnd(.15, .7) * W, y: rnd(.1, .4) * H })); if (k >= 0) { const draw = Math.min(1, k * 4), fade = k < .3 ? 1 : 1 - (k - .3) / .7; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const x0 = e.x + i * 46, y0 = e.y + i * 8, x1 = x0 + 260 * draw, y1 = y0 + 320 * draw; ctx.globalAlpha = .85 * fade; ctx.strokeStyle = '#FFD21F'; ctx.lineWidth = 5 - i; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); glow(x1, y1, 30, 'rgba(255,210,31,.8)', .4 * fade * (1 - draw * .3)); } ctx.lineCap = 'butt'; } }; })(),
    hades: (() => { const m = motes({ n: 110, c: ['#FF7A3D', '#FFB15C', '#E2361A'], r: [.8, 2.4], vx: .4, vy: -2.4, wob: 1.4, a: .8, glow: true, tw: true });
      return t => { glow(W * .25, H * 1.05, H * .7, 'rgba(255,106,43,.55)', .35 + .1 * Math.sin(t * 2.3)); glow(W * .8, H * 1.1, H * .6, 'rgba(226,54,26,.5)', .3 + .1 * Math.sin(t * 1.7 + 1)); m(t); }; })(),
    epicurium: (() => { const D = [...Array(26)].map(() => ({ x: rnd(0, 1), y: rnd(0, 1), r: rnd(1.5, 3.5), s: rnd(.2, .7), c: pick(['#9C3A1E', '#C9A15A', '#6E7C3A']) }));
      return t => { ctx.lineWidth = 2.2; for (let k = 0; k < 7; k++) { const x0 = W * (.12 + k * .13); ctx.beginPath(); for (let y = H; y > H * .1; y -= 10) { const x = x0 + Math.sin(y / 60 + t * .9 + k) * (18 + (H - y) * .05); y === H ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.globalAlpha = .1; ctx.strokeStyle = '#9C3A1E'; ctx.stroke(); }
        D.forEach(d => { d.y -= .0005 * d.s; if (d.y < -.05) { d.y = 1.05; d.x = rnd(0, 1); } ctx.globalAlpha = .35; ctx.fillStyle = d.c; ctx.beginPath(); ctx.ellipse(d.x * W + Math.sin(t + d.x * 20) * 10, d.y * H, d.r, d.r * .6, t * d.s, 0, 6.28); ctx.fill(); }); }; })(),
    lego: (() => { const U = 16, cols = () => Math.ceil(W / U), COL = ['#D62828', '#F2B705', '#1E5AA8', '#2E9E44'], heights = [], landed = [], falling = []; let fade = 1, clearing = false;
      const brick = (x, y, w, c, a) => { ctx.globalAlpha = a; ctx.fillStyle = c; ctx.fillRect(x, y, w * U - 2, U * 1.1); for (let i = 0; i < w; i++) ctx.fillRect(x + i * U + 4, y - 4, U - 8, 4); ctx.globalAlpha = a * .25; ctx.fillStyle = '#000'; ctx.fillRect(x, y + U * 1.1 - 3, w * U - 2, 3); };
      return t => { const n = cols(); while (heights.length < n) heights.push(0);
        if (!clearing && falling.length < 4 && Math.random() < .06) { const w = pick([2, 3, 4]), c0 = Math.floor(rnd(0, n - w)); falling.push({ c: c0, w, y: -30, v: 0, col: pick(COL) }); }
        falling.forEach(b => { b.v = Math.min(9, b.v + .35); b.y += b.v; const top = H - U * 1.2 * (Math.max(...heights.slice(b.c, b.c + b.w)) + 1); if (b.y >= top) { b.y = top; b.done = true; landed.push(b); const h = Math.max(...heights.slice(b.c, b.c + b.w)) + 1; for (let i = b.c; i < b.c + b.w; i++) heights[i] = h; } });
        for (let i = falling.length - 1; i >= 0; i--) if (falling[i].done) falling.splice(i, 1);
        if (!clearing && Math.max(...heights) > 7) clearing = true;
        if (clearing) { fade -= .02; if (fade <= 0) { landed.length = 0; heights.fill(0); fade = 1; clearing = false; } }
        landed.forEach(b => brick(b.c * U, b.y, b.w, b.col, .45 * fade)); falling.forEach(b => brick(b.c * U, b.y, b.w, b.col, .5)); }; })(),
  };
  const scene = SCENE[C.theme];
  if (scene) {
    let raf = 0, on = true, t0 = performance.now();
    const loop = now => { ctx.clearRect(0, 0, W, H); scene((now - t0) / 1000); ctx.globalAlpha = 1; raf = on ? requestAnimationFrame(loop) : 0; };
    if (reduce) { scene(0); ctx.globalAlpha = 1; }
    else new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(loop); }).observe(cv);
  }
})();
