/* Shared UI: strings, handwriting reveal, ink links, the menu, the page
   curtain, the song and its lyrics window. */
(function () {
  const SITE = window.SITE;
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';

  // ---------- strings ----------
  root.lang = 'zh-CN';
  const S = window.I18N.zh;
  const t = (key) => (S[key] != null ? S[key] : key);
  const name = () => SITE.project.name;
  const page = (id) => SITE.pages.find((p) => p.id === id);
  // Page labels follow the deck's order: P1, P2… through the modules; the backup keeps B1….
  const numbered = () => SITE.chapters.filter((c) => c.id !== 'backup').flatMap((c) => c.pages);
  const no = (id) => { const i = numbered().indexOf(id); return i >= 0 ? 'P' + (i + 1) : id; };

  function applyI18n(scope = document) {
    scope.querySelectorAll('[data-i18n]').forEach((n) => { n.textContent = t(n.dataset.i18n); });
    scope.querySelectorAll('[data-year]').forEach((n) => { n.textContent = new Date().getFullYear(); });
  }

  // ---------- handwriting ----------
  // Splits text into characters and uncovers them left to right, one after
  // another, so the line looks written. Returns the total duration in ms.
  function write(el, text, opts = {}) {
    const speed = opts.cps || 9;
    let time = opts.delay || 0;
    el.textContent = '';
    el.classList.add('hw');
    el.setAttribute('aria-label', text.replace(/\n/g, ' '));
    text.split('\n').forEach((line) => {
      const row = document.createElement('span');
      row.className = 'hw-line';
      row.setAttribute('aria-hidden', 'true');
      for (const ch of line) {
        const s = document.createElement('span');
        s.className = 'hw-char';
        s.textContent = ch;
        if (ch === ' ') {
          s.classList.add('is-space');
          time += 70;
        } else {
          const d = 1000 / speed;
          s.style.animationDelay = time.toFixed(0) + 'ms';
          s.style.animationDuration = (d * 1.25).toFixed(0) + 'ms';
          time += d;
        }
        row.append(s);
      }
      el.append(row);
      time += 200;
    });
    if (reduced) el.classList.add('is-written');
    return time;
  }
  function start(el) { el.classList.add('is-writing'); }

  function writeOnView(el, text, opts) {
    write(el, text, opts);
    if (reduced) return;
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) { start(el); io.disconnect(); }
    }, { threshold: 0.4 });
    io.observe(el);
  }

  // ---------- ink links ----------
  const svg = (tag, attrs) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  };
  function loopPath(W, H) {
    const cx = W / 2, cy = H / 2, rx = W / 2 - 2, ry = H / 2 - 3;
    const p = (a, b) => `${(cx + rx * a).toFixed(1)} ${(cy + ry * b).toFixed(1)}`;
    return `M ${p(0.15, -1.02)} C ${p(-0.55, -1.06)}, ${p(-1.02, -0.45)}, ${p(-1, 0.05)} ` +
      `C ${p(-0.98, 0.75)}, ${p(-0.3, 1.03)}, ${p(0.2, 0.98)} ` +
      `C ${p(0.8, 0.92)}, ${p(1.02, 0.4)}, ${p(0.98, -0.1)} ` +
      `C ${p(0.94, -0.72)}, ${p(0.42, -1.02)}, ${p(-0.25, -0.86)}`;
  }

  function ink(a, dir = 'right') {
    const label = document.createElement('span');
    label.className = 'ink-label';
    while (a.firstChild) label.append(a.firstChild);
    const arrow = svg('svg', { class: 'ink-arrow' + (dir === 'left' ? ' is-left' : ''), viewBox: '0 0 54 24', 'aria-hidden': 'true' });
    arrow.append(
      svg('path', { d: 'M 1.5 12.6 C 14 12.1, 30 13.1, 50.5 12', pathLength: '1' }),
      svg('path', { d: 'M 42.5 5.2 C 45.5 8, 48.2 10, 51.5 12 C 48.4 14, 45.4 16.6, 42.2 19.6', pathLength: '1', class: 'ink-head' })
    );
    a.classList.add('ink');
    a.append(arrow, label);
    const fit = () => {
      label.querySelector('.ink-circle')?.remove();
      const W = Math.ceil(label.offsetWidth + 36), H = 44;
      const c = svg('svg', { class: 'ink-circle', width: W, height: H, viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' });
      c.append(svg('path', { d: loopPath(W, H), pathLength: '1' }));
      label.append(c);
    };
    fit();
    document.fonts && document.fonts.ready.then(fit);
    return a;
  }
  function drawInk(a) { a.classList.add('is-drawn'); }

  // ---------- reveal ----------
  function reveal(nodes, step = 180, delay = 0) {
    nodes.forEach((n, i) => setTimeout(() => n.classList.add('is-in'), reduced ? 0 : delay + i * step));
  }

  // ---------- menu ----------
  function menu(current) {
    // pv: the page whose canvas shows beside the link; bg: the one that fills the right edge.
    const links = [
      { key: 'menuHome', href: 'index.html', pv: 'P1', bg: 'P4', id: 'home' },
      { key: 'menuProposal', href: 'deck.html#P1', pv: 'P3', bg: 'P13', id: 'proposal' },
      { key: 'menuListen', href: 'deck.html#P7', pv: 'P6', bg: 'P1', id: 'listen' },
      { key: 'menuLyrics', href: '#lyrics', pv: 'P6', bg: 'P2', id: 'lyrics' },
      { key: 'menuBackup', href: 'deck.html#B1', pv: 'B2', bg: 'P18', id: 'backup' }
    ];

    const btn = document.createElement('button');
    btn.className = 'menu-btn';
    btn.type = 'button';
    btn.setAttribute('aria-label', t('openMenu'));
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML =
      '<svg class="menu-lines" viewBox="0 0 32 16" aria-hidden="true">' +
      '<path d="M2 3.2 C 9 1.6, 17 4.6, 29.5 2.4"/><path d="M2.5 8 C 11 6.6, 19 9.4, 29 7.4"/><path d="M3 12.8 C 11 11.4, 20 13.8, 28.5 11.8"/></svg>' +
      '<svg class="menu-x" viewBox="0 0 32 16" aria-hidden="true">' +
      '<path d="M11.5 3 C 14 6, 17.5 9.5, 20.6 13.2" pathLength="1"/><path d="M20.4 2.8 C 17.5 6, 14.5 9.8, 11.4 13" pathLength="1"/></svg>';

    const m = document.createElement('div');
    m.className = 'menu';
    m.setAttribute('aria-hidden', 'true');
    m.innerHTML = `
      <div class="menu-panel">
        <div class="menu-bar">
          <span class="menu-meta">${t('menuMeta')}</span>
          <a class="menu-sign" href="index.html"></a>
        </div>
        <div class="menu-bg"></div>
        <div class="menu-preview"></div>
        <nav class="menu-links"></nav>
        <svg class="menu-arrow" aria-hidden="true"><path class="shaft" pathLength="1"/><path class="head" pathLength="1"/></svg>
      </div>`;

    const nav = m.querySelector('.menu-links');
    const bg = m.querySelector('.menu-bg');
    const preview = m.querySelector('.menu-preview');
    const arrow = m.querySelector('.menu-arrow');
    const sign = m.querySelector('.menu-sign');
    const items = links.map((l, i) => {
      const a = document.createElement('a');
      a.className = 'menu-link';
      a.href = l.href;
      a.textContent = t(l.key);
      a.style.setProperty('--d', 260 + i * 90 + 'ms');
      if (l.id === current) a.setAttribute('aria-current', 'page');
      if (l.id === 'lyrics') a.addEventListener('click', (e) => { e.preventDefault(); hide(); setTimeout(() => lyrics.open(), reduced ? 0 : 320); });
      nav.append(a);
      const pv = new Image();
      pv.alt = '';
      preview.append(pv);
      const bi = document.createElement('div');
      bi.className = 'menu-bg-img';
      bg.append(bi);
      return { link: a, pv, bi, def: l };
    });

    document.body.append(m, btn);

    let loaded = false;
    function load() {
      if (loaded) return;
      loaded = true;
      items.forEach((it) => {
        Paint.get(page(it.def.pv)).then((u) => { it.pv.src = u; });
        Paint.get(page(it.def.bg)).then((u) => { it.bi.style.backgroundImage = `url("${u}")`; });
      });
    }

    let open = false, active = -1, z = 1, closeTimer = 0;
    const wipe = (n, dur = 900) => {
      n.getAnimations().forEach((a) => a.cancel());
      n.style.zIndex = String(++z);
      n.animate([{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: reduced ? 0 : dur, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' });
    };

    function drawArrow(i) {
      // Layout offsets, not client rects: the panel and links may still be sliding in.
      const a = items[i].link;
      const right = nav.offsetLeft + a.offsetLeft + a.offsetWidth;
      const pl = preview.offsetLeft;
      if (!preview.offsetWidth || pl < right + 40) { arrow.style.opacity = '0'; return; }
      arrow.style.opacity = '1';
      const x0 = right + 18, x1 = pl + 42, y = nav.offsetTop + a.offsetTop + a.offsetHeight * 0.55;
      const len = x1 - x0;
      const shaft = arrow.querySelector('.shaft'), head = arrow.querySelector('.head');
      shaft.setAttribute('d', `M ${x0} ${y + 1} C ${x0 + len * 0.3} ${y - 1.5}, ${x0 + len * 0.62} ${y + 2}, ${x1} ${y}`);
      head.setAttribute('d', `M ${x1 - 15} ${y - 9} C ${x1 - 10} ${y - 5}, ${x1 - 5} ${y - 2}, ${x1 + 1} ${y} C ${x1 - 5} ${y + 3}, ${x1 - 10} ${y + 6}, ${x1 - 16} ${y + 10}`);
      [shaft, head].forEach((n, k) => {
        n.getAnimations().forEach((a) => a.cancel());
        n.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: reduced ? 0 : k ? 260 : 520, delay: reduced ? 0 : k ? 480 : 0, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both' });
      });
    }

    function activate(i) {
      if (i === active || !open) return;
      active = i;
      items.forEach((it, k) => it.link.classList.toggle('is-active', k === i));
      wipe(items[i].pv, 800);
      wipe(items[i].bi, 1100);
      items[i].bi.classList.add('is-on');
      drawArrow(i);
    }

    function show() {
      if (open) return;
      open = true;
      clearTimeout(closeTimer);
      load();
      root.classList.add('menu-open');
      m.classList.remove('is-closing');
      m.classList.add('is-open');
      m.setAttribute('aria-hidden', 'false');
      btn.setAttribute('aria-expanded', 'true');
      btn.setAttribute('aria-label', t('closeMenu'));
      sign.textContent = '';
      write(sign, name(), { cps: 10, delay: reduced ? 0 : 650 });
      start(sign);
      const cur = Math.max(0, items.findIndex((it) => it.def.id === current));
      setTimeout(() => activate(cur), reduced ? 0 : 620);
    }

    function hide() {
      if (!open) return;
      open = false;
      active = -1;
      root.classList.remove('menu-open');
      m.classList.remove('is-open');
      m.classList.add('is-closing');
      m.setAttribute('aria-hidden', 'true');
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-label', t('openMenu'));
      closeTimer = setTimeout(() => {
        m.classList.remove('is-closing');
        items.forEach((it) => {
          it.link.classList.remove('is-active');
          it.bi.classList.remove('is-on');
          [it.pv, it.bi].forEach((n) => n.getAnimations().forEach((a) => a.cancel()));
        });
        arrow.querySelectorAll('path').forEach((n) => n.getAnimations().forEach((a) => a.cancel()));
      }, reduced ? 0 : 800);
    }

    btn.addEventListener('click', () => (open ? hide() : show()));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) hide(); });
    items.forEach((it, i) => {
      it.link.addEventListener('pointerenter', () => activate(i));
      it.link.addEventListener('focus', () => activate(i));
    });
    addEventListener('resize', () => { if (open && active >= 0) drawArrow(active); });

    return { open: show, close: hide, isOpen: () => open };
  }

  // ---------- song player ----------
  // Turns <div class="song-player"><strong/><audio/><span/></div> into a
  // play button, moving bars, a seek line and the time.
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  function fmt(s) {
    if (!isFinite(s)) return '–:––';
    s = Math.max(0, Math.round(s));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }
  function player(box) {
    const audio = box.querySelector('audio');
    const label = box.querySelector('strong');
    const note = box.querySelector('span');
    audio.removeAttribute('controls');
    audio.preload = 'metadata';
    box.classList.add('player');
    const bars = el('div', 'player-bars');
    bars.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 28; i++) {
      const b = el('i');
      b.style.setProperty('--i', i);
      b.style.setProperty('--h', (0.25 + Math.abs(Math.sin(i * 1.7) * 0.55) + (i % 5 === 0 ? 0.2 : 0)).toFixed(2));
      bars.append(b);
    }
    const btn = el('button', 'player-btn');
    btn.type = 'button';
    btn.setAttribute('aria-label', t('play'));
    btn.innerHTML =
      '<svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5 C 8.3 9.5, 8.2 14.5, 8 18.6 C 11.6 16.4, 15 14.3, 18.6 12 C 15 9.8, 11.6 7.7, 8 5.5 Z"/></svg>' +
      '<svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.6 5.6 C 8.4 9.8, 8.7 14.3, 8.5 18.4"/><path d="M15.4 5.4 C 15.6 9.7, 15.3 14.2, 15.5 18.6"/></svg>';
    const bar = el('div', 'player-bar');
    bar.tabIndex = 0;
    bar.setAttribute('role', 'slider');
    bar.setAttribute('aria-label', t('seek'));
    bar.setAttribute('aria-valuemin', '0');
    bar.append(el('span', 'player-fill'), el('span', 'player-knob'));
    const cur = el('span', 'player-cur', '0:00'), dur = el('span', 'player-dur', '–:––');
    const time = el('div', 'player-time');
    time.append(cur, dur);
    const main = el('div', 'player-main');
    main.append(label, bars, bar, time, note);
    box.prepend(btn, main);

    const sync = () => {
      const d = audio.duration || 0, c = audio.currentTime || 0;
      const k = d ? c / d : 0;
      box.style.setProperty('--p', k.toFixed(4));
      cur.textContent = fmt(c);
      dur.textContent = fmt(d);
      bar.setAttribute('aria-valuemax', String(Math.round(d)));
      bar.setAttribute('aria-valuenow', String(Math.round(c)));
      bar.setAttribute('aria-valuetext', `${fmt(c)} / ${fmt(d)}`);
    };
    audio.addEventListener('loadedmetadata', sync);
    audio.addEventListener('timeupdate', sync);
    audio.addEventListener('play', () => { box.classList.add('is-playing'); btn.setAttribute('aria-label', t('pause')); });
    audio.addEventListener('pause', () => { box.classList.remove('is-playing'); btn.setAttribute('aria-label', t('play')); });
    audio.addEventListener('ended', () => { box.classList.remove('is-playing'); audio.currentTime = 0; sync(); });
    btn.addEventListener('click', () => (audio.paused ? audio.play().catch(() => {}) : audio.pause()));

    const seekTo = (x) => {
      const r = bar.getBoundingClientRect();
      if (audio.duration) audio.currentTime = Math.max(0, Math.min(1, (x - r.left) / r.width)) * audio.duration;
      sync();
    };
    let dragging = false;
    bar.addEventListener('pointerdown', (e) => { dragging = true; bar.setPointerCapture(e.pointerId); seekTo(e.clientX); });
    bar.addEventListener('pointermove', (e) => { if (dragging) seekTo(e.clientX); });
    bar.addEventListener('pointerup', () => { dragging = false; });
    bar.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: -5, ArrowRight: 5, ArrowDown: -5, ArrowUp: 5, PageDown: -30, PageUp: 30 }[e.key];
      if (e.key === 'Home') audio.currentTime = 0;
      else if (e.key === 'End' && audio.duration) audio.currentTime = audio.duration - 1;
      else if (d == null) return;
      else audio.currentTime = Math.max(0, Math.min(audio.duration || 0, audio.currentTime + d));
      e.preventDefault();
      sync();
    });
    return box;
  }


  // ---------- page transitions ----------
  // A dark curtain wipes across carrying the next page's code and title, and
  // the next page wipes it away again. The <head> of each page sets
  // .curtain-in early so nothing flashes before this script runs.
  const KEY = 'curtain';
  function curtainFor(url) {
    const deck = /deck\.html$/.test(url.pathname);
    const id = deck ? decodeURIComponent(url.hash.slice(1)) || 'P1' : url.searchParams.get('id');
    if (/index\.html$|\/$/.test(url.pathname)) return { chapter: SITE.project.song, code: name(), title: SITE.project.title };
    const p = page(id || 'P1');
    if (!p) return null;
    const c = chapterOf(p);
    const ci = SITE.chapters.indexOf(c);
    return { chapter: c.id === 'backup' ? `备查 · ${c.name}` : `模块 ${String(ci + 1).padStart(2, '0')} · ${c.name}`, code: no(p.id), title: p.title };
  }
  function makeCurtain(info) {
    const c = document.createElement('div');
    c.className = 'curtain';
    c.setAttribute('aria-hidden', 'true');
    c.innerHTML = '<span class="curtain-chapter"></span><span class="curtain-code"></span><span class="curtain-title"></span>';
    c.querySelector('.curtain-chapter').textContent = info.chapter || '';
    c.querySelector('.curtain-code').textContent = info.code;
    c.querySelector('.curtain-title').textContent = info.title;
    document.body.append(c);
    return c;
  }
  function transitions() {
    let info = null;
    try { info = JSON.parse(sessionStorage.getItem(KEY) || 'null'); sessionStorage.removeItem(KEY); } catch (e) { /* storage blocked */ }
    if (info && !reduced && Date.now() - info.at < 5000) {
      const c = makeCurtain(info);
      c.classList.add('is-covering');
      root.classList.remove('curtain-in');
      requestAnimationFrame(() => setTimeout(() => {
        c.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 100% 0 0)' }], { duration: 850, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' })
          .finished.then(() => c.remove());
      }, 260));
    }
    root.classList.remove('curtain-in');
    addEventListener('pageshow', (e) => {
      if (!e.persisted) return;
      document.querySelectorAll('.curtain').forEach((n) => n.remove());
      root.classList.remove('curtain-in', 'is-leaving');
    });

    document.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || reduced) return;
      const a = e.target.closest('a[href]');
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.protocol !== location.protocol || url.host !== location.host) return;
      if (!/(index|page|deck)\.html$|\/$/.test(url.pathname)) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      const next = curtainFor(url);
      if (!next) return;
      e.preventDefault();
      try { sessionStorage.setItem(KEY, JSON.stringify(Object.assign({ at: Date.now() }, next))); } catch (err) { location.href = url.href; return; }
      root.classList.add('is-leaving');
      const c = makeCurtain(next);
      c.animate([{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 650, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' })
        .finished.then(() => { location.href = url.href; });
    });
  }

  const chapterOf = (p) => SITE.chapters.find((c) => c.pages.includes(p.id)) || SITE.chapters.find((c) => c.id === p.chapter);

  // Only the home page keeps the portfolio template; every page of the
  // proposal, P1 onward, is an act of the presentation (deck.html).
  function isTemplate() { return false; }
  function href(id) { return 'deck.html#' + id; }

  // ---------- the song ----------
  // One audio element for the whole site, and, once it is first played from a
  // click, an analyser for the spectrum (only over http: a file:// page would
  // play the song silent through Web Audio).
  let song = null, an = null;
  function audio() {
    if (song) return song;
    song = new Audio('assets/media/shi-kuai-qian.mp3');
    song.preload = 'none';
    song.loop = true;
    song.addEventListener('play', () => root.classList.add('song-playing'));
    song.addEventListener('pause', () => root.classList.remove('song-playing'));
    return song;
  }
  function analyser(peek) {
    if (an !== null || peek) return an || null;
    an = false;
    if (/^https?:$/.test(location.protocol) && window.AudioContext) {
      try {
        const ac = new AudioContext();
        const src = ac.createMediaElementSource(audio());
        const a = ac.createAnalyser();
        a.fftSize = 256;
        a.smoothingTimeConstant = 0.8;
        src.connect(a);
        a.connect(ac.destination);
        an = { ac, a, data: new Uint8Array(a.frequencyBinCount) };
      } catch (e) { an = false; }
    }
    return an || null;
  }
  function toggleSong() {
    const a = audio();
    if (!a.paused) { a.pause(); return; }
    const x = analyser();
    if (x && x.ac.state === 'suspended') x.ac.resume();
    a.play().catch(() => {});
  }

  // ---------- the lyrics, in a window of their own ----------
  const lyrics = (() => {
    let box = null, body = null, opened = false, back = null;
    const pad2 = (n) => String(n).padStart(2, '0');
    const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-play" d="M8 5v14l11-7z"/><path class="i-pause" d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg>';
    function build() {
      const L = SITE.lyrics;
      box = document.createElement('div');
      box.className = 'lyr';
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-label', SITE.project.song + ' 歌词');
      box.innerHTML = `<div class="lyr-panel">
        <aside class="lyr-side">
          <p class="lyr-kicker">LYRICS · 歌词</p>
          <h2 class="lyr-title">${SITE.project.song}</h2>
          <p class="lyr-by">${SITE.project.name} · 词曲演唱</p>
          <button class="lyr-play" type="button">${ICON}<span>播放</span><i class="lyr-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></i></button>
          <nav class="lyr-nav">${L.sections.map((x, i) => `<button type="button" data-i="${i}"><b>${pad2(i + 1)}</b>${x.name}</button>`).join('')}</nav>
          <label class="lyr-toggle"><input type="checkbox" checked><span>显示苗语释义</span></label>
          <p class="lyr-note">${L.note}</p>
        </aside>
        <div class="lyr-body">${L.sections.map((x, i) => `<section class="lyr-sec${/苗语/.test(x.name) ? ' is-miao' : ''}" data-i="${i}">
            <h3><b>${pad2(i + 1)}</b>${x.name}</h3>
            ${x.lines.map((l, k) => (typeof l === 'string' ? `<p style="--k:${k}">${l}</p>` : `<p class="m" style="--k:${k}"><span>${l.sound}</span><em>${l.meaning}</em></p>`)).join('')}
          </section>`).join('')}</div>
        <button class="lyr-close" type="button">关闭<kbd>Esc</kbd></button>
      </div>`;
      document.body.append(box);
      body = box.querySelector('.lyr-body');
      box.querySelector('.lyr-close').addEventListener('click', close);
      box.addEventListener('click', (e) => { if (e.target === box) close(); });
      box.querySelector('.lyr-play').addEventListener('click', toggleSong);
      box.querySelector('.lyr-toggle input').addEventListener('change', (e) => box.classList.toggle('no-gloss', !e.target.checked));
      box.querySelectorAll('.lyr-nav button').forEach((b) => b.addEventListener('click', () => go(Number(b.dataset.i))));
      const secs = [...box.querySelectorAll('.lyr-sec')];
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.classList.add('is-in'); }), { root: body, threshold: 0.2 });
      secs.forEach((n) => io.observe(n));
      body.addEventListener('scroll', () => {
        const top = body.getBoundingClientRect().top + body.clientHeight * 0.3;
        let on = 0;
        secs.forEach((n, i) => { if (n.getBoundingClientRect().top < top) on = i; });
        box.querySelectorAll('.lyr-nav button').forEach((b, i) => b.classList.toggle('on', i === on));
      }, { passive: true });
      document.addEventListener('keydown', (e) => { if (opened && e.key === 'Escape') { e.preventDefault(); close(); } });
    }
    function go(i) {
      const n = body.querySelector(`.lyr-sec[data-i="${i}"]`);
      if (n) body.scrollTo({ top: n.offsetTop - 24, behavior: reduced ? 'auto' : 'smooth' });
    }
    function open(name) {
      if (!box) build();
      back = document.activeElement;
      opened = true;
      box.classList.add('open');
      root.classList.add('lyrics-open');
      const i = name ? SITE.lyrics.sections.findIndex((x) => x.name.includes(name)) : -1;
      requestAnimationFrame(() => { if (i >= 0) go(i); body.dispatchEvent(new Event('scroll')); box.querySelector('.lyr-close').focus({ preventScroll: true }); });
    }
    function close() {
      if (!opened) return;
      opened = false;
      box.classList.remove('open');
      root.classList.remove('lyrics-open');
      if (back && back.focus) back.focus({ preventScroll: true });
    }
    return { open, close, toggle: () => (opened ? close() : open()), isOpen: () => opened };
  })();
  // Follow a link as if it had been clicked, so the page curtain runs.
  function go(url) {
    const a = document.createElement('a');
    a.href = url;
    a.hidden = true;
    document.body.append(a);
    a.click();
    a.remove();
  }

  window.UI = { t, name, page, no, numbered, chapterOf, isTemplate, href, go, applyI18n, write, start, writeOnView, ink, drawInk, reveal, menu, transitions, player, reduced, audio, analyser, toggleSong, lyrics };
})();
