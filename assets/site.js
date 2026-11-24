(function () {
  document.documentElement.classList.add('js');
  var body = document.body;
  var FR = document.documentElement.lang === 'fr';
  var T = function (en, fr) { return FR ? fr : en; };
  var $ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // ---- Start each new page at the top (back/forward keeps the browser's own position) ----
  try {
    var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    if (!location.hash && (!nav || nav.type !== 'back_forward')) window.scrollTo(0, 0);
  } catch (e) {}

  // ---- Videos play only while they are on screen ----
  var vids = $('video[data-autoplay]');
  if (vids.length && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { v.currentTime = v.dataset.started ? v.currentTime : 0; v.dataset.started = '1'; var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.5 });
    vids.forEach(function (v) { vio.observe(v); });
  }


  // ---- Hero: header on the dark stage, project art behind on hover, reel ----
  var hero = document.querySelector('.hero');
  if (hero) {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { body.classList.toggle('at-hero', en[0].isIntersecting); },
        { rootMargin: '-66px 0px 0px 0px' }).observe(hero);
    }
    var artBox = hero.querySelector('.hero-art'), arts = {};
    var showArt = function (src) {
      if (!artBox || reduce) return;
      if (!arts[src]) { var im = new Image(); im.alt = ''; im.src = src; artBox.appendChild(im); arts[src] = im; }
      Object.keys(arts).forEach(function (k) { arts[k].classList.toggle('on', k === src); });
    };
    var hideArt = function () { Object.keys(arts).forEach(function (k) { arts[k].classList.remove('on'); }); };

    var view = hero.querySelector('.reel-view'), track = hero.querySelector('.reel-track');
    if (view && track) {
      var hover = false, focus = false, dragging = false, idleUntil = 0, pos = 0, last = 0;
      var half = function () { return track.scrollWidth / 2; };
      var wrap = function () { var h = half(); if (h > 0) { if (view.scrollLeft >= h) view.scrollLeft -= h; else if (view.scrollLeft <= 0) view.scrollLeft += h; } };
      var nudge = function () { idleUntil = Date.now() + 2500; };
      view.addEventListener('mouseenter', function () { hover = true; });
      view.addEventListener('mouseleave', function () { hover = false; hideArt(); });
      view.addEventListener('focusin', function () { focus = true; });
      view.addEventListener('focusout', function () { focus = false; });
      view.addEventListener('touchstart', nudge, { passive: true });
      view.addEventListener('wheel', nudge, { passive: true });
      view.addEventListener('scroll', function () { if (hover || focus || dragging || Date.now() < idleUntil) wrap(); }, { passive: true });
      // drag with the mouse
      var startX = 0, startL = 0, moved = 0;
      view.addEventListener('pointerdown', function (e) {
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        startX = e.clientX; startL = view.scrollLeft; moved = 0; dragging = true;
      });
      window.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        var dx = e.clientX - startX; moved = Math.max(moved, Math.abs(dx));
        if (moved > 4) view.classList.add('dragging');
        view.scrollLeft = startL - dx; wrap();
      });
      window.addEventListener('pointerup', function () { if (!dragging) return; dragging = false; nudge(); setTimeout(function () { view.classList.remove('dragging'); }, 0); });
      view.addEventListener('click', function (e) { if (moved > 4) { e.preventDefault(); moved = 0; } }, true);
      // arrows
      $('.reel-arrow', hero).forEach(function (b) {
        b.addEventListener('click', function () { nudge(); view.scrollBy({ left: Number(b.getAttribute('data-dir')) * 260, behavior: reduce ? 'auto' : 'smooth' }); setTimeout(wrap, 500); });
      });
      // slow drift when nobody is touching it
      if (!reduce) {
        var tick = function (t) {
          var dt = last ? Math.min(t - last, 64) : 16; last = t;
          if (hover || focus || dragging || Date.now() < idleUntil || document.hidden) { pos = view.scrollLeft; }
          else { pos += dt * 0.022; if (pos >= half()) pos -= half(); view.scrollLeft = pos; }
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    }
    $('.reel-item', hero).forEach(function (a) {
      a.addEventListener('mouseenter', function () { showArt(a.getAttribute('data-art')); });
      a.addEventListener('focus', function () { showArt(a.getAttribute('data-art')); });
      a.addEventListener('blur', hideArt);
    });
  }

  // ---- Side navigation: shows which project chapter is on screen ----
  var chapnav = document.querySelector('.chapnav');
  var chapters = $('.chapter');
  if (chapnav && chapters.length && 'IntersectionObserver' in window) {
    var inView = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { inView[e.target.id] = e.isIntersecting; });
      var current = chapters.filter(function (c) { return inView[c.id]; })[0];
      chapnav.classList.toggle('show', !!current);
      $('a', chapnav).forEach(function (a) { a.classList.toggle('on', !!current && a.getAttribute('href') === '#' + current.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    chapters.forEach(function (c) { io.observe(c); });
  }

  // ---- Chapter select ----
  var select = document.querySelector('.select');
  var panels = select ? $('.panel', select) : [];
  function openPanel(p) {
    panels.forEach(function (x) { x.classList.toggle('on', x === p); });
  }
  panels.forEach(function (p) {
    p.addEventListener('mouseenter', function () { openPanel(p); });
    p.addEventListener('focus', function () { openPanel(p); });
  });

  // ---- "I'm hiring for…" switch ----
  var roleBtns = $('.roles-btns button');
  var pitch = document.querySelector('.role-pitch');
  function chooseRole(btn) {
    roleBtns.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
    var role = btn.getAttribute('data-role');
    var tpl = document.getElementById('pitch-' + role);
    if (pitch && tpl) pitch.innerHTML = tpl.innerHTML;
    var match = (btn.getAttribute('data-projects') || '').split(' ');
    if (select) {
      select.classList.add('filtered');
      panels.forEach(function (p) { p.classList.toggle('match', match.indexOf(p.getAttribute('data-p')) > -1); });
      var first = panels.filter(function (p) { return p.getAttribute('data-p') === match[0]; })[0];
      if (first) openPanel(first);
    }
  }
  roleBtns.forEach(function (b) { b.addEventListener('click', function () { chooseRole(b); }); });

  // ---- Copy e-mail ----
  $('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var done = function () { var s = b.parentNode.querySelector('.copied'); if (s) s.textContent = T('Address copied', 'Adresse copiée'); };
      try { navigator.clipboard.writeText(b.getAttribute('data-copy')).then(done, function () {}); } catch (e) {}
    });
  });

  // ---- Lightbox ----
  var triggers = $('[data-full]');
  if (!triggers.length) return;
  var lb = document.createElement('div');
  lb.className = 'lb';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-label', T('Image viewer', 'Visionneuse'));
  lb.innerHTML = '<button class="lb-close" type="button">' + T('Close', 'Fermer') + '</button><div class="lb-stage"><img alt=""></div>' +
    '<div class="lb-bar"><button class="lb-prev" type="button">' + T('Previous', 'Précédent') + '</button><span class="lb-cap"></span><button class="lb-next" type="button">' + T('Next', 'Suivant') + '</button></div>';
  document.body.appendChild(lb);
  var img = lb.querySelector('img'), cap = lb.querySelector('.lb-cap'), stage = lb.querySelector('.lb-stage');
  var group = [], index = 0, opener = null;
  function show(i) {
    index = (i + group.length) % group.length;
    var t = group[index];
    img.src = t.getAttribute('data-full');
    img.alt = t.getAttribute('data-cap') || '';
    cap.textContent = (t.getAttribute('data-cap') || '') + (group.length > 1 ? '  (' + (index + 1) + T(' of ', ' sur ') + group.length + ')' : '');
    lb.classList.toggle('tall', t.hasAttribute('data-tall'));
    stage.scrollTop = 0;
    lb.querySelector('.lb-prev').hidden = lb.querySelector('.lb-next').hidden = group.length < 2;
  }
  function openLb(t) {
    var g = t.getAttribute('data-group');
    group = triggers.filter(function (x) { return x.getAttribute('data-group') === g; });
    opener = t; show(group.indexOf(t));
    lb.classList.add('open'); document.body.style.overflow = 'hidden';
    lb.querySelector('.lb-close').focus();
  }
  function close() { lb.classList.remove('open'); document.body.style.overflow = ''; img.removeAttribute('src'); if (opener) opener.focus(); }
  triggers.forEach(function (t) { t.addEventListener('click', function () { openLb(t); }); });
  lb.querySelector('.lb-close').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', function () { show(index - 1); });
  lb.querySelector('.lb-next').addEventListener('click', function () { show(index + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target === stage) close(); });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });
})();
