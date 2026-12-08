/*
  Home: the handwritten name, then the proposal's main pages as a stack of
  3D canvases that drifts steadily along a diagonal path. Wheel / drag / arrow keys move through it. Resting the
  mouse on a canvas slides the ones in front of it away and turns it over to show the back. Clicking a canvas
  flies it out to fill the screen and opens the proposal at P1 (deck.js plays the arrival).
*/
(function () {
  const { t } = UI;
  const arts = SITE.pages.filter((p) => p.group === 'main');
  const reduced = UI.reduced;
  const html = document.documentElement;

  UI.applyI18n();
  UI.transitions();
  const menu = UI.menu('home');

  const title = document.querySelector('.home-title');
  const parts = [...document.querySelectorAll('.home-text .reveal')];
  const inks = [...document.querySelectorAll('.home-ctas a')];
  inks[0].href = UI.href('P1');
  // the song opens its own lyrics window, with the player, over the home page
  inks[1].href = '#lyrics';
  inks[1].addEventListener('click', (e) => { e.preventDefault(); UI.lyrics.open(); });
  inks.forEach((a) => UI.ink(a));
  // the title as written in index.html, one handwritten line per <br>
  const titleText = title.innerHTML.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').trim();

  const stack = document.querySelector('.stack');
  stack.setAttribute('aria-label', t('gallery'));

  // [x, y, size] along the path, in a design space of 870 × 960 (desktop) or 390 × 451 (phone).
  const PATH = [[24, 610, 640], [132, 455, 600], [232, 308, 560], [326, 172, 522], [414, 46, 486], [498, -76, 450], [578, -200, 414], [652, -330, 380]];
  const PATH_M = [[-50, 280, 330], [18, 190, 306], [86, 102, 282], [150, 20, 260], [210, -58, 238], [268, -134, 216], [322, -210, 196], [372, -288, 180]];
  const K = 0.641;    // oblique projection factor: how far the thickness shows
  const BASE = 650;   // canvases are built 650px wide and scaled down
  const PEEK = 0.02;  // how much of a cleared canvas stays on screen

  let W = 0, H = 0, mobile = false;
  let phase = 0, target = null, drift = 0, vel = 0, resumeAt = 0;
  let raf = 0, last = 0, introDone = false, inView = true;
  let drag = null, suppressUntil = 0;
  let hovered = null, selected = null, stage = 'idle', stageAt = 0;
  let dwell = 0, launching = false;
  const DRIFT = 1 / 4000;   // one canvas every 4 s while nobody is touching the stack
  const DWELL = 260;        // the mouse has to rest this long before a canvas turns over
  const items = [];
  const N = arts.length, M = N * 2;

  const wrap = (v, a, b) => { const r = b - a; return (((v - a) % r) + r) % r + a; };
  const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const wrapDepth = () => (mobile ? 11 * innerWidth / 390 : 19 * innerWidth / 1440);

  function pathAt(p) {
    const P = mobile ? PATH_M : PATH;
    if (p < 0) {
      const a = P[0], n = -p;
      return [a[0] - n * (mobile ? 100 : 150), a[1] + n * (mobile ? 380 : 550), a[2] + n * (mobile ? 24 : 45)];
    }
    const i = Math.floor(p), f = p - i;
    if (i >= P.length - 1) {
      const a = P[P.length - 1], c = p - (P.length - 1);
      return [a[0] + c * (mobile ? 52 : 75), a[1] - c * (mobile ? 85 : 145), Math.max(mobile ? 80 : 180, a[2] - c * (mobile ? 16 : 30))];
    }
    return P[i].map((v, k) => v + (P[i + 1][k] - v) * f);
  }

  function measure() {
    W = stack.clientWidth;
    H = stack.clientHeight;
    mobile = innerWidth <= 767;
  }

  function build(urls) {
    for (let i = 0; i < M; i++) {
      const art = arts[i % N];
      const slot = document.createElement('div');
      slot.className = 'stack-slot';
      const link = document.createElement('a');
      link.className = 'stack-card';
      link.href = UI.href('P1');
      link.draggable = false;
      link.tabIndex = -1;
      link.setAttribute('aria-label', Canvas3D.label(art).filter(Boolean).join(' · '));
      const c = Canvas3D.build(art, urls[i % N], { width: BASE, k: K });
      link.append(c.root);
      slot.append(link);
      stack.append(slot);
      const ratio = art.size[1] / art.size[0];
      slot.style.width = BASE + 'px';
      slot.style.height = (BASE * ratio).toFixed(2) + 'px';
      const it = {
        index: i, art, slot, link, copy: c.copy, ratio, url: urls[i % N],
        // canvases on the template are smaller and vary more in size than ours would at face value
        area: 0.95 * Math.pow((art.size[0] * art.size[1]) / 13500, 0.8),
        p: 0, x: 0, y: 0, f: 1, cw: 0, exit: 0, exitFrom: 0, exitTo: 0, exitAt: 0, shown: null, z: ''
      };
      items.push(it);
      // passing over the stack does not stop it: only a mouse that rests on a canvas does
      link.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse') return;
        clearTimeout(dwell);
        if (hovered) setHover(it);
        else dwell = setTimeout(() => setHover(it), DWELL);
      });
      link.addEventListener('pointerleave', (e) => {
        if (e.pointerType !== 'mouse') return;
        clearTimeout(dwell);
        if (hovered === it && document.activeElement !== link) setHover(null);
      });
      link.addEventListener('focus', () => setHover(it));
      link.addEventListener('blur', () => { if (hovered === it) setHover(null); });
    }
  }

  function layout() {
    const sx = W / (mobile ? 390 : 870), sy = H / (mobile ? 451 : 960);
    const wd = wrapDepth();
    for (const it of items) {
      const p = wrap(it.index - phase, -2, M - 2);
      it.p = p;
      const pt = pathAt(p);
      const x = pt[0] * sx, y = pt[1] * sy;
      const h0 = Math.max(1, pt[2] * sx - (mobile ? 50 : 150));
      const cw = Math.max(1, Math.min(innerWidth * (mobile ? 0.82 : 0.55), (h0 * it.area) / Math.sqrt(it.ratio)));
      const f = cw / BASE, ch = cw * it.ratio;
      const ex = W - cw * PEEK, ey = H - ch * PEEK;
      const X = x + (ex - x) * it.exit, Y = y + (ey - y) * it.exit;
      it.x = X; it.y = Y; it.f = f; it.cw = cw;
      it.slot.style.transform = `translate3d(${X.toFixed(2)}px,${Y.toFixed(2)}px,0) scale(${f.toFixed(5)})`;
      it.slot.style.setProperty('--depth', (wd / (K * f)).toFixed(3) + 'px');
      const z = String(M - Math.floor(p));
      if (it.z !== z) { it.z = z; it.slot.style.zIndex = z; }
      const shown = X < W + 40 && X + cw > -wd && Y < H && Y + ch + cw * 0.22 > 0;
      if (shown !== it.shown) { it.shown = shown; it.slot.style.visibility = shown ? 'visible' : 'hidden'; }
      const out = !!(it.exitTo || it.exit > 0);
      it.link.tabIndex = shown && !out ? 0 : -1;
      it.slot.style.pointerEvents = out ? 'none' : '';
    }
  }

  // Place the label on the back so it sits in the part of the canvas that is on screen.
  function placeCopy(it) {
    const f = it.f, x = it.x, y = it.y, h = BASE * it.ratio;
    const E = Math.max(0, -x / (0.976 * f));
    const R = Math.min(BASE, (W - x) / (0.976 * f));
    const span = Math.max(120, R - E);
    const left = Math.max(70, E + 18 / f), right = Math.min(BASE - 70, R - 18 / f);
    const top = Math.max((28 - y) / f - 0.218 * E, 70, Math.min(0.22 * h, 125 / f));
    const bottom = Math.min(h - 60, (H - y) / f - 40 / f);
    const s = it.copy.style;
    s.inset = 'auto';
    s.left = left.toFixed(1) + 'px';
    s.width = Math.max(90, right - left).toFixed(1) + 'px';
    s.top = top.toFixed(1) + 'px';
    s.height = Math.max(120, Math.min(h * 0.6, bottom - top)).toFixed(1) + 'px';
    s.setProperty("--title", Math.max(40, Math.min(100, span * 0.19)).toFixed(1) + "px");
    s.setProperty('--body', Math.max(22, Math.min(34, 17 / f)).toFixed(1) + 'px');
  }

  // ----- hover: clear the canvases in front, then turn this one over -----
  function setHover(it) {
    if (hovered === it || !introDone || launching) return;
    hovered = it;
    if (it) { target = null; drift = 0; vel = 0; placeCopy(it); }
    const now = performance.now();
    if (stage === 'unflipping') { wake(); return; }
    if (selected && selected.link.classList.contains('is-flipped')) {
      selected.link.classList.remove('is-flipped');
      stage = 'unflipping';
      stageAt = now;
    } else {
      select(it, now);
    }
    wake();
  }

  function select(it, now) {
    selected = it;
    for (const o of items) {
      const to = it && o.p < it.p ? 1 : 0;
      if (to !== o.exitTo) { o.exitFrom = o.exit; o.exitTo = to; o.exitAt = now; }
    }
    stage = it ? 'clearing' : 'restoring';
    stageAt = now;
  }

  function resetHover() {
    hovered = selected = null;
    stage = 'idle';
    for (const o of items) {
      o.link.classList.remove('is-flipped');
      o.exit = o.exitFrom = o.exitTo = 0;
    }
  }

  function updateStage(now) {
    if (stage === 'unflipping' && (reduced || now - stageAt >= 800)) select(hovered, now);
    let settled = true;
    for (const o of items) {
      if (o.exit === o.exitTo) continue;
      const k = reduced ? 1 : Math.min(1, (now - o.exitAt) / 800);
      o.exit = o.exitFrom + (o.exitTo - o.exitFrom) * ease(k);
      if (k < 1) settled = false; else o.exit = o.exitTo;
    }
    if (stage === 'clearing' && settled && selected) {
      selected.link.classList.add('is-flipped');
      stage = 'flipping';
      stageAt = now;
    } else if (stage === 'flipping' && (reduced || now - stageAt >= 800)) {
      stage = 'back';
    } else if (stage === 'restoring' && settled) {
      stage = 'idle';
    }
    return !settled || (stage !== 'idle' && stage !== 'back');
  }

  // ----- the loop -----
  function running() {
    return inView && !document.hidden && items.length > 0;
  }
  function wake() {
    if (!raf && running()) raf = requestAnimationFrame(tick);
  }
  function tick(now) {
    raf = 0;
    if (!running()) { last = 0; return; }
    const dt = Math.min(48, last ? now - last : 16);
    last = now;
    let busy = updateStage(now);
    if (target !== null) {
      const d = target - phase;
      phase += reduced ? d : d * (1 - Math.exp(-dt / 230));
      if (Math.abs(d) < 5e-4 || reduced) { phase = target; target = null; } else busy = true;
    } else if (!drag) {
      const idle = introDone && !reduced && !launching && !selected && stage === 'idle' && now >= resumeAt && !stack.contains(document.activeElement);
      const want = idle ? DRIFT : 0;
      drift += (want - drift) * (1 - Math.exp(-dt / (want ? 600 : 220)));
      if (selected || stage !== 'idle') drift = 0;
      phase += drift * dt + vel * dt;
      vel *= Math.exp(-dt / 550);
      if (Math.abs(vel) < 1e-6) vel = 0;
      if (drift > 1e-6 || vel || idle) busy = true;
    }
    if (target === null) phase = wrap(phase, 0, M);
    layout();
    if (now < resumeAt) busy = true;
    if (busy) wake(); else last = 0;
  }

  function move(dir) {
    resetHover();
    resumeAt = performance.now() + 1500;
    target = Math.round(target === null ? phase : target) + dir;
    wake();
  }

  // ----- input -----
  addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.metaKey || !e.deltaY || drag || menu.isOpen() || UI.lyrics.isOpen() || !introDone || launching) return;
    e.preventDefault();
    const d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? H : 1);
    clearTimeout(dwell);
    if (selected || hovered) resetHover();
    drift = 0; vel = 0;
    resumeAt = performance.now() + 1100;
    target = (target === null ? phase : target) + Math.max(-600, Math.min(600, d)) / 360;
    wake();
  }, { passive: false });

  stack.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !introDone) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, time: performance.now(), moved: false };
    vel = 0;
    target = null;
  });
  stack.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 8) {
      drag.moved = true;
      stack.setPointerCapture(e.pointerId);
      stack.classList.add('is-dragging');
      resetHover();
    }
    if (!drag.moved) return;
    e.preventDefault();
    const now = performance.now();
    const r = ((e.clientY - drag.y) - 0.65 * (e.clientX - drag.x)) / (mobile ? 125 : 220);
    phase -= r;
    vel = -r / Math.max(8, now - drag.time);
    drag.x = e.clientX; drag.y = e.clientY; drag.time = now;
    resumeAt = now + 1100;
    wake();
  });
  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (drag.moved) suppressUntil = performance.now() + 450;
    if (performance.now() - drag.time > 120) vel = 0;
    drag = null;
    stack.classList.remove('is-dragging');
    wake();
  };
  stack.addEventListener('pointerup', endDrag);
  stack.addEventListener('pointercancel', (e) => { vel = 0; endDrag(e); });
  stack.addEventListener('click', (e) => { if (performance.now() < suppressUntil) { e.preventDefault(); e.stopPropagation(); } }, true);
  stack.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const it = items.find((o) => o.link.contains(e.target));
    if (!it) return;
    e.preventDefault();   // before ui.js's curtain, which steps aside for a handled click
    launch(it);
  });
  stack.addEventListener('dragstart', (e) => e.preventDefault());
  stack.addEventListener('keydown', (e) => {
    if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
      e.preventDefault();
      move(e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1);
    } else if (e.key === 'Escape') {
      document.activeElement && document.activeElement.blur();
      setHover(null);
    }
  });
  document.addEventListener('pointerdown', (e) => { if (!stack.contains(e.target) && hovered) setHover(null); });
  document.addEventListener('visibilitychange', () => { last = 0; wake(); });
  new IntersectionObserver((es) => { inView = es[0].isIntersecting; wake(); }).observe(stack);
  addEventListener('resize', () => {
    measure();
    if (items.length) { layout(); if (selected) placeCopy(selected); }
  });

  // ----- click: the canvas flies out of the stack to fill the screen, the
  // room goes white, and deck.html picks the white up as its arrival -----
  function launch(it) {
    if (launching) return;
    const dest = UI.href('P1');
    try { sessionStorage.setItem('warp', '1'); } catch (e) { /* storage off: plain arrival */ }
    if (reduced) { location.href = dest; return; }
    launching = true;
    clearTimeout(dwell);
    drift = 0; vel = 0; target = null;

    const sr = stack.getBoundingClientRect();
    const x = sr.left + it.x, y = sr.top + it.y, w = it.cw, h = it.cw * it.ratio;
    const VW = innerWidth, VH = innerHeight;
    const p1 = SITE.pages.find((p) => p.id === 'P1') || {};
    const ch = SITE.chapters[0] || {};

    const box = document.createElement('div');
    box.className = 'launch';
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML = '<div class="launch-art"></div><i></i><i></i><i></i><div class="launch-cap"><span class="launch-chapter"></span><b class="launch-code"></b><span class="launch-title"></span></div><div class="launch-veil"></div>';
    const art = box.querySelector('.launch-art');
    art.style.backgroundImage = `url("${new URL(it.url, location.href).href}")`;
    box.querySelector('.launch-chapter').textContent = ch.name ? `模块 01 · ${ch.name}` : '';
    box.querySelector('.launch-code').textContent = UI.no ? UI.no('P1') : 'P1';
    box.querySelector('.launch-title').textContent = p1.title || '';
    document.body.append(box);
    it.slot.style.visibility = 'hidden';
    it.shown = null;
    html.classList.add('is-launching');

    const io = 'cubic-bezier(.7,0,.2,1)';
    // 1. lift off the stack: un-skew and fill the screen  2. push in and blur
    art.animate([
      { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', transform: 'matrix(.976,.218,0,1,0,0)', filter: 'blur(0px) saturate(1)', boxShadow: '0 10px 30px rgba(0,0,0,.18)' },
      { offset: 0.16, left: x - 10 + 'px', top: y - 26 + 'px', width: w + 'px', height: h + 'px', transform: 'matrix(.976,.218,0,1,0,0) scale(1.04)', filter: 'blur(0px) saturate(1.05)', boxShadow: '0 40px 90px rgba(0,0,0,.32)' },
      { offset: 0.6, left: '0px', top: '0px', width: VW + 'px', height: VH + 'px', transform: 'matrix(1,0,0,1,0,0)', filter: 'blur(0px) saturate(1.1)', boxShadow: '0 0 0 rgba(0,0,0,0)' },
      { left: '0px', top: '0px', width: VW + 'px', height: VH + 'px', transform: `matrix(1.22,0,0,1.22,${(-0.11 * VW).toFixed(1)},${(-0.11 * VH).toFixed(1)})`, filter: 'blur(16px) saturate(1.2)', boxShadow: '0 0 0 rgba(0,0,0,0)' }
    ], { duration: 1500, easing: io, fill: 'forwards' });
    box.querySelector('.launch-cap').animate([
      { opacity: 0, transform: 'translateY(30px) scale(.94)', letterSpacing: '.02em' },
      { offset: 0.6, opacity: 0, transform: 'translateY(30px) scale(.94)', letterSpacing: '.02em' },
      { offset: 0.82, opacity: 1, transform: 'translateY(0) scale(1)', letterSpacing: '.12em' },
      { opacity: 1, transform: 'translateY(-6px) scale(1.02)', letterSpacing: '.16em' }
    ], { duration: 1500, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'forwards' });
    box.querySelectorAll('i').forEach((r, k) => r.animate([
      { opacity: 0, transform: 'translate(-50%,-50%) scale(.1)' },
      { offset: 0.12, opacity: 1 },
      { opacity: 0, transform: 'translate(-50%,-50%) scale(8)' }
    ], { duration: 1100, delay: 520 + k * 140, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' }));
    box.querySelector('.launch-veil').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 1380, easing: 'ease-in', fill: 'forwards' })
      .finished.then(() => { location.href = dest; });
  }
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    document.querySelectorAll('.launch').forEach((n) => n.remove());
    html.classList.remove('is-launching');
    launching = false;
    items.forEach((it) => { it.shown = null; });
    if (items.length) layout();
    wake();
  });

  // ----- entrance: cards glide in from the right, front one first -----
  function enter() {
    measure();
    layout();
    const vis = items.filter((it) => it.shown).sort((a, b) => a.p - b.p);
    items.forEach((it) => {
      const r = it.slot.getBoundingClientRect();
      const dx = Math.max(0, innerWidth - r.left + wrapDepth() + 32) / it.f;
      it.link.style.setProperty('--enter-x', dx.toFixed(1) + 'px');
      it.link.classList.add('is-pre');
    });
    stack.classList.add('is-ready');
    void stack.offsetWidth;
    vis.forEach((it, i) => setTimeout(() => {
      it.link.classList.add('is-entering');
      it.link.classList.remove('is-pre');
    }, reduced ? 0 : 140 * i));
    setTimeout(() => {
      items.forEach((it) => it.link.classList.remove('is-pre', 'is-entering'));
      introDone = true;
      wake();
    }, reduced ? 0 : 140 * Math.max(0, vis.length - 1) + 850);
  }

  // ----- sequence -----
  const fonts = document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve();
  const paintings = Promise.all(arts.map((a) => Paint.get(a)));
  Paint.linen().then((u) => html.style.setProperty('--linen', `url("${u}")`));

  fonts.then(() => {
    measure();
    const dur = UI.write(title, titleText, { cps: 5, delay: 250 });
    html.classList.add('is-loaded');
    UI.start(title);
    const after = reduced ? 0 : dur * 0.75;
    setTimeout(() => {
      UI.reveal(parts, 170);
      inks.forEach((a, i) => setTimeout(() => UI.drawInk(a), reduced ? 0 : 200 + i * 170));
    }, after);
    Promise.all([paintings, new Promise((r) => setTimeout(r, after + 350))]).then(([urls]) => {
      build(urls);
      enter();
    });
  });
})();
