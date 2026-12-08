/*
  One proposal page: its canvas, handwritten title, body, takeaway, pending
  items and speaker notes, then a carousel of the other pages lying at an
  angle. Things animate as they scroll into view; the hero, a large faint page
  code and a progress line follow the scroll.
*/
(function () {
  const { t } = UI;
  const pages = SITE.pages;
  const reduced = UI.reduced;
  const html = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const NS = 'http://www.w3.org/2000/svg';
  const svg = (tag, attrs) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  };

  UI.applyI18n();
  UI.transitions();

  const id = new URLSearchParams(location.search).get('id') || 'P1';
  // only P1–P7 live here; the rest are acts of the deck
  if (!UI.isTemplate(id)) { location.replace(UI.href(id)); return; }
  const pending = id === 'pending';
  const index = pending ? -1 : Math.max(0, pages.findIndex((p) => p.id === id));
  const page = pending ? null : pages[index];
  const mains = pages.filter((p) => p.group === 'main');

  UI.menu(pending ? 'pending' : page.id === 'P7' ? 'listen' : page.group === 'backup' ? 'backup' : 'proposal');
  document.title = `${pending ? SITE.pending.title : page.id + ' ' + page.title} — ${SITE.project.title}`;

  const where = (p) => (p.group === 'main' ? `${p.id} · ${t('main')} ${String(mains.indexOf(p) + 1).padStart(2, '0')}／18` : `${p.id} · ${t('backup')}`);
  const timeLabel = (p) => (/秒$/.test(p.time) ? `${t('time')} ${p.time}` : '');

  // ---------- scroll-in motion ----------
  // onView(el, fn) runs fn once, when el first comes into view.
  const actions = new Map();
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const fns = actions.get(e.target) || [];
    actions.delete(e.target);
    fns.forEach((fn) => fn());
  }), { threshold: 0.1, rootMargin: '0px 0px -8% 0px' });
  function onView(node, fn) {
    if (!node) return;
    if (reduced) { fn(); return; }
    actions.set(node, (actions.get(node) || []).concat(fn));
    io.observe(node);
  }
  // Text with <br> turned into line breaks, for the handwriting.
  function lines(n) {
    let out = '';
    n.childNodes.forEach((c) => { out += c.nodeName === 'BR' ? '\n' : c.nodeType === 3 ? c.textContent : lines(c); });
    return out;
  }
  // Mark nodes to rise in one after another once their group is in view.
  function stagger(group, nodes, step = 90, kind = 'm-rise', base = 0) {
    if (!group || !nodes.length) return;
    nodes.forEach((n, i) => { n.classList.add(kind); n.style.setProperty('--md', base + i * step + 'ms'); });
    onView(group, () => nodes.forEach((n) => n.classList.add('is-in')));
  }

  // ---------- hero ----------
  const hero = $('.art-hero');
  const heroImg = hero.querySelector('img');
  if (pending) {
    hero.remove();
  } else {
    hero.setAttribute('aria-label', t('openImage'));
    heroImg.alt = page.photo ? page.photo.alt : `${page.id} ${page.title}`;
    Paint.get(page).then((u) => {
      heroImg.src = u;
      (heroImg.decode ? heroImg.decode() : Promise.resolve()).catch(() => {}).then(() => hero.classList.add('is-ready'));
    });
  }

  // ---------- title, tags, subtitle ----------
  const titleEl = $('.doc-title');
  const titleText = (pending ? SITE.pending.title : page.title).replace(/([，：])/g, '$1\n');
  UI.writeOnView(titleEl, titleText, { cps: 9, delay: 300 });

  const tags = pending
    ? ['核查日期 2026-12-08']
    : [where(page), page.cover ? page.kicker : page.owner && `${t('owner')}：${page.owner}`, timeLabel(page)].filter(Boolean);
  const tagBox = $('.tags');
  tagBox.append(...tags.map((x) => el('span', 'tag', x)));
  stagger(tagBox, [...tagBox.children], 90, 'm-rise', 500);

  const sub = $('.doc-sub');
  if (pending) sub.remove();
  else { sub.innerHTML = page.subtitle; stagger(sub, [sub], 0, 'm-rise', 650); }

  // ---------- cover (P1 only) ----------
  const cover = $('.doc-cover');
  if (page && page.cover) {
    const c = page.cover;
    cover.innerHTML = `
      <p class="cover-lead">${c.lead}</p>
      <dl class="cover-facts">
        <div><dt>${t('cycle')}</dt><dd>${c.date}</dd></div>
        <div><dt>${t('team')}</dt><dd>${c.team}</dd></div>
        <div><dt></dt><dd>${c.owner}</dd></div>
      </dl>`;
    stagger(cover, [cover.querySelector('.cover-lead'), ...$$('.cover-facts > div', cover)], 120);
  } else {
    cover.remove();
  }

  // ---------- body ----------
  const body = $('.doc-body');
  body.innerHTML = pending ? SITE.pending.body : page.body;
  if (!body.innerHTML.trim()) body.remove();

  // tables: scroll sideways on small screens; rows slide in one by one
  $$('table', body).forEach((tb) => {
    const wrap = el('div', 'table-wrap');
    tb.replaceWith(wrap);
    wrap.append(tb);
    stagger(wrap, $$('tr', tb), 75, 'm-row');
    onView(wrap, () => wrap.classList.add('is-in'));
  });

  // headings and paragraphs on the pending page
  stagger(body, $$(':scope > p, :scope > h3', body), 80);

  // panels and columns: rise in turn, their top rule draws across
  $$('.panels, .three-columns, .toolkit-columns, .member-actions', body).forEach((g) => stagger(g, [...g.children], 110, 'm-panel'));
  stagger(body, $$('.industry-lead, .limit, .kit-link, .event-art-summary > *, .closing-layout > div:first-child > *', body), 110);

  // figures count up from zero
  $$('.metric-value', body).forEach((v, i) => {
    const text = v.textContent;
    const nums = text.match(/\d+(\.\d+)?/g) || [];
    v.parentElement.classList.add('m-rise');
    v.parentElement.style.setProperty('--md', i * 140 + 'ms');
    onView(v, () => {
      v.parentElement.classList.add('is-in');
      if (reduced || !nums.length) return;
      const t0 = performance.now() + i * 140, dur = 1300;
      const step = (now) => {
        const k = Math.max(0, Math.min(1, (now - t0) / dur)), e = 1 - Math.pow(1 - k, 3);
        let j = 0;
        v.textContent = text.replace(/\d+(\.\d+)?/g, () => String(Math.round(Number(nums[j++]) * e)));
        if (k < 1) requestAnimationFrame(step); else v.textContent = text;
      };
      requestAnimationFrame(step);
    });
  });

  // lyric lines, the statement and the Miao lines are written out by hand
  function handwrite(nodes, cps, gap) {
    nodes.forEach((n) => {
      const text = lines(n).replace(/\s+$/, '');
      n.classList.add('hand');
      UI.write(n, text, { cps });
    });
    if (!nodes.length) return;
    onView(nodes[0], () => {
      let delay = 0;
      nodes.forEach((n) => {
        setTimeout(() => UI.start(n), reduced ? 0 : delay);
        delay += gap;
      });
    });
  }
  handwrite($$('.lyric-line', body), 11, 700);
  handwrite($$('.statement-quote', body), 10, 0);
  handwrite($$('.miao-sound', body), 9, 650);
  stagger(body, $$('.lyric-label, .miao-meaning', body), 160);

  // song structure: pills appear left to right along a drawn line; the Miao chorus gets circled
  $$('.song-flow', body).forEach((flow) => {
    const pills = [...flow.children];
    const line = svg('svg', { class: 'flow-line', 'aria-hidden': 'true', preserveAspectRatio: 'none', viewBox: '0 0 100 10' });
    line.append(svg('path', { d: 'M 0 5.4 C 20 4.6, 38 6, 55 5 C 70 4.3, 86 5.8, 100 5', pathLength: '1' }));
    flow.prepend(line);
    stagger(flow, pills, 170, 'm-pop', 250);
    const hi = flow.querySelector('.highlight');
    if (hi) {
      const ring = svg('svg', { class: 'flow-ring', viewBox: '0 0 120 54', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
      ring.append(svg('path', { d: 'M 66 3 C 30 1, 3 12, 4 28 C 5 45, 40 52, 70 50 C 100 48, 117 38, 116 24 C 115 9, 92 2, 50 6', pathLength: '1' }));
      hi.append(ring);
    }
    onView(flow, () => flow.classList.add('is-in'));
  });

  // event art: thumbnails wipe in; the photo-less media slots get a 待补 stamp
  stagger(body, $$('.event-art-thumb', body), 160, 'm-wipe');
  $$('.media-slot', body).forEach((slot) => {
    const img = slot.querySelector('img');
    if (img && page && page.image && img.getAttribute('src') === page.image) img.remove(); // already the hero
    if (!slot.querySelector('img')) {
      slot.classList.add('is-empty');
      slot.querySelector('.media-placeholder').prepend(el('span', 'slot-stamp hand', t('missing')));
    } else {
      slot.classList.add('has-image');
    }
    stagger(slot, [slot], 0, 'm-wipe');
  });
  $$('.language-card, .closing-layout > div:first-child', body).forEach((n) => stagger(n, [n], 0, 'm-rise'));

  // ---------- song player ----------
  $$('.song-player', body).forEach((box) => { UI.player(box); stagger(box, [box], 0, 'm-rise'); });

  // ---------- lyrics (the song page) ----------
  if (page && page.id === 'P6') {
    const L = SITE.lyrics;
    const sec = el('section', 'lyrics');
    sec.innerHTML = `<h2 class="lyrics-title hand">${t('lyrics')}</h2><p class="lyrics-note"></p><div class="lyrics-body"></div>`;
    sec.querySelector('.lyrics-note').textContent = L.note;
    const lb = sec.querySelector('.lyrics-body');
    L.sections.forEach((s) => {
      const row = el('div', 'lyrics-sec' + (s.name === '苗语副歌' ? ' is-miao' : ''));
      row.append(el('div', 'lyrics-name', s.name));
      const col = el('div', 'lyrics-lines');
      s.lines.forEach((ln) => {
        if (typeof ln === 'string') col.append(el('p', 'lyrics-line', ln));
        else {
          const p = el('p', 'lyrics-line');
          p.append(el('span', 'lyrics-sound', ln.sound), el('span', 'lyrics-gloss', ln.meaning));
          col.append(p);
        }
      });
      row.append(col);
      lb.append(row);
      stagger(row, [row.firstChild, ...col.children], 90);
    });
    body.after(sec);
    UI.writeOnView(sec.querySelector('.lyrics-title'), t('lyrics'), { cps: 8 });
  }

  // ---------- takeaway ----------
  const take = $('.doc-take');
  if (page && page.take) {
    take.innerHTML = `<p>${page.take}</p>`;
    const u = svg('svg', { class: 'take-line', viewBox: '0 0 300 12', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
    u.append(svg('path', { d: 'M 2 7 C 40 3.5, 80 9.5, 130 6 C 180 2.8, 230 9, 298 5', pathLength: '1' }));
    take.append(u);
    onView(take, () => take.classList.add('is-in'));
  } else {
    take.remove();
  }

  // ---------- pending items and sources ----------
  const specs = $('.doc-specs');
  const rows = page ? [[t('missing'), page.missing, 'is-missing'], [t('source'), page.source, '']].filter((r) => r[1]) : [];
  if (rows.length) {
    rows.forEach(([k, v, cls]) => {
      const row = el('div', cls);
      const dt = el('dt', '', k), dd = el('dd');
      dd.innerHTML = cls ? `<mark>${v}</mark>` : v;
      row.append(dt, dd);
      specs.append(row);
    });
    stagger(specs, [...specs.children], 140);
  } else {
    specs.remove();
  }

  // ---------- speaker notes ----------
  const notes = $('.doc-notes');
  if (page && page.notes) {
    const nb = $('.doc-notes-body');
    let h = `<p>${page.notes}</p>`;
    if (page.basis && page.basis !== page.source) h += `<p class="muted">${page.basis}</p>`;
    if (page.links.length) {
      h += `<h3>${t('links')}</h3><ul>` + page.links.map((l) =>
        `<li><a href="${l.href.replace(/"/g, '&quot;')}" target="_blank" rel="noopener noreferrer"></a></li>`).join('') + '</ul>';
    }
    nb.innerHTML = h;
    $$('a', nb).forEach((a, i) => { a.textContent = page.links[i].text; });
    // open and close with a height animation
    const sum = notes.querySelector('summary');
    sum.addEventListener('click', (e) => {
      if (reduced) return;
      e.preventDefault();
      const opening = !notes.open;
      const start = notes.offsetHeight;
      notes.open = true;
      const end = opening ? notes.scrollHeight : sum.offsetHeight;
      notes.classList.toggle('is-open', opening);
      const a = notes.animate([{ height: start + 'px' }, { height: end + 'px' }], { duration: 520, easing: 'cubic-bezier(.42,0,.22,1)' });
      a.onfinish = () => { if (!opening) notes.open = false; };
    });
    stagger(notes, [notes], 0, 'm-rise');
  } else {
    notes.remove();
  }

  // ---------- next page: the template's one ink link, then home ----------
  const prev = pages[index - 1], next = pages[index + 1];
  const enquire = $('.enquire');
  enquire.href = UI.href(next.id);
  enquire.textContent = `${t('nextPage')}　${next.id} ${next.title}`;
  UI.ink(enquire);
  onView(enquire, () => UI.drawInk(enquire));

  const back = $('.back-link');
  UI.ink(back, 'left');
  onView(back, () => UI.drawInk(back));

  // keyboard and page clicker: ← / PageUp back, → / PageDown on
  addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (e.target.closest && e.target.closest('.iso, .player-bar, input, textarea, select, [contenteditable]')) return;
    if (html.classList.contains('menu-open') || document.querySelector('.lightbox.is-open, .sheet.is-open')) return;
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); UI.go(prev ? UI.href(prev.id) : 'index.html'); }
    else if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); UI.go(enquire.href); }
  });

  requestAnimationFrame(() => html.classList.add('is-loaded'));

  // ---------- scroll: the hero drifts a little slower than the page ----------
  let ticking = false;
  function onScroll() {
    ticking = false;
    if (reduced || !hero.isConnected) return;
    const r = hero.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) heroImg.style.translate = `0 ${(-r.top * 0.12).toFixed(1)}px`;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  // ---------- lightbox ----------
  const box = el('div', 'lightbox');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = `<img alt=""><p class="lightbox-cap"></p><button class="lightbox-close" type="button" aria-label="${t('close')}">
    <svg viewBox="0 0 32 16" aria-hidden="true"><path d="M11.5 3 C 14 6, 17.5 9.5, 20.6 13.2"/><path d="M20.4 2.8 C 17.5 6, 14.5 9.8, 11.4 13"/></svg></button>`;
  document.body.append(box);
  let returnTo = null;
  function openBox(src, alt, from) {
    returnTo = from || null;
    box.querySelector('img').src = src;
    box.querySelector('img').alt = alt || '';
    box.querySelector('.lightbox-cap').textContent = alt || '';
    box.classList.add('is-open');
    box.setAttribute('aria-hidden', 'false');
    box.querySelector('button').focus();
  }
  function closeBox() {
    box.classList.remove('is-open');
    box.setAttribute('aria-hidden', 'true');
    if (returnTo) returnTo.focus();
  }
  if (hero.isConnected) hero.addEventListener('click', () => openBox(heroImg.src, heroImg.alt, hero));
  $$('.event-art-thumb', body).forEach((b) => {
    const img = b.querySelector('img');
    b.addEventListener('click', () => openBox(img.src, img.alt, b));
  });
  $$('.media-slot.has-image img', body).forEach((img) => {
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.addEventListener('click', () => openBox(img.src, img.alt, img));
    img.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openBox(img.src, img.alt, img); } });
  });
  box.addEventListener('click', closeBox);

  // ---------- Miao glosses ----------
  const sheet = el('div', 'sheet');
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-hidden', 'true');
  sheet.setAttribute('aria-labelledby', 'miao-title');
  const M = SITE.miao;
  sheet.innerHTML = `
    <div class="sheet-card">
      <button class="lightbox-close sheet-close" type="button" aria-label="${t('close')}">
        <svg viewBox="0 0 32 16" aria-hidden="true"><path d="M11.5 3 C 14 6, 17.5 9.5, 20.6 13.2"/><path d="M20.4 2.8 C 17.5 6, 14.5 9.8, 11.4 13"/></svg></button>
      <h2 id="miao-title" class="sheet-title hand"></h2>
      <p class="sheet-intro"></p>
      <ol class="miao-list"></ol>
      <p class="sheet-pending"></p>
    </div>`;
  sheet.querySelector('.sheet-title').textContent = M.title;
  sheet.querySelector('.sheet-intro').textContent = M.intro;
  sheet.querySelector('.sheet-pending').textContent = M.pending;
  const list = sheet.querySelector('.miao-list');
  const sounds = M.lines.map((ln) => {
    const li = el('li');
    const s = el('span', 'miao-big hand');
    li.append(s, el('span', 'miao-gloss', ln.meaning));
    list.append(li);
    return [s, ln.sound];
  });
  document.body.append(sheet);
  let sheetFrom = null;
  function openSheet(from) {
    sheetFrom = from;
    sheet.classList.add('is-open');
    sheet.setAttribute('aria-hidden', 'false');
    let delay = reduced ? 0 : 450;
    sounds.forEach(([n, text]) => {
      UI.write(n, text, { cps: 9 });
      setTimeout(() => UI.start(n), delay);
      delay += reduced ? 0 : 750;
    });
    sheet.querySelector('.sheet-close').focus();
  }
  function closeSheet() {
    sheet.classList.remove('is-open');
    sheet.setAttribute('aria-hidden', 'true');
    if (sheetFrom) sheetFrom.focus();
  }
  $$('.miao-open', document).forEach((b) => b.addEventListener('click', () => openSheet(b)));
  sheet.addEventListener('click', (e) => { if (e.target === sheet || e.target.closest('.sheet-close')) closeSheet(); });
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (box.classList.contains('is-open')) closeBox();
    if (sheet.classList.contains('is-open')) closeSheet();
  });

  // ---------- the other pages ----------
  const mi = mains.indexOf(page);
  const related = mains.slice(mi + 1).concat(mains.slice(0, mi));
  UI.writeOnView($('.related-title'), t('related'), { cps: 10 });
  Paint.linen().then((u) => html.style.setProperty('--linen', `url("${u}")`));
  Promise.all(related.map((p) => Paint.get(p))).then((urls) => carousel(related, urls));

  function carousel(list, urls) {
    const root = $('.iso');
    const stage = root.querySelector('.iso-stage');
    root.setAttribute('aria-label', t('related'));
    let small = innerWidth < 992;
    const step = () => (small ? 159 : 318);
    const cardW = () => (small ? 172 : 344);
    const depth = () => (small ? 11 : 19 * Math.min(1, innerWidth / 1440));

    let phase = 0, velocity = 0, hovering = false, kbFocus = false, manual = null, queued = 0;
    let inView = false, raf = 0, prevT = 0;
    let swipe = null, momentum = 0, suppressUntil = 0;
    const slots = [];
    const src = (i) => ((i % list.length) + list.length) % list.length;

    function card(p, url) {
      const link = el('a', 'iso-card');
      link.href = UI.href(p.id);
      link.draggable = false;
      link.setAttribute('aria-label', Canvas3D.label(p).filter(Boolean).join(' · '));
      const c = Canvas3D.build(p, url, { width: cardW(), k: 0.5, depth: depth() });
      link.append(c.root);
      return link;
    }
    function fill(slot, i) {
      slot.index = i;
      const p = list[src(i)];
      slot.node.replaceChildren(card(p, urls[src(i)]));
      slot.height = cardW() * (p.size[1] / p.size[0]);
    }
    function place(slot, dt) {
      const lag = 0.12 + (src(slot.index) % 4) * 0.055;
      const goal = phase - velocity * lag;
      slot.rp += (goal - slot.rp) * (dt ? 1 - Math.exp(-dt / lag) : 1);
      const pos = slot.index - slot.rp, k = small ? 0.5 : 1;
      const wobble = reduced ? 0 : Math.sin(slot.rp * 1.3 + slot.index * 0.8) * 5 * k;
      const x = (small ? -19 : 178) + pos * 318 * k;
      const y = 304 * k - pos * 48 * k - slot.height / 2 + wobble;
      slot.node.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
      slot.node.style.zIndex = String(20 + Math.round(pos));
      const link = slot.node.firstElementChild;
      if (link) link.tabIndex = pos >= -0.2 && pos < 3.5 ? 0 : -1;
    }
    let ahead = 0;
    function addSlot(i) {
      const s = { node: el('div', 'iso-slot'), index: i, rp: phase, height: 400 };
      stage.append(s.node);
      slots.push(s);
      fill(s, i);
      place(s, 0);
    }
    function ensureSlots() {
      const need = Math.ceil(root.clientWidth / step()) + 3;
      while (ahead < need) { ahead++; addSlot(Math.floor(phase) + ahead); }
    }
    for (let p = -4; p <= 0; p++) addSlot(Math.floor(phase) + p);
    ensureSlots();

    function recycle() {
      const lo = Math.floor(phase) - 4, hi = Math.floor(phase) + ahead;
      for (const s of slots) {
        if (s.index < lo) { fill(s, s.index + slots.length); s.rp = phase; }
        else if (s.index > hi) { fill(s, s.index - slots.length); s.rp = phase; }
      }
    }
    function enabled() { return inView && !document.hidden && !reduced; }
    function wake() { if (!raf) { prevT = 0; raf = requestAnimationFrame(tick); } }
    function tick(time) {
      raf = 0;
      const dt = prevT ? Math.min((time - prevT) / 1000, 0.05) : 0;
      prevT = time;
      const on = enabled();
      const want = on && !kbFocus && !(swipe && swipe.active) ? (hovering ? 0.045 : 0.14) : 0;
      velocity += (want - velocity) * (1 - Math.exp(-dt / 0.75));
      phase += velocity * dt;
      if (!(swipe && swipe.active) && Math.abs(momentum) > 0.001) { phase += momentum * dt; momentum *= Math.exp(-dt * 3.5); }
      if (!manual && queued) { const d = queued > 0 ? 1 : -1; queued -= d; manual = { d, t: 0, done: 0 }; }
      if (manual) {
        manual.t += reduced ? 1 : dt;
        const k = Math.min(1, manual.t / 1.4), pr = k * k * (3 - 2 * k);
        phase += manual.d * (pr - manual.done);
        manual.done = pr;
        if (k === 1) manual = null;
      }
      recycle();
      slots.forEach((s) => place(s, reduced ? 0 : dt));
      if (on || manual || queued || Math.abs(velocity) > 0.001 || Math.abs(momentum) > 0.001) raf = requestAnimationFrame(tick);
      else prevT = 0;
    }
    const advance = (d) => { queued += d; wake(); };

    const ctrls = root.querySelector('.iso-controls');
    ctrls.querySelector('[data-dir="-1"]').setAttribute('aria-label', t('prev'));
    ctrls.querySelector('[data-dir="1"]').setAttribute('aria-label', t('next'));
    ctrls.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => advance(Number(b.dataset.dir))));

    root.addEventListener('pointermove', (e) => { hovering = !!e.target.closest('.iso-slot'); wake(); });
    root.addEventListener('pointerleave', () => { hovering = false; wake(); });
    root.addEventListener('focusin', (e) => { kbFocus = !!e.target.closest('.iso-slot') && e.target.matches(':focus-visible'); wake(); });
    root.addEventListener('focusout', () => { kbFocus = false; wake(); });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); advance(e.key === 'ArrowLeft' ? -1 : 1); }
    });

    // touch: swipe sideways
    root.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' || e.target.closest('.iso-controls')) return;
      swipe = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, lt: performance.now(), active: false };
      momentum = 0;
    });
    root.addEventListener('pointermove', (e) => {
      if (!swipe || swipe.id !== e.pointerId) return;
      const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
      if (!swipe.active) {
        if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) { swipe = null; return; }
        if (Math.abs(dx) < 8) return;
        swipe.active = true; manual = null; queued = 0; velocity = 0;
        root.setPointerCapture(e.pointerId);
      }
      const now = performance.now(), dtt = Math.max(0.008, (now - swipe.lt) / 1000);
      const d = (swipe.lx - e.clientX) / step();
      phase += d;
      momentum = momentum * 0.35 + Math.max(-4, Math.min(4, d / dtt)) * 0.65;
      swipe.lx = e.clientX; swipe.lt = now;
      wake();
    });
    const endSwipe = (e) => {
      if (!swipe || swipe.id !== e.pointerId) return;
      if (swipe.active) { suppressUntil = performance.now() + 400; if (performance.now() - swipe.lt > 120) momentum = 0; }
      swipe = null;
      wake();
    };
    root.addEventListener('pointerup', endSwipe);
    root.addEventListener('pointercancel', (e) => { momentum = 0; endSwipe(e); });
    root.addEventListener('click', (e) => { if (performance.now() < suppressUntil) { e.preventDefault(); e.stopPropagation(); } }, true);

    new IntersectionObserver((es) => { inView = es[0].isIntersecting; wake(); }, { threshold: 0.01 }).observe(root);
    document.addEventListener('visibilitychange', wake);
    addEventListener('resize', () => {
      const s = innerWidth < 992;
      if (s !== small) {
        small = s;
        slots.forEach((sl) => fill(sl, sl.index));
      }
      ensureSlots();
      wake();
    });
    root.classList.add('is-ready');
    wake();
  }
})();
