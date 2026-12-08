/*
  The proposal, P1 onward: one full-screen act per page, grouped in modules.
  The cover comes first, then the modules' pages, each in a form of its own;
  moving into a new module, a band of its colour sweeps across with its
  number while the particles (field.js) write that number. Pages: a
  record sleeve, uploads against plays, a stage calendar, a target of rings,
  lenses on the benchmarks, the song's structure as a waveform, a spectrum
  round the disc, program cards and a release strip, a launch order beside the
  live-stream plan, the event's prints, a money flow, a ledger, thirteen
  weeks, a roster, a fix-it tree, a workflow, stairs, signatures, and the
  backup pages; and the MV, a week of programs, the animated short with its
  flowchart, the platforms' own ways in, six months lane by lane, the Q-version
  figure. Page numbers (P1, P2, …) follow the deck order (UI.no). Charts use
  only what the proposal gives; nothing is made up.

  The clicker (→ ↓ PageDown Space) walks through the items of the act in view,
  then moves on; ← ↑ PageUp walk back. T opens the contents, L the lyrics,
  N the speaker notes.
*/
(function () {
  const { t } = UI;
  const reduced = UI.reduced;
  const html = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, cls, h) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (h != null) n.innerHTML = h;
    return n;
  };
  const NUM = '壹贰叁肆伍陆柒捌玖拾';
  const no = (i) => NUM[i] || String(i + 1);
  const pad = (n) => String(n).padStart(2, '0');
  const text = (h) => el('div', '', h).textContent.replace(/\s+/g, ' ').trim();
  const secs = (p) => { const m = /(\d+)\s*秒/.exec((p && p.time) || ''); return m ? Number(m[1]) : 0; };
  const mmss = (s) => `${pad(Math.floor(s / 60))}′${pad(s % 60)}″`;

  UI.applyI18n();
  UI.transitions();

  const pages = SITE.pages;
  const chapters = SITE.chapters;
  const modules = chapters.filter((c) => c.id !== 'backup');
  const modLabel = (c) => (c.id === 'backup' ? '备查' : '模块 ' + pad(chapters.indexOf(c) + 1));
  // each module's colour: its record sleeve in the contents, its band between modules
  const SLEEVE = { why: '#20264a', person: '#9e2f27', content: '#2f5560', live: '#b0612a', plan: '#2b3a8c', ai: '#4a3a8c', reuse: '#2d5a48', backup: '#3a393f' };
  // the materials still missing, without the internal item codes
  const clean = (h) => String(h || '').replace(/^\[|\]$/g, '').replace(/M\d{2}(\/M\d{2})*\s*/g, '').trim();
  // a few subtitles were notes on what had arrived; on screen they say what the page shows
  const SUB = {
    P6: '人物入口、生活场景、情绪落点；苗语副歌唱在中段',
    P7: '声音、画面、字幕、呈现四步做成样片；演唱是真人，画面由 AI 辅助',
    P10: '成都望平店拟定首场“以故事成歌”；档期、容量与报名规则待店方确认',
    P16: '热点、制作、复盘、回收四步接成流程；团队实跑证据待补'
  };

  // ---------- small parts ----------
  const ICON = {
    video: '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="5" y="9" width="30" height="22" rx="3"/><path d="M17 15 L25 20 L17 25 Z"/></svg>',
    image: '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="5" y="8" width="30" height="24" rx="3"/><circle cx="14" cy="16" r="3"/><path d="M7 29 L17 20 L24 26 L28 22 L34 28"/></svg>'
  };
  const chip = (label, kind = 'todo') => `<span class="chip ${kind}"><i></i>${label}</span>`;
  const slot = (label, kind = 'image') => `<div class="slot">${ICON[kind]}${chip('待补')}<span>${label}</span></div>`;

  // A table in a page body, as its header labels and rows of cell HTML.
  function tables(bodyHtml) {
    const d = el('div', '', bodyHtml);
    const out = { head: [], rows: [] };
    $$('table', d).forEach((tb, k) => {
      const rows = [...tb.rows].map((r) => [...r.cells].map((c) => c.innerHTML.trim()));
      if (!k) out.head = rows[0].map(text);
      out.rows.push(...rows.slice(1));
    });
    return out.rows.length ? out : null;
  }

  const eq = '<span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';

  // ---------- acts ----------
  const deck = $('.deck');
  const acts = [];
  function register(sec, ctl) {
    const a = Object.assign({ sec, id: sec.id, step: 0, steps: 1, set() {}, enter() {}, leave() {} }, ctl);
    sec.__act = a;
    acts.push(a);
    deck.append(sec);
    return a;
  }
  const actOf = (sec) => acts.find((a) => a.sec === sec);
  const goStep = (sec, i) => { const a = actOf(sec); if (a) setStep(a, i); };
  const button = (cls, h, onClick) => { const b = el('button', cls, h); b.type = 'button'; b.addEventListener('click', onClick); return b; };

  // the frame every page act shares: page, module, place in the module, title, subtitle, takeaway
  const letters = (s) => (/[<&]/.test(s) ? s : Array.from(s).map((ch, i) => `<span class="ch" style="--i:${i}">${ch}</span>`).join(''));
  function shell(p, layout, opts = {}) {
    const c = opts.chapter || UI.chapterOf(p);
    const sec = el('section', `act ${layout}`);
    sec.id = p.id;
    sec.style.setProperty('--mc', SLEEVE[c.id] || '#b4282e');
    const k = c.pages.indexOf(p.id);
    const sub = SUB[p.id] || p.subtitle;
    const code = UI.no(p.id);
    sec.innerHTML = `
      <div class="act-deco" aria-hidden="true"><i class="dc-mark tl"></i><i class="dc-mark tr"></i><i class="dc-mark bl"></i><i class="dc-mark br"></i>
        <span class="dc-side">${SITE.project.name}　·　十块钱的梦想　·　${code}</span><span class="dc-dots"></span>
        <svg class="dc-seal" viewBox="0 0 100 100"><path id="dcp-${p.id}" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" fill="none"/><text><textPath href="#dcp-${p.id}">以故事成歌 · 十块钱的梦想 · 以故事成歌 · 十块钱的梦想 ·</textPath></text><circle cx="50" cy="50" r="24"/><text class="dc-ten" x="50" y="58">10</text></svg></div>
      <span class="act-wm" aria-hidden="true">${code.replace(/^P(\d)$/, 'P0$1').replace(/^P/, '')}</span>
      <header class="act-head">
        <p class="act-kicker pop">${eq}<span class="act-track">${code}</span><span class="act-ch">${modLabel(c)} · ${c.name}</span><span class="act-of">${pad(k + 1)} / ${pad(c.pages.length)}</span></p>
        <h2 class="act-title" aria-label="${p.title.replace(/"/g, '&quot;')}">${letters(p.title)}</h2>
        ${sub ? `<p class="act-sub pop" style="--d:160ms">${sub}</p>` : ''}
      </header>
      <div class="act-side"></div>
      <div class="act-vis"></div>
      <footer class="act-foot"></footer>`;
    const foot = $('.act-foot', sec);
    const take = (p.take || '').replace(/<button[\s\S]*?<\/button>/g, '').trim();
    if (take) foot.append(el('p', 'act-take pop', `<b>要点</b><span>${take}</span>`));
    $$('.pop', foot).forEach((n, i) => n.style.setProperty('--d', 460 + i * 110 + 'ms'));
    return sec;
  }
  function tidy(sec) {
    ['.act-side', '.act-foot'].forEach((s) => { const n = $(s, sec); if (n && !n.children.length) n.remove(); });
  }
  const popIn = (n, d) => { n.classList.add('pop'); n.style.setProperty('--d', d + 'ms'); return n; };
  const marker = (nodes, s) => nodes.forEach((n, i) => { n.classList.toggle('on', i === s); n.classList.toggle('done', i < s); });

  // ---------- numbers that count up when their act comes in ----------
  function countUp(node, to, ms, dec = 0) {
    if (reduced) { node.textContent = to.toFixed(dec); return; }
    const t0 = performance.now();
    const f = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      node.textContent = (to * (1 - Math.pow(1 - k, 3))).toFixed(dec);
      if (k < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }
  const PLAY_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-play" d="M8 5v14l11-7z"/><path class="i-pause" d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg>';
  const centre = (node, sec) => { const r = node.getBoundingClientRect(), R = sec.getBoundingClientRect(); return { x: r.left - R.left + r.width / 2, y: r.top - R.top + r.height / 2, w: r.width, h: r.height }; };

  // ---------- the dream ticket: an original stub for 十块钱, never a banknote ----------
  // The fans' token for the song: a ticket with a "10" on it, to write a dream
  // on the back. It must never look like money: no notes, no bank, no
  // portraits; it says on its face that it is only for cheering.
  const ticket = (cls = '') => `<div class="tk ${cls}"><div class="tk-face tk-front">
      <div class="tk-main"><span class="tk-no">No.0010</span><b class="tk-ten">10</b><span class="tk-name">十块钱的梦想</span><span class="tk-by">${SITE.project.name} · 以故事成歌</span></div>
      <div class="tk-stub"><b>梦想票</b><em>仅作应援 · 不可流通</em></div></div>
    <div class="tk-face tk-back"><p>我的十块钱梦想：</p><i></i><i></i><i></i><span>写好，贴上小屋的梦想墙</span></div></div>`;

  // ---------- TEN: three tags, one symbol, and what the listeners do with it ----------
  function ten(sec) {
    const TAGS = [
      { tag: '底层青年', ten: '十块钱：一顿饭，一张车票', fan: '讲出“兜里只剩十块钱的时候”', where: '一首歌，一件真事 · 你点的故事，我唱' },
      { tag: '话唠', ten: '直播间聊不停，连麦聊十块钱的故事', fan: '弹幕刷“10”，连麦讲自己的十块钱', where: '连麦直播 · 每周五晚' },
      { tag: '十块钱的梦想', ten: '梦想票：一张写梦想的票', fan: '写下自己的十块钱梦想，贴上梦想墙', where: '以故事成歌现场 · 边走边唱' }
    ];
    const FANS = [
      { k: '梦想票', b: '现场入场领一张，背面写梦想，贴上梦想墙' },
      { k: '“十”字手势', b: '两根食指交叉比“十”，合影和直播都用' },
      { k: '弹幕口令“10”', b: '直播里刷“10”，就是“我在听”' },
      { k: '“10”周边', b: '串珠、鞋扣、零钱包都带“10”' }
    ];
    const vis = $('.act-vis', sec);
    const box = el('div', 'ten');
    box.innerHTML = `
      <div class="ten-stage pop" style="--d:160ms"><span class="ten-ghost" aria-hidden="true">10</span>${ticket()}<p class="ten-note">原创票根设计 · 不用真钱，不仿印人民币</p></div>
      <div class="ten-map">
        <div class="ten-head pop" style="--d:240ms"><span>标签</span><span>落到“十块钱”上</span><span>听众做什么</span></div>
        ${TAGS.map((x, i) => `<button type="button" class="ten-row pop" style="--d:${320 + i * 100}ms"><b class="ten-tag">#${x.tag}</b><span class="ten-ten">${x.ten}</span><span class="ten-fan">${x.fan}<em>${x.where}</em></span></button>`).join('')}
        <div class="ten-fans pop" style="--d:660ms"><p>应援物</p>${FANS.map((f) => `<span><b>${f.k}</b>${f.b}</span>`).join('')}</div>
      </div>`;
    vis.append(box);
    const rows = $$('.ten-row', box), fans = $('.ten-fans', box), tk = $('.tk', box), stage = $('.ten-stage', box);
    rows.forEach((r, i) => r.addEventListener('click', () => goStep(sec, i)));
    fans.addEventListener('click', () => goStep(sec, TAGS.length));
    tk.addEventListener('click', () => tk.classList.toggle('flip'));
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      tk.style.setProperty('--rx', (((e.clientY - r.top) / r.height - 0.5) * -16).toFixed(2) + 'deg');
      tk.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 22).toFixed(2) + 'deg');
    });
    stage.addEventListener('pointerleave', () => { tk.style.setProperty('--rx', '0deg'); tk.style.setProperty('--ry', '0deg'); });
    return {
      steps: TAGS.length + 1,
      set(s) {
        marker(rows, s);
        fans.classList.toggle('on', s === TAGS.length);
        tk.classList.toggle('flip', s === TAGS.length);
      }
    };
  }

  // ---------- P1: the cover; the portrait is a record sleeve, the disc slides out ----------
  function cover(sec, p) {
    const c = p.cover, ph = p.photo;
    sec.innerHTML = `
      <div class="cv-text">
        <p class="cv-kicker pop">${eq}<span>${c.kicker}</span></p>
        <h1 class="cv-title pop" style="--d:120ms">${c.title.replace(/《10块钱》/, '<em>10块钱</em>')}</h1>
        <p class="cv-sub pop" style="--d:220ms">${c.sub}</p>
        <p class="cv-tags pop" style="--d:260ms">${(SITE.project.tags || []).map((x, i) => `<span style="--i:${i}">#${x}</span>`).join('')}</p>
        <p class="cv-lead pop" style="--d:300ms">${c.lead}</p>
        <div class="cv-actions pop" style="--d:380ms">
          <button class="cv-btn cv-play" type="button">${PLAY_ICON}<span>播放${SITE.project.song}</span></button>
          <button class="cv-btn ghost cv-lyrics" type="button">歌词<kbd>L</kbd></button>
        </div>
        <dl class="cv-meta pop" style="--d:460ms"><div><dt>周期</dt><dd>${c.date}</dd></div><div><dt>小组</dt><dd>${c.team.replace(/<br\s*\/?>/gi, ' · ')}</dd></div></dl>
      </div>
      <div class="cv-art">
        <div class="cv-record pop" style="--d:200ms">
          <div class="cv-disc"><i></i><span>${SITE.project.song}</span></div>
          <figure class="cv-sleeve"><img src="${ph.src}" alt=""><figcaption>${ph.title}</figcaption></figure>
          ${ticket('cv-ticket')}
        </div>
        <p class="cv-hint pop" style="--d:900ms"><span>向下滚动，或按 →</span><i></i></p>
      </div>`;
    $('.cv-sleeve img', sec).alt = ph.alt;
    const art = $('.cv-art', sec), rec = $('.cv-record', sec);
    art.addEventListener('pointermove', (e) => {
      const r = art.getBoundingClientRect();
      rec.style.setProperty('--rx', (((e.clientY - r.top) / r.height - 0.5) * -10).toFixed(2) + 'deg');
      rec.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 14).toFixed(2) + 'deg');
    });
    art.addEventListener('pointerleave', () => { rec.style.setProperty('--rx', '0deg'); rec.style.setProperty('--ry', '0deg'); });
    $('.cv-play', sec).addEventListener('click', UI.toggleSong);
    $('.cv-lyrics', sec).addEventListener('click', () => UI.lyrics.open());
    return { form: () => { const d = centre($('.cv-disc', sec), sec); return ['record', { x: d.x, y: d.y, s: d.w * 0.98, tilt: 1.32 }]; } };
  }

  // ---------- P2: a flood of uploads against a trickle of plays ----------
  function signal(sec, p) {
    const d = el('div', '', p.body);
    const m = $$('.metrics > div', d).map((x) => ({ v: text($('.metric-value', x).innerHTML), l: text($('.metric-label', x).innerHTML) }));
    const side = $('.act-side', sec), vis = $('.act-vis', sec);
    side.append(popIn(el('div', 'case', `<p class="case-cap"><span>国内个案</span>${chip('个人自述', 'check')}</p><p class="case-text">${text($('.industry-lead', d).innerHTML).replace(/^国内制作个案：/, '')}</p>`), 300));
    side.append(popIn(el('blockquote', 'punch', 'AI 降低了做歌的门槛，<br>但没有降低<em>被记住</em>的门槛。<cite>小组说明 · 结论</cite>'), 420));
    const dots = Array.from({ length: 90 }, (_, i) => `<i style="--k:${i}"></i>`).join('');
    const ticks = [0, 25, 50, 75, 100].map((v) => `<span style="--x:${v / 100}">${v}%</span>`).join('');
    const box = popIn(el('div', 'signal'), 240);
    box.innerHTML = `
      <div class="sig-block sig-count"><p class="sig-cap"><b>01</b>${m[0].l}</p>
        <p class="sig-big"><span class="sig-n">0</span><small>万首<br>每天</small></p>
        <div class="sig-dots">${dots}</div><p class="sig-key"><i></i>每点约 1000 首 · 原文“${m[0].v}”</p></div>
      <div class="sig-block sig-bars">
        <div class="sig-bar up"><p class="sig-cap"><b>02</b>${m[1].l}</p><div class="sig-track"><i class="fill" style="--w:.5"></i><i class="more"></i></div><p class="sig-val">${m[1].v}</p></div>
        <div class="sig-bar plays"><p class="sig-cap"><b>03</b>${m[2].l}</p><div class="sig-track"><i class="fill" style="--w:.01"></i><i class="range" style="--a:.01;--w:.02"></i></div><p class="sig-val">${m[2].v}</p></div>
        <div class="sig-ticks">${ticks}</div>
        <p class="sig-so">上传很多 ≠ 被听见</p>
      </div>
      <p class="sig-limit">${chip('口径', 'none')}<span>${$('.limit', d).innerHTML}</span></p>`;
    vis.append(box);
    const blocks = [$('.sig-count', box), $('.sig-bar.up', box), $('.sig-bar.plays', box)];
    return {
      steps: 3,
      set(s) { blocks.forEach((b, i) => { b.classList.toggle('on', i === s); b.classList.toggle('seen', i <= s); }); box.classList.toggle('done', s === 2); },
      enter() { countUp($('.sig-n', box), 9, 1600); }
    };
  }

  // ---------- P3: the singer, as four small charts ----------
  function profile(sec, p) {
    const d = el('div', '', p.body);
    const panels = $$('.panels > div', d).map((x) => ({ h: $('.panel-heading', x).innerHTML, b: $('.panel-body', x).innerHTML }));
    const side = $('.act-side', sec), vis = $('.act-vis', sec);
    side.append(popIn(el('p', 'tags', ['流行＋民歌', '苗语', '湘西', '大冰的小屋驻唱'].map((x) => `<span>${x}</span>`).join('')), 260));
    side.append(popIn(el('div', 'side-slot', slot(`${text($('.media-title', d).innerHTML)} · ${text($('.media-hint', d).innerHTML)}`, 'video')), 340));
    const cal = Array.from({ length: 30 }, (_, i) => `<i class="${i < 27 ? 'on' : i === 27 ? 'half' : ''}" style="--k:${i}"></i>`).join('');
    const week = '一二三四五六日'.split('').map((w, i) => `<i class="${i < 3 ? 'on' : i === 3 ? 'half' : ''}" style="--k:${i}"><span>${w}</span></i>`).join('');
    const songs = Array.from({ length: 5 }, (_, i) => `<i class="${i < 4 ? 'on' : 'half'}" style="--k:${i}"></i>`).join('');
    const box = popIn(el('div', 'prof'), 240);
    const viz = [
      `<div class="p-cal">${cal}</div><p class="p-num"><b>27–28</b><span>天 / 月<br>小屋驻唱</span></p><p class="p-more">一场约 10–30 人<em>小组说明 · 本人自述</em></p>`,
      `<div class="p-songs">${songs}</div><p class="p-num"><b>4–5</b><span>首<br>原创</span></p>`,
      `<div class="p-week">${week}</div><p class="p-num"><b>3–4</b><span>天 / 周<br>投入本计划</span></p>`,
      `<p class="p-quote">想让人<br>回到记忆里</p><div class="p-seals"><span>不改风格</span><span>不炒作</span></div>`
    ];
    const tiles = viz.map((v, i) => {
      const n = button('p-tile t' + (i + 1), `<span class="p-h"><b>${pad(i + 1)}</b>${panels[i].h}</span>${v}<span class="p-b">${panels[i].b}</span>`, () => goStep(sec, i));
      box.append(n);
      return n;
    });
    vis.append(box);
    return { steps: tiles.length, set(s) { marker(tiles, s); } };
  }

  // ---------- P4: the positioning as a target, from the song outward ----------
  function target(sec, p) {
    const d = el('div', '', p.body);
    const cols = $$('.three-columns > div', d).map((x) => ({ h: $('.panel-heading', x).innerHTML, b: $('.panel-body', x).innerHTML }));
    const side = $('.act-side', sec), vis = $('.act-vis', sec);
    side.append(popIn(el('blockquote', 'pos-quote', `<span>长期定位</span><p>${$('.statement-quote', d).innerHTML}</p>`), 260));
    const box = popIn(el('div', 'tgt'), 240);
    // Three tiers, the widest lowest, seen from above at an angle: each a top
    // ellipse and the band of its side. Y0 is the top of the drawing.
    const cx = 300, Y0 = 110, VH = 350, T = 26, K = 0.42;
    const tiers = cols.map((c, i) => ({ c, i, R: 260 * (0.5 + i * 0.25), cy: 300 - (cols.length - 1 - i) * 42 }));
    const band = (R, cy, t) => `M${cx - R},${cy} A${R},${R * K} 0 0 0 ${cx + R},${cy} L${cx + R},${cy + t} A${R},${R * K} 0 0 1 ${cx - R},${cy + t} Z`;
    const at = (y) => (((y - Y0) / VH) * 100).toFixed(2) + '%';
    const inner = tiers[0], core = { R: 78, cy: inner.cy - 50 };
    const sweep = (R) => `<g transform="translate(${cx} ${tiers[tiers.length - 1].cy}) scale(1 ${K})"><path class="tgt-sw" d="M0,0 L${R},0 A${R},${R} 0 0 1 ${(R * Math.cos(0.9)).toFixed(1)},${(R * Math.sin(0.9)).toFixed(1)} Z">${reduced ? '' : '<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="7s" repeatCount="indefinite"/>'}</path></g>`;
    box.innerHTML = `<div class="tgt-rings">
        <svg class="tgt-svg" viewBox="0 ${Y0} 600 ${VH}" aria-hidden="true">
          <defs>
            <linearGradient id="tgSide" x1="0" x2="1"><stop offset="0" stop-color="#e4e4e4"/><stop offset=".5" stop-color="#f7f7f7"/><stop offset="1" stop-color="#dcdcdc"/></linearGradient>
            <linearGradient id="tgSideOn" x1="0" x2="1"><stop offset="0" stop-color="#8f1e23"/><stop offset=".5" stop-color="#c8343a"/><stop offset="1" stop-color="#7d1a1f"/></linearGradient>
            <linearGradient id="tgCore" x1="0" x2="1"><stop offset="0" stop-color="#000"/><stop offset=".5" stop-color="#2a2a2a"/><stop offset="1" stop-color="#000"/></linearGradient>
            <radialGradient id="tgSw"><stop offset="0" stop-color="rgba(180,40,46,0)"/><stop offset="1" stop-color="rgba(180,40,46,.35)"/></radialGradient>
            <radialGradient id="tgShadow"><stop offset="0" stop-color="rgba(0,0,0,.16)"/><stop offset="1" stop-color="rgba(0,0,0,0)"/></radialGradient>
          </defs>
          <ellipse cx="${cx}" cy="${tiers[tiers.length - 1].cy + T + 14}" rx="290" ry="${290 * K * 0.8}" fill="url(#tgShadow)"/>
          ${tiers.slice().reverse().map((x) => `<g class="tgt-disc" style="--k:${x.i}" data-i="${x.i}">
            <path class="tgt-side" d="${band(x.R, x.cy, T)}"/>
            <ellipse class="tgt-top" cx="${cx}" cy="${x.cy}" rx="${x.R}" ry="${x.R * K}"/>
            <ellipse class="tgt-dash" cx="${cx}" cy="${x.cy}" rx="${x.R - 12}" ry="${(x.R - 12) * K}"/>
            ${x.i === tiers.length - 1 ? sweep(x.R - 2) : ''}
          </g>`).join('')}
          <g class="tgt-coreg"><path d="${band(core.R, core.cy, 50)}" fill="url(#tgCore)"/><ellipse cx="${cx}" cy="${core.cy}" rx="${core.R}" ry="${core.R * K}" fill="#161616"/></g>
        </svg>
        ${tiers.map((x) => `<button type="button" class="tgt-label" style="left:50%;top:${at(x.cy + x.R * K + T / 2)}"><b>${pad(x.i + 1)}</b>${x.c.h}</button>`).join('')}
        <div class="tgt-name" style="top:${at(core.cy)}"><b>${SITE.project.name}</b><span>${SITE.project.song}</span></div>
      </div>
      <div class="tgt-card"></div>`;
    vis.append(box);
    const discs = cols.map((_, i) => $(`.tgt-disc[data-i="${i}"]`, box)), labels = $$('.tgt-label', box), card = $('.tgt-card', box);
    const rings = cols.map((_, i) => ({ classList: { toggle: (k, on) => { discs[i].classList.toggle(k, on); labels[i].classList.toggle(k, on); } } }));
    discs.forEach((g, i) => g.addEventListener('click', () => goStep(sec, i)));
    labels.forEach((b, i) => b.addEventListener('click', () => goStep(sec, i)));
    return {
      steps: cols.length,
      set(s) {
        marker(rings, s);
        card.classList.remove('is-on');
        card.innerHTML = `<p class="tgt-k"><b>${pad(s + 1)}</b>${cols[s].h}${/假设/.test(cols[s].h) ? chip('待验证', 'plan') : ''}</p><p class="tgt-v">${cols[s].b}</p>`;
        requestAnimationFrame(() => requestAnimationFrame(() => card.classList.add('is-on')));
      },
      form: () => { const c = centre($('.tgt-rings', box), sec); return ['record', { x: c.x, y: c.y + c.h * 0.24, s: c.w * 0.62, tilt: 0.45 }]; }
    };
  }

  // ---------- P5: three lenses on the benchmarks ----------
  function lenses(sec, tb) {
    const side = $('.act-side', sec), vis = $('.act-vis', sec);
    // a sketch, not data: one spike against a steady run
    const spike = [2, 3, 2, 18, 3, 2, 3, 2, 2, 3], steady = [6, 7, 6, 8, 7, 8, 7, 9, 8, 9];
    const bars = (a, cls) => `<div class="sk ${cls}">${a.map((v, i) => `<i style="--h:${(v / 18).toFixed(3)};--k:${i}"></i>`).join('')}</div>`;
    side.append(popIn(el('div', 'sketch', `<div><p>只看最高赞</p>${bars(spike, 'spike')}</div><div><p>学会持续</p>${bars(steady, 'steady')}</div><span class="sketch-note">示意图，不是数据</span>`), 260));
    side.append(popIn(el('div', 'reson', `<p class="reson-cap"><span>共鸣点 · 草稿</span><em>小组说明</em></p><ol><li>被理解，比被鼓励更重要</li><li>具体的场景，比抽象的情怀更打动人</li><li>把压力说出来，不假装积极</li></ol>`), 360));
    const box = popIn(el('div', 'lens'), 240);
    const nodes = tb.rows.map((r, i) => {
      const role = r[0].split(/<br\s*\/?>/i)[0];
      const n = button('lens-card', `<span class="lens-eye" aria-hidden="true"><i></i></span><span class="lens-no">${pad(i + 1)}</span><h3>${role}</h3>
        <span class="lens-q"><em>${tb.head[1]}</em>${r[1]}</span><span class="lens-arrow" aria-hidden="true"></span><span class="lens-a"><em>${tb.head[2]}</em>${r[2]}</span>`, () => goStep(sec, i));
      box.append(n);
      return n;
    });
    vis.append(box);
    return { steps: nodes.length, set(s) { marker(nodes, s); } };
  }

  // ---------- P6: the song's structure as a waveform, the lines that carry it ----------
  function songmap(sec, p) {
    const d = el('div', '', p.body);
    const rows = $$('.lyric-rows > div', d).map((x) => ({ k: $('.lyric-label', x).innerHTML, v: $('.lyric-line', x).innerHTML }));
    const parts = SITE.lyrics.sections.map((x) => ({ name: x.name, n: x.lines.length }));
    const total = parts.reduce((a, x) => a + x.n, 0);
    // where each carrying line sits in the song
    const where = [['主歌一'], ['主歌一', '尾声'], ['尾声']];
    const vis = $('.act-vis', sec);
    const box = el('div', 'songmap');
    let b = 0;
    const segs = parts.map((x, i) => {
      const n = x.n * 7;
      const bars = Array.from({ length: n }, (_, j) => { const k = b + j; const h = 0.22 + 0.78 * Math.abs(Math.sin(k * 0.37) * Math.cos(k * 0.113 + i)); return `<i style="--h:${h.toFixed(3)};--k:${k}"></i>`; }).join('');
      b += n;
      return `<button type="button" class="seg${/苗语/.test(x.name) ? ' miao' : ''}" style="flex:${x.n}" data-name="${x.name}"><span class="seg-wave">${bars}</span><span class="seg-name"><b>${pad(i + 1)}</b>${x.name}</span><span class="seg-n">${x.n} 行</span></button>`;
    }).join('');
    box.innerHTML = `<p class="sm-cap pop" style="--d:200ms"><span>歌曲结构 · 宽度按歌词行数</span><span>${parts.length} 段 · ${total} 行 · 点一段看歌词</span></p>
      <div class="segs pop" style="--d:260ms">${segs}</div>
      <div class="sm-rows">${rows.map((r, i) => `<button class="sm-row pop" style="--d:${440 + i * 90}ms" type="button"><span class="sm-k"><b>${pad(i + 1)}</b>${r.k}</span><span class="sm-v">${r.v}</span><span class="sm-at">${where[i].join(' · ')}</span></button>`).join('')}</div>`;
    vis.append(box);
    const segNodes = $$('.seg', box), rowNodes = $$('.sm-row', box);
    rowNodes.forEach((n, i) => n.addEventListener('click', () => goStep(sec, i)));
    segNodes.forEach((n) => n.addEventListener('click', () => UI.lyrics.open(n.dataset.name)));
    $('.act-head', sec).append(popIn(el('div', 'head-actions', ''), 300));
    const ha = $('.head-actions', sec);
    ha.append(button('cv-btn ghost', '完整歌词<kbd>L</kbd>', () => UI.lyrics.open()), button('cv-btn ghost', '苗语副歌释义', () => UI.lyrics.open('苗语')));
    return {
      steps: rows.length,
      set(s) { marker(rowNodes, s); segNodes.forEach((n) => n.classList.toggle('hit', where[s].includes(n.dataset.name))); }
    };
  }

  // ---------- P7: the song itself, with its spectrum round the disc ----------
  const spectra = [];
  function listen(sec, p) {
    const d = el('div', '', p.body);
    const panels = $$('.panels > div', d).map((x) => ({ h: $('.panel-heading', x).innerHTML, b: $('.panel-body', x).innerHTML }));
    const side = $('.act-side', sec), vis = $('.act-vis', sec);
    const ol = popIn(el('ol', 'steps4'), 260);
    const nodes = panels.map((x, i) => {
      const li = el('li', '', `<b>${pad(i + 1)}</b><div><h3>${x.h}</h3><p>${x.b}</p></div>`);
      li.addEventListener('click', () => goStep(sec, i));
      ol.append(li);
      return li;
    });
    side.append(ol);
    side.append(popIn(el('p', 'disclose', `<b>公开方式</b><span>文案写明“真人演唱＋AI 画面”，并使用平台的 AI 内容声明</span><em>小组说明</em>`), 400));
    const box = popIn(el('div', 'listen'), 220);
    box.innerHTML = `<div class="lp-stage"><canvas class="lp-spec"></canvas><div class="lp-disc"><i></i><span>${SITE.project.song}</span></div>
        <button class="lp-play" type="button" aria-label="播放或暂停">${PLAY_ICON}</button></div>
      <div class="lp-info"><p class="lp-title"><b>${SITE.project.song}</b><span>${SITE.project.name} · 主打歌 · 真人演唱</span></p>
        <div class="lp-bar" role="slider" tabindex="0" aria-label="播放进度"><i class="lp-fill"></i></div>
        <p class="lp-time"><span class="lp-cur">0:00</span><span class="lp-dur">–:––</span></p>
        <div class="lp-actions"><button class="cv-btn ghost lp-lyrics" type="button">歌词<kbd>L</kbd></button></div></div>
      <a class="lp-mv lp-mv-go" href="#MV">${ICON.video}<b>MV</b><span>下一页：完整 MV，和它在四个地方怎么用</span><i aria-hidden="true">→</i></a>`;
    vis.append(box);
    $('.lp-play', box).addEventListener('click', UI.toggleSong);
    $('.lp-lyrics', box).addEventListener('click', () => UI.lyrics.open());
    const audio = UI.audio();
    const fill = $('.lp-fill', box), cur = $('.lp-cur', box), dur = $('.lp-dur', box), bar = $('.lp-bar', box);
    const fmt = (s) => (isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '–:––');
    const tick = () => { fill.style.setProperty('--p', audio.duration ? (audio.currentTime / audio.duration).toFixed(4) : 0); cur.textContent = fmt(audio.currentTime); dur.textContent = fmt(audio.duration); };
    ['timeupdate', 'loadedmetadata', 'durationchange'].forEach((ev) => audio.addEventListener(ev, tick));
    bar.addEventListener('click', (e) => { if (!audio.duration) { UI.toggleSong(); return; } const r = bar.getBoundingClientRect(); audio.currentTime = ((e.clientX - r.left) / r.width) * audio.duration; });
    spectra.push($('.lp-spec', box));
    return { steps: nodes.length, set(s) { marker(nodes, s); }, reactive: true };
  }

  // ---------- P8 side: how often, as two weeks on a strip ----------
  function cadence(sec, tb) {
    const names = tb.rows.map((r) => text(r[0]));
    const days = Array.from({ length: 14 }, (_, i) => `<i class="night" style="--k:${i}"></i>`).join('');
    const pubs = [0, 1].map((w) => `<div class="cad-week"><span>第${'一二'[w]}周</span>${names.map((n, i) => `<i class="c${i + 1}" title="${n}" style="--k:${w * 3 + i}"></i>`).join('')}</div>`).join('');
    const box = popIn(el('div', 'plan cad'), 300);
    box.innerHTML = `<p class="plan-cap"><span>发布节奏</span><span>首轮尚未拍摄</span></p>
      <div class="cad-row"><b>每晚</b><span>小屋演出，顺手拍现场切片</span><span class="cad-nights">${days}</span></div>
      <div class="cad-row"><b>每周</b><span>挑 3 条发布；首轮两周 6 条，每个栏目两次</span><span class="cad-pubs">${pubs}</span></div>
      <div class="cad-row"><b>每月</b><span>1 场线下，现场再回流成短视频</span><span class="cad-month"><i></i></span></div>
      <p class="cad-key">${names.map((n, i) => `<span><i class="c${i + 1}"></i>${n}</span>`).join('')}</p>`;
    $('.act-side', sec).append(box);
  }

  // ---------- P9: the launch order, and the live-stream plan beside it ----------
  function order(sec, tb) {
    const vis = $('.act-vis', sec);
    const wrap = el('div', 'order-wrap');
    const lanes = popIn(el('div', 'order'), 240);
    const n = tb.rows.length;
    lanes.innerHTML = `<p class="order-cap"><span>渠道启动顺序</span><span class="order-axis"><em>先</em><i></i><em>后</em></span></p>`;
    const rows = tb.rows.map((r, i) => {
      const [name, what] = text(r[0]).split(/[：:]/);
      const row = el('div', 'o-row' + (i === n - 1 ? ' later' : ''));
      row.innerHTML = `<span class="o-no">${pad(i + 1)}</span><span class="o-name"><b>${name}</b>${what ? `<small>${what}</small>` : ''}</span>
        <span class="o-lane"><i class="o-bar" style="--a:${(i / (n + 2.6)).toFixed(3)};--k:${i}"><span>${r[1]}</span></i></span><span class="o-who">${r[2]}</span>`;
      row.addEventListener('click', () => goStep(sec, i));
      lanes.append(row);
      return row;
    });
    lanes.append(el('p', 'order-note', '条形只表示先后，不代表具体日期；先把抖音这个主阵地做稳'));
    const live = popIn(el('div', 'live'), 380);
    const STAGES = [
      ['阶段一 · 验证', '12/14—1/10', '先不开播，主攻短视频与现场切片'],
      ['阶段二 · 放大', '1/11—3/14', '试开直播，把看过短视频的人变成熟客'],
      ['阶段三 · 扩展', '3/15—6/30', '固定场次；打赏与礼物按实际结算']
    ];
    live.innerHTML = `
      <figure class="live-phone"><video src="assets/media/live.mp4" muted loop playsinline preload="metadata"></video>
        <span class="live-badge"><i></i>直播间演示</span><button class="live-sound" type="button" aria-pressed="false">开声音</button>
        <figcaption>模拟直播间画面 · 用户提供</figcaption></figure>
      <div class="live-plan"><p class="live-cap"><b>直播计划</b><span>小组说明 · 六个月三阶段</span></p>
        <ol class="live-steps">${STAGES.map(([a, b, c], i) => `<li style="--k:${i}"><span class="ls-dot"></span><b>${a}</b><em>${b}</em><span>${c}</span></li>`).join('')}</ol></div>`;
    wrap.append(lanes, live);
    vis.append(wrap);
    const video = $('video', live), sound = $('.live-sound', live), steps = $$('.live-steps li', live);
    sound.addEventListener('click', () => { video.muted = !video.muted; sound.setAttribute('aria-pressed', String(!video.muted)); sound.textContent = video.muted ? '开声音' : '静音'; if (!video.muted && !UI.audio().paused) UI.audio().pause(); });
    steps.forEach((li, i) => li.addEventListener('click', () => goStep(sec, n + i)));
    return {
      steps: n + STAGES.length,
      set(s) {
        marker(rows, s < n ? s : -1);
        marker(steps, s >= n ? s - n : -1);
        wrap.classList.toggle('on-live', s >= n);
      },
      enter() { video.play().catch(() => {}); },
      leave() { video.pause(); }
    };
  }

  // ---------- P8: three panels side by side, the current one opens ----------
  function accordion(sec, items) {
    const vis = $('.act-vis', sec);
    const box = popIn(el('div', 'acc'), 240);
    const nodes = items.map((it, i) => {
      const n = el('article', 'acc-item');
      n.innerHTML = `<div class="acc-body"><div class="acc-main"><span class="acc-no">${pad(i + 1)}</span><h3 class="acc-title">${it.title}</h3>
          <dl class="acc-fields">${it.fields.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>${it.chip || ''}</div>
          ${it.media ? `<div class="acc-media">${it.media}</div>` : ''}</div>`;
      n.prepend(button('acc-spine', `<b>${pad(i + 1)}</b><span>${it.label}</span>`, () => goStep(sec, i)));
      box.append(n);
      return n;
    });
    vis.append(box);
    return { steps: items.length, set(s) { marker(nodes, s); } };
  }

  // ---------- P11: who pays, which line, how it is counted ----------
  function moneyflow(sec, tb) {
    const vis = $('.act-vis', sec);
    const box = popIn(el('div', 'money'), 240);
    box.innerHTML = `<div class="money-head"><span>${tb.head[1]}</span><span></span><span>${tb.head[0]}</span><span></span><span>${tb.head[2]}</span></div>`;
    const rows = tb.rows.map((r, i) => {
      const row = el('div', 'money-row');
      row.innerHTML = `<span class="m-from">${r[1]}</span><span class="m-pipe"><i class="coin">¥</i></span><span class="m-line"><b>${pad(i + 1)}</b>${r[0]}</span><span class="m-pipe"><i class="coin">¥</i></span><span class="m-to">${r[2]}</span>`;
      row.addEventListener('click', () => goStep(sec, i));
      box.append(row);
      return row;
    });
    box.append(el('p', 'money-note', `${chip('待核', 'check')}<span>金额以实际报价与结算为准，这里不写数字</span>`));
    vis.append(box);
    return { steps: rows.length, set(s) { marker(rows, s); } };
  }

  // ---------- a ledger: the table itself, one row in focus ----------
  function ledger(sec, tb, opts = {}) {
    const vis = $('.act-vis', sec);
    const wrap = popIn(el('div', 'ledger-wrap'), 240);
    const cell = opts.cell || ((j, c) => c);
    const table = el('table', 'ledger' + (opts.compact ? ' compact' : ''));
    table.innerHTML = `<thead><tr><th class="l-no">No.</th>${tb.head.map((h) => `<th>${h}</th>`).join('')}${opts.chip ? '<th class="l-st">状态</th>' : ''}</tr></thead>
      <tbody>${tb.rows.map((r, i) => `<tr><td class="l-no">${pad(i + 1)}</td>${r.map((c, j) => `<td class="${j ? '' : 'l-key'}">${cell(j, c, r)}</td>`).join('')}${opts.chip ? `<td class="l-st">${opts.chip(r, i)}</td>` : ''}</tr>`).join('')}</tbody>`;
    const trs = $$('tbody tr', table);
    trs.forEach((tr, i) => tr.addEventListener('click', () => goStep(sec, i)));
    wrap.append(table);
    if (opts.note) wrap.append(el('p', 'ledger-note', opts.note));
    vis.append(wrap);
    return {
      steps: trs.length,
      set(s) {
        marker(trs, s);
        // a long ledger scrolls inside itself to keep the row in focus in view
        const W = wrap.getBoundingClientRect(), R = trs[s].getBoundingClientRect();
        const head = $('thead', table).getBoundingClientRect().height;
        if (R.bottom > W.bottom) wrap.scrollTop += R.bottom - W.bottom + 8;
        else if (R.top < W.top + head) wrap.scrollTop -= W.top + head - R.top + 8;
      }
    };
  }

  // ---------- P13: thirteen weeks, three phases, pins on the shows ----------
  function timeline(sec, tb) {
    const vis = $('.act-vis', sec);
    const phases = tb.rows.map((r) => {
      const [wk, dates] = r[0].split(/<br\s*\/?>/i).map(text);
      const m = /(\d+)\D+(\d+)/.exec(wk);
      return { wk, dates: dates || '', a: Number(m[1]), b: Number(m[2]), r };
    });
    const n = Math.max(...phases.map((x) => x.b));
    const shows = [];
    tb.rows.forEach((r) => { const m = /第([\d/]+)周[:：]/.exec(text(r[1])); if (m) m[1].split('/').forEach((w) => shows.push(Number(w))); });
    const track = popIn(el('div', 'track'), 260);
    const weeks = el('div', 'weeks');
    weeks.style.setProperty('--n', n);
    for (let w = 1; w <= n; w++) {
      const c = el('div', 'week', `<span>W${pad(w)}</span>`);
      if (shows.includes(w)) c.append(el('span', 'pin', `<i></i>试演 ${shows.indexOf(w) + 1}`));
      if (w === n) c.append(el('span', 'pin end', '<i></i>验收'));
      weeks.append(c);
    }
    const row = el('div', 'phases');
    row.style.setProperty('--cols', phases.map((x) => x.b - x.a + 1 + 'fr').join(' '));
    const btns = phases.map((x, i) => {
      const b = button('phase', `<b>${x.wk}</b><span>${x.dates}</span>`, () => goStep(sec, i));
      row.append(b);
      return b;
    });
    const detail = el('div', 'phase-detail');
    track.append(weeks, row, detail);
    vis.append(track);
    const cells = [...weeks.children];
    return {
      steps: phases.length,
      set(s) {
        const x = phases[s];
        marker(btns, s);
        cells.forEach((c, i) => c.classList.toggle('in', i + 1 >= x.a && i + 1 <= x.b));
        detail.classList.remove('is-on');
        detail.innerHTML = `<div><h3>${tb.head[1]}</h3><p>${x.r[1]}</p></div><div><h3>${tb.head[2]}</h3><p>${x.r[2]}</p></div>`;
        requestAnimationFrame(() => requestAnimationFrame(() => detail.classList.add('is-on')));
      }
    };
  }

  // ---------- P10: the two prints and the event's spec sheet ----------
  function poster(sec, p) {
    const d = el('div', '', p.body);
    const sum = $('.event-art-summary', d);
    const side = $('.act-side', sec), vis = $('.act-vis', sec);
    const spec = popIn(el('div', 'spec'), 320);
    spec.innerHTML = `<div class="spec-top"><span>EVENT · 首场</span>${chip('拟定', 'plan')}</div>` + [...sum.children].map((n) => (n.matches('h3')
      ? `<h3>${n.innerHTML}</h3>`
      : `<p class="${n.classList.contains('event-pending') ? 'todo' : ''}">${n.classList.contains('event-pending') ? chip('待确认', 'check') : ''}<span>${n.innerHTML}</span></p>`)).join('');
    side.append(spec);
    const wall = el('div', 'wall');
    SITE.event.images.forEach((im, i) => {
      const f = popIn(el('figure', 'print', `<img src="${im.src}" alt=""><figcaption><b>${pad(i + 1)}</b>${im.label} · 点开放大</figcaption>`), 200 + i * 170);
      f.querySelector('img').alt = im.alt;
      f.tabIndex = 0;
      f.setAttribute('role', 'button');
      f.addEventListener('click', () => lightbox(im.src, im.alt));
      f.addEventListener('keydown', (e) => { if (e.key === 'Enter') lightbox(im.src, im.alt); });
      wall.append(f);
    });
    vis.append(wall);
    return {};
  }

  // ---------- P12 side: what the house already has, against what is new ----------
  function reuse(sec, tb) {
    const [old, ...fresh] = tb.rows;
    const items = text(old[1]).split(/[、，]/).map((s) => s.trim()).filter(Boolean);
    const box = popIn(el('div', 'reuse'), 260);
    box.innerHTML = `<div class="reuse-col old"><p class="reuse-cap"><b>已有</b><span>复用 · ${text(old[0])}</span></p><div class="reuse-tags">${items.map((s) => `<span>${s}</span>`).join('')}</div></div>
      <div class="reuse-col new"><p class="reuse-cap"><b>新增</b><span>分开记 · 另算</span></p>${fresh.map((r) => `<p class="reuse-row"><em>${text(r[0])}</em><span>${text(r[1])}</span></p>`).join('')}</div>`;
    $('.act-side', sec).append(box);
  }

  // ---------- P15: from the review point to each problem, then its fix ----------
  function tree(sec, tb, rootText) {
    const vis = $('.act-vis', sec);
    const n = tb.rows.length;
    const box = popIn(el('div', 'tree'), 240);
    box.style.setProperty('--n', n);
    const paths = tb.rows.map((r, i) => { const y = (((i + 0.5) / n) * 100).toFixed(2); return `<path pathLength="1" d="M0 50 C 60 50, 40 ${y}, 100 ${y}"/>`; }).join('');
    box.innerHTML = `<span class="tree-h h1">复盘节点</span><span class="tree-h h3">${tb.head[0]}</span><span class="tree-h h5">${tb.head[1]}</span>
      <div class="tree-root"><i></i><b>${rootText}</b></div>
      <svg class="tree-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${paths}</svg>`;
    const qs = [], as = [];
    tb.rows.forEach((r, i) => {
      const q = button('tree-q', `<b>${pad(i + 1)}</b><span>${r[0]}</span>`, () => goStep(sec, i));
      q.style.gridRow = i + 2;
      const arrow = el('i', 'tree-arrow');
      arrow.style.gridRow = i + 2;
      const a = el('div', 'tree-a', r[1]);
      a.style.gridRow = i + 2;
      box.append(q, arrow, a);
      qs.push(q);
      as.push([arrow, a]);
    });
    vis.append(box);
    const lines = $$('path', box);
    return {
      steps: n,
      set(s) {
        marker(qs, s);
        as.forEach((pair, i) => pair.forEach((x) => x.classList.toggle('on', i === s)));
        lines.forEach((l, i) => l.classList.toggle('on', i === s));
      }
    };
  }

  // ---------- P17: three steps as stairs ----------
  function stairs(sec, items) {
    const vis = $('.act-vis', sec);
    const box = popIn(el('div', 'stairs'), 240);
    const nodes = items.map((it, i) => {
      const st = button('stair', `<span class="stair-top"><b>STEP ${pad(i + 1)}</b><span>${it.title}</span></span>
        <span class="stair-block"><em>${it.label}</em><span>${it.body}</span></span>`, () => goStep(sec, i));
      st.style.setProperty('--h', (0.42 + (0.58 * (i + 1)) / items.length).toFixed(3));
      box.append(st);
      return st;
    });
    box.append(el('p', 'stairs-chip', chip('待试用', 'plan') + '<span>换人试用的结果回传后才能确认</span>'));
    vis.append(box);
    return { steps: items.length, set(s) { marker(nodes, s); } };
  }

  // ---------- B3: each calculation as a formula tile ----------
  function formulas(sec, tb) {
    const vis = $('.act-vis', sec);
    const box = popIn(el('div', 'formulas'), 240);
    const op = (s) => s.replace(/([×−＋+÷＝=])/g, '<i class="op">$1</i>');
    const nodes = tb.rows.map((r, i) => {
      const f = button('formula', `<span class="f-no">${pad(i + 1)}</span><span class="f-name">${text(r[0])}</span>
        <span class="f-eq">${op(text(r[1]))}</span><span class="f-in"><em>${tb.head[2]}</em>${r[2]}</span>${chip('待核', 'check')}`, () => goStep(sec, i));
      box.append(f);
      return f;
    });
    vis.append(box);
    return { steps: nodes.length, set(s) { marker(nodes, s); } };
  }

  // ---------- B2: the pass lines as a meter board; results not in yet ----------
  function meters(plain) {
    const found = [];
    const re = /([一-龥]+?)(?:各)?([一-龥]*)≥(\d+)(%|条)?/g;
    let m;
    while ((m = re.exec(plain))) {
      const what = (m[1] + m[2]).replace(/^(最近两场|第\d+—\d+周)/, '') || m[1];
      const v = Number(m[3]), unit = m[4] || '';
      found.push({ what, v, unit, max: unit === '%' ? 100 : Math.max(4, Math.ceil(v * 1.5)) });
    }
    if (!found.length) return '<div class="meters none"><span>以书面记录与当事人确认判断，不设数值</span></div>';
    return '<div class="meters">' + found.map((f) => `<div class="meter"><span class="meter-what">${f.what}</span>
        <span class="meter-track"><i class="meter-line" style="--x:${(f.v / f.max).toFixed(3)}"><b>≥${f.v}${f.unit}</b></i></span></div>`).join('') + '</div>';
  }
  function board(sec, tb) {
    const vis = $('.act-vis', sec);
    const box = popIn(el('div', 'board'), 240);
    box.innerHTML = `<div class="b-head"><span>No.</span><span>${tb.head[0]}</span><span>${tb.head[1]}</span><span>通过线</span><span>${tb.head[2]}</span><span>实绩</span></div>`;
    const rows = tb.rows.map((r, i) => {
      const row = el('div', 'b-row', `<span class="b-no">${pad(i + 1)}</span><span class="b-name">${r[0]}</span><span class="b-std">${r[1]}</span>${meters(text(r[1]))}<span class="b-own">${r[2]}</span>${chip('尚无实绩', 'none')}`);
      row.addEventListener('click', () => goStep(sec, i));
      box.append(row);
      return row;
    });
    vis.append(box);
    return { steps: rows.length, set(s) { marker(rows, s); } };
  }

  // ---------- B5: the evidence as tiles to tick off ----------
  function tiles(sec, tb) {
    const vis = $('.act-vis', sec);
    const box = popIn(el('div', 'tiles'), 240);
    const nodes = tb.rows.map((r, i) => {
      const got = /已收/.test(text(r[0]));
      const tile = button('tile' + (got ? ' got' : ''), `<span class="tile-top"><span class="tile-box">${got ? '✓' : ''}</span><span class="tile-no">${pad(i + 1)}</span></span>
        <b>${r[0]}</b><span class="tile-text">${r[1]}</span>${got ? chip('已收，运行另核', 'ok') : chip('待补')}`, () => goStep(sec, i));
      box.append(tile);
      return tile;
    });
    vis.append(box);
    return { steps: nodes.length, set(s) { marker(nodes, s); } };
  }

  // ---------- B6: questions on the left, the answer card on the right ----------
  function qa(sec, tb) {
    const side = $('.act-side', sec), vis = $('.act-vis', sec);
    const ol = el('ol', 'qlist');
    const btns = tb.rows.map((r, i) => {
      const li = popIn(el('li'), 240 + i * 55);
      const b = button('', `<b>Q${i + 1}</b><span>${text(r[0])}</span>`, () => goStep(sec, i));
      li.append(b);
      ol.append(li);
      return b;
    });
    side.append(ol);
    const card = popIn(el('div', 'qa-card'), 300);
    vis.append(card);
    return {
      steps: btns.length,
      set(s) {
        marker(btns, s);
        const r = tb.rows[s];
        card.classList.remove('is-on');
        card.innerHTML = `<span class="qa-big" aria-hidden="true">Q${s + 1}</span><p class="qa-q">${r[0]}</p><p class="qa-label">${tb.head[1]}</p><p class="qa-a">${r[1]}</p><p class="qa-count">${pad(s + 1)} / ${pad(tb.rows.length)}</p>`;
        requestAnimationFrame(() => requestAnimationFrame(() => card.classList.add('is-on')));
      }
    };
  }

  // ---------- B4: the four directions and the Miao lines, written out ----------
  function miao(sec, p) {
    const d = el('div', '', p.body);
    const side = $('.act-side', sec), vis = $('.act-vis', sec);
    const ul = el('ul', 'panel-list');
    $$('.panels > div', d).forEach((pd, i) => ul.append(popIn(el('li', '', `<b>${pad(i + 1)}　${$('.panel-heading', pd).innerHTML}</b><span>${$('.panel-body', pd).innerHTML}</span>`), 240 + i * 80)));
    side.append(ul);
    const card = $('.language-card', d);
    const m = popIn(el('div', 'miao', `<h3>${$('.panel-heading', card).innerHTML}</h3>`), 300);
    const sounds = $$('.miao-compact-pair', card).map((pr) => {
      const row = el('div', 'miao-pair');
      const s = el('span', 'hand');
      row.append(s, el('span', '', $('.miao-meaning', pr).innerHTML));
      m.append(row);
      return [s, text($('.miao-sound', pr).innerHTML)];
    });
    vis.append(m);
    return {
      enter() {
        let delay = 700;
        sounds.forEach(([s, tx]) => { UI.write(s, tx, { cps: 9 }); setTimeout(() => UI.start(s), reduced ? 0 : delay); delay += 800; });
      }
    };
  }

  // ---------- the live module's own pages: the space, the figure, what people take home ----------
  // Their pictures are design renderings the team supplied; they live in
  // assets/media/design/. A picture not yet in place shows as a labelled slot.
  const DESIGN = 'assets/media/design/';
  const pic = (file, label, cls = '') => `<figure class="pic ${cls}"><img src="${DESIGN + file}" alt="${label}" loading="lazy"><span class="pic-miss">${ICON.image}${chip('待放图')}<span>${label}</span></span></figure>`;
  const watchPics = (root) => $$('.pic img', root).forEach((img) => {
    const miss = () => img.closest('.pic').classList.add('missing');
    img.addEventListener('error', miss);
    if (img.complete && !img.naturalWidth) miss();
  });
  // the space, as a walk from the street to the stage
  function space(sec) {
    const STOPS = [
      { k: '街边', h: '门头与围挡布幅', b: '蓝染布幅“以故事成歌”挂在外摆围栏上，路过就知道今晚唱什么', f: 'space-front.jpg' },
      { k: '进门', h: '舞台背景墙', b: '湘西山水壁画、书架与小屋标识，台前立“以故事成歌”小牌', f: 'space-stage.jpg' },
      { k: '落座', h: '吧台杯垫与特调', b: '山水杯垫随酒水送到桌上，拍照时自然入镜', f: 'space-bar.jpg' },
      { k: '开场', h: '演出服', b: '黑色立领上衣、银饰与红边斜挎带，正侧背三视图定版', f: 'costume.jpg' },
      { k: '全景', h: '三处一套视觉', b: '门头、舞台、吧台用同一套蓝染与山水，拍到哪里都认得出', f: 'space-trio.jpg' }
    ];
    const vis = $('.act-vis', sec);
    const box = el('div', 'walk');
    box.innerHTML = `<div class="walk-stage pop" style="--d:220ms">${STOPS.map((s, i) => pic(s.f, `${s.k} · ${s.h}`, 'walk-pic' + (i ? '' : ' on'))).join('')}<span class="walk-tag">设计效果图</span></div>
      <ol class="walk-route">${STOPS.map((s, i) => `<li class="pop" style="--d:${320 + i * 90}ms"><button type="button"><span class="wr-dot"><i></i></span><em>${pad(i + 1)} · ${s.k}</em><b>${s.h}</b><span>${s.b}</span></button></li>`).join('')}</ol>`;
    vis.append(box);
    watchPics(box);
    const pics = $$('.walk-pic', box), stops = $$('.walk-route li', box);
    stops.forEach((li, i) => li.querySelector('button').addEventListener('click', () => goStep(sec, i)));
    return { steps: STOPS.length, set(s) { marker(stops, s); marker(pics, s); box.style.setProperty('--at', s); } };
  }

  // the merchandise on a turntable
  function merch(sec) {
    const ITEMS = [
      { h: '“10”串珠挂件', b: '红色串珠配透明蓝“10”，挂手机、背包或钥匙', f: 'merch-beads.jpg', v: 'merch-beads-3v.jpg', s: 'merch-strap.jpg', sl: '挂在手机上' },
      { h: '湘西山水摆件', b: '山水与小红船封在透明亚克力里，角上一个“10”', f: 'merch-landscape.jpg', v: 'merch-landscape-3v.jpg' },
      { h: '《10块钱》格纹帆布袋', b: '蓝红格纹，“湘西故事”布标，挂一枚“村口戏台”吊牌', f: 'merch-tote.jpg' },
      { h: '“10”鞋扣', b: '蓝色珐琅“10”，穿进鞋带就能戴', f: 'merch-shoe.jpg', s: 'merch-trio.jpg', sl: '和挂件、零钱包一起' },
      { h: '“10块钱”零钱包', b: '银色网格面料、橙色拉绳，零钱包里放“10块钱”', f: 'merch-pouch.jpg', v: 'merch-pouch-3v.jpg' },
      { h: 'Q 版形象组合', b: '苗族服饰的 Q 版杨佳滨：公仔、帆布袋、亚克力立牌、苗银钥匙扣', f: 'merch-set.jpg' }
    ];
    const n = ITEMS.length;
    const vis = $('.act-vis', sec);
    const box = el('div', 'merch');
    box.innerHTML = `<div class="tt pop" style="--d:220ms"><div class="tt-ring" style="--n:${n}">${ITEMS.map((it, i) => `<button type="button" class="tt-card" style="--i:${i}">${pic(it.f, it.h)}<span class="tt-name">${it.h}</span></button>`).join('')}</div><i class="tt-base"></i></div>
      <div class="mx pop" style="--d:360ms"></div>`;
    vis.append(box);
    watchPics(box);
    const ring = $('.tt-ring', box), cards = $$('.tt-card', box), card = $('.mx', box);
    cards.forEach((c, i) => c.addEventListener('click', () => goStep(sec, i)));
    return {
      steps: n,
      set(s) {
        marker(cards, s);
        ring.style.setProperty('--turn', (-s * 360 / n).toFixed(2) + 'deg');
        const it = ITEMS[s];
        card.classList.remove('is-on', 'views');
        card.dataset.view = '';
        card.innerHTML = `<p class="mx-top"><span>${pad(s + 1)} / ${pad(n)}</span>${chip('设计稿 · 未打样', 'check')}</p><h3>${it.h}</h3><p class="mx-b">${it.b}</p>
          ${it.v || it.s ? `<p class="mx-btns">${it.v ? '<button type="button" class="cv-btn ghost mx-3v" data-k="v">看三视图</button>' : ''}${it.s ? `<button type="button" class="cv-btn ghost mx-3v" data-k="s">${it.sl}</button>` : ''}</p><div class="mx-views">${it.v ? pic(it.v, it.h + ' · 三视图', 'mx-v') : ''}${it.s ? pic(it.s, it.h + ' · ' + it.sl, 'mx-s') : ''}</div>` : ''}
          <p class="mx-use">用途建议：线下活动与直播间；价格、起订量待核</p>`;
        watchPics(card);
        $$('.mx-3v', card).forEach((b) => b.addEventListener('click', () => {
          const k = card.dataset.view === b.dataset.k ? '' : b.dataset.k;
          card.dataset.view = k;
          card.classList.toggle('views', !!k);
          $$('.mx-3v', card).forEach((x) => x.classList.toggle('on', x.dataset.k === k));
        }));
        requestAnimationFrame(() => requestAnimationFrame(() => card.classList.add('is-on')));
      },
      form: () => { const c = centre($('.tt', box), sec); return ['record', { x: c.x, y: c.y + c.h * 0.32, s: c.w * 0.55, tilt: 1.36 }]; }
    };
  }

  // ---------- a simple flowchart: what happens, in order, and who or what does it ----------
  // Used wherever AI or the team's tools are part of the making: each box says
  // whether a person, a tool or AI does that step.
  const WHO = { ai: 'AI', tool: '工具', me: '人工', live: '真人' };
  function flowchart(nodes, opts = {}) {
    const f = el('div', 'fc' + (opts.v ? ' v' : '') + (opts.cls ? ' ' + opts.cls : ''));
    f.setAttribute('role', 'list');
    f.innerHTML = nodes.map((n, i) => `${i ? `<i class="fc-a" style="--i:${i}" aria-hidden="true"></i>` : ''}<div class="fc-n ${n.who || ''}" role="listitem" tabindex="${opts.click ? 0 : -1}" style="--i:${i}"><span class="fc-who">${n.tag || WHO[n.who] || ''}</span><b>${n.h}</b>${n.b ? `<span class="fc-b">${n.b}</span>` : ''}</div>`).join('')
      + (opts.loop ? `<p class="fc-loop" style="--i:${nodes.length}"><i aria-hidden="true">↺</i><span>${opts.loop}</span></p>` : '');
    return f;
  }
  const fcNodes = (f) => $$('.fc-n', f);
  // a video that plays muted, with a sound switch and a thin progress line
  function soundSwitch(video, btn, prog) {
    btn.addEventListener('click', () => {
      video.muted = !video.muted;
      btn.textContent = video.muted ? '开声音' : '静音';
      if (!video.muted) { UI.audio().pause(); video.play().catch(() => {}); }
    });
    video.addEventListener('timeupdate', () => prog.style.setProperty('--p', video.duration ? (video.currentTime / video.duration).toFixed(4) : 0));
  }

  // ---------- MV: the song's video, and where each cut of it goes ----------
  // The MV is not in the folder yet; the page shows where it goes until
  // assets/media/mv.mp4 is there.
  const MV_SRC = 'assets/media/mv.mp4';
  function mv(sec) {
    const vis = $('.act-vis', sec);
    const USES = [
      { k: '完整版', h: 'B 站、视频号；QQ 音乐、网易云的 MV 位', b: '歌曲页挂上 MV，听歌的人顺手就能看' },
      { k: '15 秒高光', h: '抖音、小红书竖屏切条', b: '只切副歌和最有画面的一段，结尾引到完整版' },
      { k: '直播间', h: '连麦直播开播前暖场', b: '开播前循环放，先让进来的人听到这首歌' },
      { k: '线下', h: '小屋开场前在屏幕上放', b: '“以故事成歌”开场前放一遍，现场再唱' }
    ];
    const box = el('div', 'mv');
    box.innerHTML = `
      <figure class="mv-screen pop" style="--d:160ms">
        <video src="${MV_SRC}" muted loop playsinline preload="metadata"></video>
        <div class="mv-miss">${ICON.video}${chip('成片待放入')}<b>${SITE.project.song} MV</b><span>内容组＋运营组出片 · 收到后在这里播放</span></div>
        <span class="mj-badge mv-badge"><i></i>MV · ${SITE.project.song}</span>
        <button type="button" class="mj-sound">开声音</button><i class="mj-prog"></i>
      </figure>
      <ol class="mv-uses">${USES.map((u, i) => `<li class="pop" style="--d:${320 + i * 90}ms"><span class="mv-no">${pad(i + 1)}</span><em>${u.k}</em><b>${u.h}</b><span>${u.b}</span></li>`).join('')}</ol>`;
    vis.append(box);
    const video = $('video', box);
    video.addEventListener('error', () => box.classList.add('missing'));
    video.addEventListener('loadeddata', () => box.classList.add('has'));
    soundSwitch(video, $('.mj-sound', box), $('.mj-prog', box));
    const items = $$('.mv-uses li', box);
    items.forEach((li, i) => li.addEventListener('click', () => goStep(sec, i)));
    return {
      steps: items.length,
      set(s) { marker(items, s); },
      enter() { if (!reduced && !box.classList.contains('missing')) video.play().catch(() => {}); },
      leave() { video.pause(); }
    };
  }

  // ---------- LN: every program on the week, when each starts, and how it is made ----------
  // The times are a suggestion for the team to settle against the singer's
  // shows. A sample dropped in assets/media/columns/ under the name given here
  // takes the place of the stand-in picture.
  const DAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日', '随演出', '每月'];
  const BACKSTAGE = ['选题', '录唱', '录唱', '', '', '', '复盘'];
  const COLS = [
    { k: '一首歌，一件真事', tag: '固定栏目', c: '#b4282e', day: 3, when: '每周四', fmt: '竖屏 30 秒左右：故事开头＋连续唱段', where: '抖音为主，视频号同步', job: '把刷到的人留下来', ten: '讲一件“十块钱”办成的事', run: ['首轮 2 条', '每周 1 条', '每周 1 条'], clip: 'story.mp4',
      flow: [['选一件真事', 'me'], ['录一段连续演唱', 'live'], ['字幕核对', 'me'], ['发布，48 小时复盘', 'me']] },
    { k: '今晚小屋这一段', tag: '固定栏目', c: '#b0612a', day: 7, when: '演出第二天', fmt: '现场切片：苗语副歌配中文释义', where: '抖音、小红书', job: '让人想来现场', ten: '现场发梦想票，唱完念几张', run: ['首场后', '每场之后', '每场之后'], clip: 'xiaowu.mp4', img: 'design/space-stage.jpg', imgTag: '现场效果图',
      flow: [['现场录', 'live'], ['二创切片工具选段', 'tool'], ['配释义字幕', 'me'], ['第二天发', 'me']] },
    { k: '你点的故事，我唱', tag: '固定栏目', c: '#2b3a8c', day: 4, when: '隔周周五', fmt: '评论区征集，下一期唱出来；当晚连麦接着点', where: '抖音评论区、直播间', job: '让听众参与，攒下漫剧的故事', ten: '征集“你的十块钱故事”', run: ['首轮 2 条', '隔周 1 条', '隔周 1 条'], clip: 'diange.mp4',
      flow: [['评论区征集', 'me'], ['选一个，征得同意', 'me'], ['唱出来', 'live'], ['回复投稿人', 'me']] },
    { k: '边走边唱', tag: '新增 · 自媒体', c: '#2d6a5a', day: 5, when: '每周六', fmt: '一镜到底，走在路上唱，1 分钟内', where: '抖音、小红书、视频号', job: '换个地方唱同一首歌，带出湘西的路和人', ten: '揣着十块钱出门，走到哪唱到哪', run: ['', '开栏 · 每周 1 条', '每周 1 条'], clip: 'walk.mp4',
      flow: [['选一条路线', 'me'], ['稳定器一镜到底', 'live'], ['剪辑字幕', 'me'], ['带定位发布', 'me']] },
    { k: '连麦直播', tag: '固定时间', c: '#c2362b', day: 4, when: '每周五晚', fmt: '真人直播：唱歌、连麦听众点歌、和其他歌手合唱', where: '抖音直播间', job: '把刷到的人变成每周会来的人', ten: '弹幕刷“10”，连麦聊十块钱的梦想', run: ['先不开播', '试开', '固定时间'], clip: 'lianmai.mp4', video: 'live.mp4', imgTag: '直播录屏',
      flow: [['提前三天预告', 'me'], ['开播唱歌', 'live'], ['连麦听众、歌手', 'live'], ['切高光回流短视频', 'tool']] },
    { k: '漫剧《10块钱》', tag: '系列', c: '#5a3d7a', day: 8, when: '每月 1 集', fmt: '横屏 1—2 分钟，竖屏切条', where: 'B 站、视频号；抖音切条', job: '把歌里的故事讲完整，引到完整版', ten: '每一集都从一张十块钱讲起', run: ['样片已有', '第 1 集上线', '每月 1 集'], video: 'manju.mp4', imgTag: '样片',
      flow: [['选故事', 'me'], ['AI 出画面', 'ai'], ['配歌、剪辑', 'me'], ['横竖两版发布', 'me']] },
    { k: '数字人口播', tag: '待验证', c: '#3a393f', day: 1, when: '每周二', fmt: '数字人出镜：讲歌背后的事、预告活动', where: '抖音、视频号', job: '不占歌手时间也能更新：预告、答疑、讲故事', ten: '每期念一个听众的十块钱梦想', run: ['', '内部验证', '核过平台规则后试播'], clip: 'koubo.mp4',
      flow: [['写稿', 'me'], ['数字人生成口播', 'ai'], ['人工审稿，标注 AI', 'me'], ['发布', 'me']] }
  ];
  const MEDIA = 'assets/media/';
  function lineup(sec) {
    const vis = $('.act-vis', sec);
    const box = el('div', 'ln');
    box.innerHTML = `
      <div class="ln-week pop" style="--d:200ms">
        ${DAYS.map((d, i) => `<span class="ln-day${i > 6 ? ' x' : ''}" style="grid-column:${i + 1}">${d}</span>`).join('')}
        ${COLS.map((x, i) => `<button type="button" class="ln-chip" style="--c:${x.c};grid-column:${x.day + 1};--k:${i}"><b>${x.k}</b><small>${x.when}</small></button>`).join('')}
        ${BACKSTAGE.map((b, i) => (b ? `<span class="ln-back" style="grid-column:${i + 1}">幕后 · ${b}</span>` : '')).join('')}
      </div>
      <div class="ln-detail pop" style="--d:340ms"></div>`;
    vis.append(box);
    const chips = $$('.ln-chip', box), detail = $('.ln-detail', box);
    chips.forEach((b, i) => b.addEventListener('click', () => goStep(sec, i)));
    // a sample in assets/media/columns/ wins over the stand-in
    COLS.forEach((x) => { if (x.clip) fetch(MEDIA + 'columns/' + x.clip, { method: 'HEAD' }).then((r) => { x.has = r.ok; }).catch(() => {}); });
    const media = (x) => {
      const v = x.has ? MEDIA + 'columns/' + x.clip : x.video ? MEDIA + x.video : '';
      if (v) return `<video src="${v}" muted loop playsinline autoplay preload="metadata"></video>${x.has ? '' : `<span class="ln-mtag">${x.imgTag}</span>`}`;
      if (x.img) return `<img src="${MEDIA + x.img}" alt=""><span class="ln-mtag">${x.imgTag}</span><span class="ln-mwait">${chip('样片待拍')}</span>`;
      return `<span class="ln-mwait big">${ICON.video}${chip(x.tag === '待验证' ? '样片待收到' : '样片待拍')}<b>${x.k}</b></span>`;
    };
    return {
      steps: COLS.length,
      set(s) {
        const x = COLS[s];
        marker(chips, s);
        box.style.setProperty('--c', x.c);
        detail.classList.remove('is-on');
        detail.innerHTML = `<figure class="ln-media">${media(x)}</figure>
          <div class="ln-info">
            <p class="ln-top"><span>${pad(s + 1)} / ${pad(COLS.length)}</span><em>${x.tag}</em></p>
            ${x.ten ? `<p class="ln-ten"><b>10</b><span>${x.ten}</span></p>` : ''}
            <h3>${x.k}<small>${x.when} · 建议</small></h3>
            <dl><div><dt>形式</dt><dd>${x.fmt}</dd></div><div><dt>发在哪</dt><dd>${x.where}</dd></div><div><dt>给流量的作用</dt><dd>${x.job}</dd></div></dl>
            <div class="ln-run">${['起号 12/14—', '放大 1/11—', '扩展 3/15—'].map((ph, i) => `<span class="${x.run[i] ? 'on' : ''}"><em>${ph}</em><b>${x.run[i] || '—'}</b></span>`).join('')}</div>
          </div>
          <div class="ln-how"><p>怎么做</p></div>`;
        $('.ln-how', detail).append(flowchart(x.flow.map(([h, who]) => ({ h, who })), { cls: 'mini' }));
        const v = $('video', detail);
        if (v) { v.muted = true; v.play().catch(() => {}); }
        requestAnimationFrame(() => requestAnimationFrame(() => detail.classList.add('is-on')));
      },
      leave() { $$('video', box).forEach((v) => v.pause()); }
    };
  }

  // ---------- MJ: the song's story as an animated short, and how one is made ----------
  const MANJU = { src: 'assets/media/manju.mp4', frames: [5.1, 15.2, 25.4, 35.5, 45.6, 55.8, 65.9, 76.1] };
  const clock = (s) => `${Math.floor(s / 60)}:${pad(Math.floor(s % 60))}`;
  function manju(sec) {
    const vis = $('.act-vis', sec);
    const STEPS = [
      { h: '选一个故事', b: '从歌里或听众投稿里选', who: 'me' },
      { h: '拆成分镜', b: '人物、地点、物件，一句一两个镜头', who: 'me' },
      { h: 'AI 出画面', b: '先定人物和画风，再逐镜生成', who: 'ai' },
      { h: 'AI 让画面动起来', b: '图生视频，挑能用的镜头', who: 'ai' },
      { h: '配歌、剪辑、字幕', b: '画面跟着歌的段落走', who: 'me' },
      { h: '横竖两版发布', b: '标注 AI 生成；结尾回到这首歌', who: 'me' }
    ];
    const box = el('div', 'mj');
    box.innerHTML = `
      <div class="mj-main">
        <figure class="mj-screen pop" style="--d:180ms"><video src="${MANJU.src}" poster="assets/media/manju/f3.jpg" muted loop playsinline preload="metadata"></video>
          <span class="mj-badge"><i></i>漫剧样片 · 团队制作</span><button type="button" class="mj-sound">开声音</button><i class="mj-prog"></i></figure>
        <div class="mj-strip">${MANJU.frames.map((t, i) => `<button type="button" class="mj-frame pop" style="--d:${320 + i * 60}ms" data-t="${t}"><img src="assets/media/manju/f${i}.jpg" alt="" loading="lazy"><span>${clock(t)}</span></button>`).join('')}</div>
      </div>
      <div class="mj-side">
        <p class="mj-cap pop" style="--d:260ms"><b>一集怎么做</b><span>流程图 · AI 只做画面</span></p>
        <div class="mj-fc pop" style="--d:340ms"></div>
        <div class="mj-series pop" style="--d:760ms"><span class="mj-ep on">第 1 集<b>《10块钱》</b></span><i></i><span class="mj-ep">之后<b>听众的故事</b></span><em>从“你点的故事，我唱”里选，征得投稿人同意</em></div>
      </div>`;
    const fc = flowchart(STEPS, { v: true, click: true });
    $('.mj-fc', box).append(fc);
    vis.append(box);
    const video = $('video', box);
    soundSwitch(video, $('.mj-sound', box), $('.mj-prog', box));
    const frames = $$('.mj-frame', box);
    frames.forEach((f) => f.addEventListener('click', () => { video.currentTime = Number(f.dataset.t); video.play().catch(() => {}); }));
    video.addEventListener('timeupdate', () => {
      const t = video.currentTime;
      let k = 0;
      MANJU.frames.forEach((ft, i) => { if (t >= ft - 5) k = i; });
      frames.forEach((f, i) => f.classList.toggle('on', i === k));
    });
    const items = fcNodes(fc);
    items.forEach((n, i) => n.addEventListener('click', () => goStep(sec, i)));
    return {
      steps: items.length,
      set(s) { marker(items, s); fc.style.setProperty('--at', s); },
      enter() { if (!reduced) video.play().catch(() => {}); },
      leave() { video.pause(); }
    };
  }

  // ---------- PF: each platform's own way in for a new singer, as screenshots ----------
  // Screenshots of the platforms' public pages; what the card says is what the
  // page says, shortened. Rules change: check before applying.
  const PLAT = window.PLATFORMS || [];
  function platforms(sec) {
    const vis = $('.act-vis', sec);
    const box = el('div', 'pf');
    box.innerHTML = `
      <div class="pf-tabs pop" style="--d:200ms">${PLAT.map((x) => `<button type="button" class="pf-tab" style="--c:${x.color}">${x.name}</button>`).join('')}</div>
      <div class="pf-stage pop" style="--d:260ms">
        <span class="pf-ghost" aria-hidden="true"></span>
        ${PLAT.map((x) => `<figure class="pf-shot" style="--c:${x.color}"><div class="pf-chrome"><i></i><i></i><i></i><span>${x.host}</span></div><div class="pf-img"><img src="${x.shot}" alt="${x.name} · ${x.entry} 页面截图" loading="lazy"></div></figure>`).join('')}
      </div>
      <div class="pf-card pop" style="--d:340ms"></div>`;
    vis.append(box);
    const tabs = $$('.pf-tab', box), shots = $$('.pf-shot', box), card = $('.pf-card', box), ghost = $('.pf-ghost', box);
    tabs.forEach((b, i) => b.addEventListener('click', () => goStep(sec, i)));
    shots.forEach((f, i) => f.addEventListener('click', () => lightbox(PLAT[i].shot, `${PLAT[i].name} · ${PLAT[i].entry}`)));
    return {
      steps: Math.max(1, PLAT.length),
      set(s) {
        const x = PLAT[s];
        if (!x) return;
        marker(tabs, s);
        shots.forEach((f, i) => { f.classList.toggle('on', i === s); f.classList.toggle('past', i < s); });
        ghost.textContent = x.name;
        box.style.setProperty('--c', x.color);
        card.classList.remove('is-on');
        card.innerHTML = `<p class="pf-top"><span>${pad(s + 1)} / ${pad(PLAT.length)}</span><a href="${x.url}" target="_blank" rel="noopener noreferrer">官方页面 ↗</a></p>
          <h3>${x.name}<small>${x.entry}</small></h3>
          <dl><div><dt>页面上写的</dt><dd>${x.says}</dd></div><div><dt>我们怎么接</dt><dd>${x.use}</dd></div></dl>
          <p class="pf-src">截于 ${x.date || '2026-12-07'} · 规则以平台当期页面为准</p>`;
        requestAnimationFrame(() => requestAnimationFrame(() => card.classList.add('is-on')));
      }
    };
  }

  // ---------- EV: one song into four kinds of activity, from one kit made once ----------
  // What the proposal amplifies is the work itself. The kit is made once and
  // each kind of activity takes a few things from it. "换一首歌" swaps the song
  // and the singer for blanks: nothing in the structure is tied to them, so the
  // same steps can be copied song after song. Names and dates of outside
  // activities are to be checked against each organiser's current notice.
  function events(sec) {
    const vis = $('.act-vis', sec);
    const KIT = [
      { id: 'audio', k: '原声与伴奏' },
      { id: 'mv', k: 'MV 完整版' },
      { id: 'hi', k: '15 秒高光' },
      { id: 'manju', k: '漫剧一集' },
      { id: 'live', k: '现场切片' },
      { id: 'ticket', k: '梦想票' },
      { id: 'ip', k: 'Q 版形象' }
    ];
    const LANES = [
      { k: '平台音乐人活动', c: '#2f3fd8', st: ['入口已截图', 'ok'], use: ['audio', 'mv', 'hi'],
        where: () => ['汽水音乐合作平台（抖音）', '腾讯音乐人：QQ 音乐、酷狗、酷我', 'B 站创作激励', '网易音乐人（要登录，待核）'],
        todo: (c) => `认证音乐人，${c.song}进曲库；报当期的新歌推广和征集，按各家规则首发` },
      { k: 'AI 漫剧', c: '#4a3a8c', st: ['样片已有', 'plan'], use: ['manju', 'audio', 'ip'],
        where: () => ['自有账号：每月一集', '平台的 AI 创作、漫剧征集（当期规则待核）'],
        todo: (c) => `每集讲一位听众的故事，${c.song}做主题曲；横竖两版，发布时标注 AI`,
        flow: [['听众的故事', 'me'], ['AI 出分镜和画面', 'ai'], ['配歌、剪辑', 'me'], ['标注 AI 发布', 'me']] },
      { k: '线下音乐活动', c: '#b0612a', st: ['首场拟定', 'plan'], use: ['live', 'ticket', 'ip'],
        where: (c) => [c.first, 'Livehouse 拼盘、城市音乐节新人舞台（待核）', '校园、文旅活动（待核）'],
        todo: (c) => `现场唱${c.song}，发梦想票当应援物；当晚切片，第二天回到线上` },
      { k: '话题与共创', c: '#b4282e', st: ['待开', 'todo'], use: ['audio', 'hi', 'ticket'],
        where: (c) => [`抖音、小红书话题“${c.topic}”`, '全民 K 歌翻唱（伴奏上传后）', '连麦直播点歌'],
        todo: () => '听众讲故事、翻唱、点歌；挑出来，唱进下一期栏目' }
    ];
    const NOW = { song: SITE.project.song, singer: SITE.project.name, topic: '我的十块钱', first: '小屋“以故事成歌”首场，拟定 12/19' };
    const NEXT = { song: '《下一首》', singer: '下一位歌手', topic: '下一首歌的话题', first: '同一家小屋，下一场' };
    let swapped = false, at = 0;
    const cur = () => (swapped ? NEXT : NOW);
    const box = el('div', 'ev');
    box.innerHTML = `
      <div class="ev-kit pop" style="--d:200ms">
        <p class="ev-song"><em>作品</em><b></b><span></span></p>
        <div class="ev-pack"><p class="ev-cap"><b>素材包</b><span>做一次，四类活动都从这里取</span></p>
          <ul>${KIT.map((x, i) => `<li data-id="${x.id}" style="--k:${i}">${x.k}</li>`).join('')}</ul></div>
        <button type="button" class="ev-swap" aria-pressed="false">换一首歌试试</button>
      </div>
      <div class="ev-tabs pop" style="--d:260ms">${LANES.map((l, i) => `<button type="button" class="ev-tab" style="--c:${l.c}"><em>${pad(i + 1)}</em>${l.k}</button>`).join('')}</div>
      <div class="ev-card pop" style="--d:320ms"></div>
      <div class="ev-copy pop" style="--d:420ms"><p class="ev-cap"><b>怎么批量复制</b><span>结构不变，只换歌和人</span></p></div>`;
    $('.ev-copy', box).append(flowchart([
      { h: '一首歌', b: '换哪首都行', who: 'me' },
      { h: '做一套素材包', b: '七样，只做一次', who: 'me' },
      { h: '四类活动各报一个', b: '先跑通一个', who: 'me' },
      { h: '48 小时复盘', b: '看哪类带来听众', who: 'tool' },
      { h: '跑通的照着复制', b: '下一首、下一位歌手', who: 'me' }
    ], { cls: 'mini' }));
    vis.append(box);
    const tabs = $$('.ev-tab', box), card = $('.ev-card', box), items = $$('.ev-pack li', box), song = $('.ev-song', box), swap = $('.ev-swap', box);
    const showSong = () => {
      const c = cur();
      $('b', song).textContent = c.song;
      $('span', song).textContent = c.singer;
      song.classList.remove('flip');
      void song.offsetWidth;
      song.classList.add('flip');
    };
    const render = (s) => {
      const L = LANES[s], c = cur();
      box.style.setProperty('--c', L.c);
      items.forEach((li) => li.classList.toggle('use', L.use.includes(li.dataset.id)));
      card.classList.remove('is-on');
      card.innerHTML = `<div class="ev-head"><h3>${L.k}</h3>${chip(L.st[0], L.st[1])}</div>
        <div class="ev-cols">
          <div class="ev-where"><h4>去哪</h4><ul>${L.where(c).map((w) => `<li>${w}</li>`).join('')}</ul></div>
          <div><h4>做什么</h4><p>${L.todo(c)}</p><h4>从素材包里取</h4><p class="ev-uses">${L.use.map((id) => `<span>${KIT.find((x) => x.id === id).k}</span>`).join('')}</p></div>
        </div>`;
      if (L.flow) {
        const f = flowchart(L.flow.map(([h, who]) => ({ h, who })), { cls: 'mini' });
        f.classList.add('ev-flow');
        card.append(f);
      }
      requestAnimationFrame(() => requestAnimationFrame(() => card.classList.add('is-on')));
    };
    tabs.forEach((b, i) => b.addEventListener('click', () => goStep(sec, i)));
    swap.addEventListener('click', () => {
      swapped = !swapped;
      swap.setAttribute('aria-pressed', String(swapped));
      swap.textContent = swapped ? `换回${NOW.song}` : '换一首歌试试';
      showSong();
      render(at);
    });
    showSong();
    return { steps: LANES.length, set(s) { at = s; marker(tabs, s); render(s); } };
  }

  // ---------- RM: six months in three stretches, lane by lane, with the gates between ----------
  function roadmap(sec) {
    const vis = $('.act-vis', sec);
    const D0 = Date.UTC(2026, 11, 14), D1 = Date.UTC(2027, 5, 30), SPAN = 0.84, AFTER = 0.875;
    const x = (m, d) => (((Date.UTC(m >= 11 ? 2026 : 2027, m, d) - D0) / (D1 - D0)) * SPAN);
    const PH = [
      { n: '01', k: '起号', a: 0, b: x(0, 10), dates: '12/14—1/10 · 第 1—4 周', make: '三个栏目首轮 6 条；12/19 首场；认证音乐人、发歌', see: '哪个栏目、哪个入口反馈最好，就先押哪个', gate: '素材、账号、门店、预算齐；第 2 周定下验收线' },
      { n: '02', k: '放大', a: x(0, 11), b: x(2, 14), dates: '1/11—3/14 · 第 5—13 周', make: '边走边唱开栏；漫剧第 1 集；试开连麦直播；三场试演', see: '每场来源覆盖 ≥80%，项目带来的 ≥20%', gate: '六项逐一通过，才算本店跑通' },
      { n: '03', k: '扩展', a: x(2, 15), b: SPAN, dates: '3/15—6/30', make: '五档内容按周固定；连麦固定时间；数字人口播试播', see: '每周固定来的人有多少；巡演带来新城市的听众', gate: '两城条件齐，才启动首轮巡演' },
      { n: '04', k: '之后', a: AFTER, b: 1, dates: '7 月起', make: '首轮巡演复盘；方法交给下一位歌手', see: '首轮实绩达标，再一批批扩城', gate: '每站确认档期、预算、资金与交接' }
    ];
    const bar = (a, b, label, cls = '') => ({ a, b, label, cls });
    const ms = (at, label) => ({ at, label });
    const LANES = [
      { k: '短视频栏目', bars: [bar(0, x(0, 10), '首轮 6 条：三个栏目各两条'), bar(x(0, 11), x(2, 14), '每周 2—3 条 · 边走边唱开栏'), bar(x(2, 15), SPAN, '五档按周固定')] },
      { k: '漫剧', bars: [bar(0, x(0, 10), '样片已有 · 定画风', 'ghost'), bar(x(0, 11), x(2, 14), '第 1 集《10块钱》'), bar(x(2, 15), SPAN, '每月 1 集 · 听众的故事')] },
      { k: '连麦直播', bars: [bar(0, x(0, 10), '先不开播', 'ghost'), bar(x(0, 11), x(2, 14), '试开 · 连麦听众'), bar(x(2, 15), SPAN, '每周五晚固定连麦')] },
      { k: '数字人口播', bars: [bar(x(0, 11), x(2, 14), '内部验证', 'ghost'), bar(x(2, 15), SPAN, '核过平台规则后试播')] },
      { k: '线下', bars: [bar(x(2, 1), x(2, 14), '本店验收', 'gate'), bar(x(2, 15), SPAN, '两城首轮巡演（条件齐后）'), bar(AFTER, 1, '逐批扩城')], ms: [ms(x(11, 19), '首场 · 拟定 12/19'), ms(x(0, 14), '试演 1'), ms(x(1, 4), '试演 2'), ms(x(1, 25), '试演 3')] },
      { k: '周边与 IP', bars: [bar(x(0, 11), x(2, 14), '少量打样，现场看反馈'), bar(x(2, 15), SPAN, '按反馈定数量 · Q 版贴纸')] },
      { k: '平台', bars: [bar(0, x(0, 10), '认证音乐人 · 单曲进曲库'), bar(x(0, 11), SPAN, '报名扶持与榜单')] },
      { k: '复用', bars: [bar(AFTER, 1, '换歌手接着用')] }
    ];
    const phOf = (v) => Math.max(0, PH.findIndex((p) => v >= p.a - 1e-6 && v < p.b + 1e-6));
    const months = [['12/14', 0], ['1 月', x(0, 1)], ['2 月', x(1, 1)], ['3 月', x(2, 1)], ['4 月', x(3, 1)], ['5 月', x(4, 1)], ['6 月', x(5, 1)], ['6/30', SPAN]];
    const box = popIn(el('div', 'rm'), 220);
    let k = 0;
    box.innerHTML = `
      <div class="rm-grid">
        <div class="rm-bands">${PH.map((p) => `<div class="rm-band" style="--a:${p.a};--w:${p.b - p.a}"><span class="rm-pn">${p.n}</span><b>${p.k}</b><em>${p.dates}</em></div>`).join('')}</div>
        <div class="rm-months">${months.map(([m, v]) => `<span style="--x:${v}">${m}</span>`).join('')}</div>
        ${LANES.map((l) => `<div class="rm-lane"><span class="rm-lab">${l.k}</span><div class="rm-track">
          ${l.bars.map((b) => `<span class="rm-bar ${b.cls}" data-ph="${phOf(b.a)}" style="--a:${b.a};--w:${b.b - b.a};--k:${k++}"><em>${b.label}</em></span>`).join('')}
          ${(l.ms || []).map((m) => `<span class="rm-ms" data-ph="${phOf(m.at)}" style="--x:${m.at};--k:${k++}"><i></i><em>${m.label}</em></span>`).join('')}
        </div></div>`).join('')}
        <i class="rm-play"></i>
      </div>
      <div class="rm-foot"></div>`;
    vis.append(box);
    const bands = $$('.rm-band', box), foot = $('.rm-foot', box), marks = $$('[data-ph]', box);
    bands.forEach((b, i) => b.addEventListener('click', () => goStep(sec, i)));
    return {
      steps: PH.length,
      set(s) {
        const p = PH[s];
        marker(bands, s);
        marks.forEach((m) => m.classList.toggle('dim', Number(m.dataset.ph) !== s));
        box.style.setProperty('--at', p.a);
        foot.classList.remove('is-on');
        foot.innerHTML = `<div class="rm-f"><span>阶段 ${p.n} · ${p.k}</span><b>${p.dates}</b></div>
          <div class="rm-f"><span>这一段做什么</span><b>${p.make}</b></div>
          <div class="rm-f"><span>流量看什么</span><b>${p.see}</b></div>
          <div class="rm-f gate"><span>进入下一段的门槛</span><b>${p.gate}</b></div>`;
        requestAnimationFrame(() => requestAnimationFrame(() => foot.classList.add('is-on')));
      }
    };
  }

  // ---------- IP: the Q-version figure, turning, and four places it shows up ----------
  function ipPage(sec) {
    const VIEWS = [['ip-v-front.jpg', '正面'], ['ip-v-side.jpg', '侧面'], ['ip-v-back.jpg', '背面'], ['ip-v-side.jpg', '侧面', true]];
    const D = DESIGN;
    const USES = [
      { k: '周边', h: '公仔、帆布袋、立牌、钥匙扣', b: '已有设计稿，下一页细看', art: pic('merch-set.jpg', 'Q 版形象周边组合', 'ip-art-merch') },
      { k: '直播间', h: '开播时站在画面一角', b: '直播封面角标、挂件；连麦时也在', art: `<div class="ip-live"><img src="assets/media/live-still.jpg" alt="直播画面截图"><span class="ip-live-tag"><i></i>直播中 · 示意</span><span class="ip-sticker"><img src="${D}ip-v-front.jpg" alt=""></span></div>` },
      { k: '表情包', h: '评论区、粉丝群里用', b: '正、侧、背三个姿态，先做一套贴纸', art: `<div class="ip-stk">${[['ip-v-front.jpg', '来听歌', -7], ['ip-v-side.jpg', '10 块钱', 4], ['ip-v-back.jpg', '下次见', -2]].map(([f, w, r]) => `<span style="--r:${r}deg"><img src="${D + f}" alt=""><em>${w}</em></span>`).join('')}<small>示意</small></div>` },
      { k: '视频片尾', h: '每条视频最后两秒露面', b: '栏目和漫剧统一结尾，一眼认出是他', art: `<div class="ip-end"><img src="assets/media/manju/f7.jpg" alt="漫剧画面"><span class="ip-pop"><img src="${D}ip-v-front.jpg" alt=""></span><b>${SITE.project.name}</b><em>下周四见 · 示意</em></div>` }
    ];
    const vis = $('.act-vis', sec);
    const box = el('div', 'ipx');
    box.innerHTML = `
      <div class="ip-stage pop" style="--d:160ms">
        <span class="ip-ghost" aria-hidden="true">IP</span>
        <div class="ip-turn">${VIEWS.map(([f, label, flip], i) => `<img class="${i ? '' : 'on'}${flip ? ' flip' : ''}" src="${D + f}" alt="Q 版形象 · ${label}" draggable="false">`).join('')}</div>
        <i class="ip-floor"></i>
        <p class="ip-view"><b>正面</b><span>拖动转一圈</span></p>
        <div class="ip-refs"><button type="button" data-src="${D}ip-front.jpg" data-alt="Q 版形象 · 正面原稿"><img src="${D}ip-front.jpg" alt="">原稿</button><button type="button" data-src="${D}ip-3v.jpg" data-alt="Q 版形象 · 三视图"><img src="${D}ip-3v.jpg" alt="">三视图</button></div>
      </div>
      <div class="ip-uses">
        <div class="ip-tabs">${USES.map((u, i) => `<button type="button" class="ip-tab pop" style="--d:${300 + i * 80}ms"><span>${pad(i + 1)}</span><b>${u.k}</b><em>${u.h}</em></button>`).join('')}</div>
        <div class="ip-show pop" style="--d:420ms">${USES.map((u, i) => `<div class="ip-art${i ? '' : ' on'}">${u.art}<p>${u.b}</p></div>`).join('')}</div>
      </div>`;
    vis.append(box);
    watchPics(box);
    const imgs = $$('.ip-turn img', box), turn = $('.ip-turn', box), label = $('.ip-view b', box);
    let view = 0, timer = 0;
    const show = (v) => { view = (v + VIEWS.length) % VIEWS.length; imgs.forEach((m, i) => m.classList.toggle('on', i === view)); label.textContent = VIEWS[view][1]; };
    const spin = () => { clearInterval(timer); if (!reduced) timer = setInterval(() => show(view + 1), 1100); };
    let dragX = null;
    turn.addEventListener('pointerdown', (e) => { dragX = e.clientX; clearInterval(timer); turn.setPointerCapture(e.pointerId); });
    turn.addEventListener('pointermove', (e) => { if (dragX == null) return; const d = e.clientX - dragX; if (Math.abs(d) > 40) { show(view + (d < 0 ? 1 : -1)); dragX = e.clientX; } });
    const up = () => { if (dragX == null) return; dragX = null; spin(); };
    turn.addEventListener('pointerup', up);
    turn.addEventListener('pointercancel', up);
    $$('.ip-refs button', box).forEach((b) => b.addEventListener('click', () => lightbox(b.dataset.src, b.dataset.alt)));
    const tabs = $$('.ip-tab', box), arts = $$('.ip-art', box);
    tabs.forEach((b, i) => b.addEventListener('click', () => goStep(sec, i)));
    return {
      steps: USES.length,
      set(s) { marker(tabs, s); arts.forEach((a, i) => { a.classList.toggle('on', i === s); a.classList.toggle('past', i < s); }); },
      enter() { show(0); spin(); },
      leave() { clearInterval(timer); }
    };
  }

  // ---------- P14: the team along the traffic chain, one stretch each ----------
  function crew(sec) {
    const vis = $('.act-vis', sec);
    const LEGS = [
      { k: '选题', who: ['内容组'], d: '对标数据、两周选题' },
      { k: '演唱与素材', who: ['杨佳滨'], d: '新版演唱、苗语释义、账号' },
      { k: '出片', who: ['内容组', '运营组'], d: 'MV 成片；现场操控与 AI 记录' },
      { k: '分发', who: ['分发组'], d: '分发矩阵、工具实跑' },
      { k: '线下活动', who: ['门店组'], d: '场地活动卡、门店一页纸' },
      { k: '预算与复盘', who: ['统筹', '分发组'], d: '目标、预算上限、复盘验收；对账' }
    ];
    const box = popIn(el('div', 'crew'), 220);
    box.innerHTML = `<div class="crew-line" aria-hidden="true"><i class="crew-fill"></i><i class="crew-run"></i></div>
      <div class="crew-legs">${LEGS.map((x, i) => `<button type="button" class="leg pop" style="--d:${300 + i * 90}ms"><span class="leg-dot"><b>${pad(i + 1)}</b></span><b class="leg-k">${x.k}</b>
        <span class="leg-who">${x.who.map((n) => `<i>${n[0]}</i>`).join('')}</span><em class="leg-names">${x.who.join(' ＋ ')}</em><span class="leg-d">${x.d}</span></button>`).join('')}</div>`;
    vis.append(box);
    const legs = $$('.leg', box);
    legs.forEach((b, i) => b.addEventListener('click', () => goStep(sec, i)));
    return { steps: legs.length, set(s) { marker(legs, s); box.style.setProperty('--at', (s / (legs.length - 1)).toFixed(3)); } };
  }

  // ---------- P18: the first two weeks, three things, and what is still to confirm ----------
  function finale(sec) {
    const vis = $('.act-vis', sec);
    const NEXT = [
      { t: '12/14 起', h: '素材、账号、门店、预算到位', b: '第 2 周定下验收线' },
      { t: '首轮两周', h: '三个栏目各发两条，共 6 条', b: '按反馈选出主栏目，再固定节奏' },
      { t: '拟定 12/19', h: '“以故事成歌”成都望平店首场', b: '档期与名额待店方确认' }
    ];
    const box = el('div', 'finale');
    box.innerHTML = `<p class="fin-cap pop" style="--d:200ms">提案之后 · 先做这三件</p>
      <ol class="fin-steps">${NEXT.map((x, i) => `<li class="pop" style="--d:${300 + i * 140}ms"><span class="fin-no">${pad(i + 1)}</span><em>${x.t}</em><b>${x.h}</b><span>${x.b}</span></li>`).join('')}</ol>
      <p class="fin-ask pop" style="--d:780ms"><span>还要确认</span><i>杨佳滨看样反馈</i><i>店方档期</i><i>预算上限</i></p>`;
    vis.append(box);
    const items = $$('.fin-steps li', box);
    items.forEach((li, i) => li.addEventListener('click', () => goStep(sec, i)));
    return { steps: items.length, set(s) { marker(items, s); } };
  }

  // ---------- AT: the AI tools that carry a week of programs, each with its flow ----------
  // Two run already (P16); the rest are to build. Each card says who uses it,
  // which program it feeds, what it saves, and how it works, step by step.
  const KIT = [
    { k: '热点与榜单监测', st: '已有', c: 'ok', who: '内容组', feeds: '选题', save: '每天手动刷榜、记表', flow: [['抓榜单和热点', 'tool'], ['按相关度排序', 'tool'], ['人工挑选题', 'me']] },
    { k: '二创切片', st: '已有', c: 'ok', who: '运营组', feeds: '今晚小屋这一段', save: '逐段找高光、手动剪', flow: [['导入现场录像', 'me'], ['标出副歌与高光', 'tool'], ['切竖屏、加字幕', 'tool'], ['人工过一遍', 'me']] },
    { k: '漫剧分镜助手', st: '待搭建', c: 'todo', who: '内容组＋运营组', feeds: '漫剧', save: '写分镜、写画面提示词', flow: [['输入歌词或投稿故事', 'me'], ['AI 拆分镜、写提示词', 'ai'], ['人工改定', 'me'], ['交给出图', 'ai']] },
    { k: '评论区故事收集', st: '待搭建', c: 'todo', who: '内容组', feeds: '你点的故事，我唱', save: '翻评论、抄故事', flow: [['汇总各平台评论', 'tool'], ['AI 挑出讲故事、讲梦想的', 'ai'], ['人工确认，征得同意', 'me'], ['进选题池', 'tool']] },
    { k: '连麦场控助手', st: '待搭建', c: 'todo', who: '运营组', feeds: '连麦直播', save: '记点歌、数弹幕、下播再找高光', flow: [['直播中统计“10”和点歌', 'tool'], ['AI 给高光打点', 'ai'], ['下播出切片清单', 'tool'], ['人工挑几条发', 'me']] },
    { k: '数字人口播', st: '待验证', c: 'none', who: '分发组', feeds: '数字人口播', save: '歌手每天出镜', flow: [['写稿', 'me'], ['数字人生成口播', 'ai'], ['人工审，标注 AI', 'me']] },
    { k: '一稿多发', st: '待搭建', c: 'todo', who: '分发组', feeds: '全部栏目', save: '每个平台改尺寸、改文案', flow: [['上传一条成片', 'me'], ['AI 改各平台文案与标签', 'ai'], ['自动出横竖版本', 'tool'], ['人工确认后发', 'me']] },
    { k: '数据复盘表', st: '待搭建', c: 'todo', who: '统筹＋分发组', feeds: '周日复盘', save: '手抄各平台数据', flow: [['拉 48 小时／7 天数据', 'tool'], ['AI 写一段复盘摘要', 'ai'], ['周日会上定下周', 'me']] },
    { k: '梦想票生成', st: '待搭建', c: 'todo', who: '门店组', feeds: '十块钱的梦想', save: '手写、手做票', flow: [['听众扫码写梦想', 'me'], ['生成一张电子梦想票', 'tool'], ['分享，或现场打印上墙', 'me']] }
  ];
  function aiKit(sec) {
    const vis = $('.act-vis', sec);
    const box = el('div', 'kit');
    box.innerHTML = `
      <div class="kit-grid">${KIT.map((x, i) => `<button type="button" class="kit-card ${x.c} pop" style="--d:${200 + i * 60}ms"><span class="kit-no">${pad(i + 1)}</span><b>${x.k}</b><em>${x.st}</em><small>接 ${x.feeds}</small></button>`).join('')}</div>
      <div class="kit-detail pop" style="--d:360ms"></div>`;
    vis.append(box);
    const cards = $$('.kit-card', box), detail = $('.kit-detail', box);
    cards.forEach((b, i) => b.addEventListener('click', () => goStep(sec, i)));
    return {
      steps: KIT.length,
      set(s) {
        const x = KIT[s];
        marker(cards, s);
        detail.classList.remove('is-on');
        detail.innerHTML = `<p class="kit-top"><span>${pad(s + 1)} / ${pad(KIT.length)}</span>${chip(x.st, x.c === 'ok' ? 'ok' : x.c === 'none' ? 'none' : 'check')}</p>
          <h3>${x.k}</h3>
          <dl><div><dt>谁用</dt><dd>${x.who}</dd></div><div><dt>接哪档内容</dt><dd>${x.feeds}</dd></div><div><dt>省下什么</dt><dd>${x.save}</dd></div></dl>
          <p class="kit-how">怎么跑</p>`;
        detail.append(flowchart(x.flow.map(([h, who]) => ({ h, who })), { v: true }));
        if (x.c === 'ok') { const go = el('a', 'kit-go', '下一页看它运行 →'); go.href = '#P16'; detail.append(go); }
        requestAnimationFrame(() => requestAnimationFrame(() => detail.classList.add('is-on')));
      }
    };
  }

  // ---------- P16: the team's own tools, running, beside the flow they sit in ----------
  const TOOLS = [
    { name: '热点与榜单监测', src: 'assets/tools/hot.html' },
    { name: '二创切片', src: 'assets/tools/slice.html' }
  ];
  function flow(sec) {
    const vis = $('.act-vis', sec);
    const box = el('div', 'flow');
    const frame = popIn(el('figure', 'toolframe'), 220);
    frame.innerHTML = `<div class="tf-bar"><span class="tf-dots"><i></i><i></i><i></i></span>
        <span class="tf-tabs">${TOOLS.map((x, i) => `<button type="button" class="${i ? '' : 'on'}" data-i="${i}">${x.name}</button>`).join('')}</span>
        <a class="tf-open" href="${TOOLS[0].src}" target="_blank" rel="noopener">新窗口打开 ↗</a></div>
      <div class="tf-view"><iframe title="团队提效工具" loading="lazy"></iframe></div>
      <figcaption>团队自制工具 · 本机运行 · 示例数据</figcaption>`;
    const iframe = $('iframe', frame), view = $('.tf-view', frame), open = $('.tf-open', frame);
    const W = 1440;
    const fit = () => { const w = view.clientWidth, h = view.clientHeight; if (!w) return; const k = w / W; iframe.style.width = W + 'px'; iframe.style.height = (h / k).toFixed(0) + 'px'; iframe.style.transform = `scale(${k.toFixed(4)})`; };
    new ResizeObserver(fit).observe(view);
    let picked = -1;
    const pick = (i) => { if (picked === i) return; picked = i; $$('.tf-tabs button', frame).forEach((b, k) => b.classList.toggle('on', k === i)); iframe.src = TOOLS[i].src; open.href = TOOLS[i].src; };
    $$('.tf-tabs button', frame).forEach((b) => b.addEventListener('click', () => pick(Number(b.dataset.i))));
    const STEPS = [
      { h: '热点与榜单监测', b: '热点＋对标，出候选选题', who: 'tool', tool: 0 },
      { h: '人工筛选题', b: '挑和这首歌有关的', who: 'me' },
      { h: '二创切片', b: '歌词选段＋现场切片', who: 'tool', tool: 1 },
      { h: '字幕核对，标注 AI', b: '人看过才发', who: 'me' },
      { h: '发布与复盘', b: '48 小时／7 天＋成本记录', who: 'me' }
    ];
    const side = el('div', 'flow-side');
    side.append(popIn(el('p', 'mj-cap', '<b>工具在流程里的位置</b><span>流程图 · 点工具那一步，左边切换</span>'), 280));
    const fc = popIn(flowchart(STEPS, { v: true, click: true, loop: '复盘结果回到下一轮选题' }), 340);
    side.append(fc);
    box.append(frame, side);
    vis.append(box);
    const items = fcNodes(fc);
    items.forEach((n, i) => n.addEventListener('click', () => goStep(sec, i)));
    return {
      steps: items.length,
      set(s) { marker(items, s); fc.style.setProperty('--at', s); if (STEPS[s].tool != null && sec.classList.contains('is-in')) pick(STEPS[s].tool); },
      enter() { if (picked < 0) pick(0); fit(); }
    };
  }

  // ---------- each page in its form ----------
  const BUILD = {
    P1: (p, sec) => cover(sec, p),
    P2: (p, sec) => signal(sec, p),
    P3: (p, sec) => profile(sec, p),
    P4: (p, sec) => target(sec, p),
    P5: (p, sec, tb) => lenses(sec, tb),
    P6: (p, sec) => songmap(sec, p),
    P7: (p, sec) => listen(sec, p),
    MV: (p, sec) => mv(sec),
    TEN: (p, sec) => ten(sec),
    AT: (p, sec) => aiKit(sec),
    LN: (p, sec) => lineup(sec),
    MJ: (p, sec) => manju(sec),
    PF: (p, sec) => platforms(sec),
    EV: (p, sec) => events(sec),
    RM: (p, sec) => roadmap(sec),
    IP: (p, sec) => ipPage(sec),
    P8(p, sec, tb) {
      cadence(sec, tb);
      return accordion(sec, tb.rows.map((r) => ({
        label: text(r[0]), title: r[0], fields: [[tb.head[1], r[1]], [tb.head[2], r[2]]], chip: chip('固定栏目', 'plan'), media: slot('样片', 'video')
      })));
    },
    P9: (p, sec, tb) => order(sec, tb),
    P10: (p, sec) => poster(sec, p),
    P10a: (p, sec) => space(sec),
    P10b: (p, sec) => merch(sec),
    P11: (p, sec, tb) => moneyflow(sec, tb),
    P12: (p, sec, tb) => (reuse(sec, tb), ledger(sec, tb, { chip: () => chip('待核', 'check'), note: '店方资源与新增现金分开记；金额以实际报价为准，这里不写数字。' })),
    P13: (p, sec, tb) => timeline(sec, tb),
    P14: (p, sec) => crew(sec),
    P15: (p, sec, tb) => tree(sec, tb, '发布后复盘<small>48 小时记录一次<br>7 天补看</small>'),
    P16: (p, sec) => flow(sec),
    P17(p, sec) {
      const d = el('div', '', p.body);
      const kit = $('.kit-link', d);
      if (kit) $('.act-side', sec).append(popIn(el('p', 'kit-note', kit.innerHTML), 420));
      return stairs(sec, $$('.toolkit-columns > div', d).map((c) => ({ title: $('.panel-heading', c).innerHTML, label: '用到的表', body: $('.panel-body', c).innerHTML })));
    },
    P18: (p, sec) => finale(sec),
    B1: (p, sec, tb) => ledger(sec, tb, { cell: (j, c) => (j === 1 ? `<span class="mark ok">✓</span>${c}` : j === 2 ? `<span class="mark warn">!</span>${c}` : c) }),
    B2: (p, sec, tb) => board(sec, tb),
    B3: (p, sec, tb) => formulas(sec, tb),
    B4: (p, sec) => miao(sec, p),
    B5: (p, sec, tb) => tiles(sec, tb),
    B6: (p, sec, tb) => qa(sec, tb)
  };
  const LAYOUT = { P1: 'cover-act', TEN: 'wide', AT: 'wide', P6: 'wide', MV: 'wide', LN: 'wide', MJ: 'wide', PF: 'wide', EV: 'wide', P10a: 'wide', IP: 'wide', P10b: 'wide', RM: 'wide', P9: 'wide', P13: 'wide', P14: 'wide', P15: 'wide', P16: 'wide', B1: 'wide', B2: 'wide', B3: 'wide', B5: 'wide', P18: 'closing-act' };

  function build(id) {
    const p = UI.page(id);
    const sec = shell(p, LAYOUT[id] || 'split');
    const ctl = (BUILD[id] || (() => ({})))(p, sec, tables(p.body)) || {};
    tidy(sec);
    register(sec, Object.assign(ctl, { page: p, title: p.title, chapter: UI.chapterOf(p) }));
  }
  // the modules' pages in order, the cover first. While they are built, every
  // element given a click handler is noted, to carry the small tap mark.
  const clickables = new Set();
  const addListener = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (type, fn, o) { if (type === 'click' && this instanceof Element) clickables.add(this); return addListener.call(this, type, fn, o); };
  try {
    chapters.forEach((c) => c.pages.forEach(build));
    acts.forEach((a) => a.set(0));
  } finally { EventTarget.prototype.addEventListener = addListener; }

  // ---------- the tap mark: a dot in a ring on every block that can be clicked ----------
  const NO_MARK = 'tr, td, a, video, svg, g, .act, .act-vis, .ten-stage, .ip-turn, .tk, .cv-art, .lp-bar, .lp-play, .cv-btn, .mj-sound, .mx-3v, .tf-tabs button, .ip-refs button';
  [...clickables].filter((n) => n.isConnected && n.closest('.deck') && !n.matches(NO_MARK)).forEach((n, i) => {
    if (getComputedStyle(n).position === 'static') n.style.position = 'relative';
    const m = document.createElement('tap-mark');
    m.setAttribute('aria-hidden', 'true');
    m.style.setProperty('--td', ((i * 0.37) % 2.6).toFixed(2) + 's');
    n.prepend(m);
  });

  // ---------- top bar: the brand, the module in view, the contents ----------
  const top = el('header', 'deck-top');
  top.innerHTML = `<a class="deck-brand" href="index.html"><b>歌手出道计划</b><i></i><span>${SITE.project.title}</span></a>
    <div class="deck-now"><span class="now-ch"></span><button class="deck-btn tl-btn" type="button" aria-expanded="false">目录<kbd>T</kbd></button></div>`;
  document.body.prepend(top);
  const nowCh = $('.now-ch', top);
  const tlBtn = $('.tl-btn', top);

  // ---------- the player bar: the song, the deck as a waveform, where we are ----------
  const bar = el('footer', 'player');
  bar.innerHTML = `<button class="play" type="button" aria-pressed="false" aria-label="播放《10块钱》"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-play" d="M8 5v14l11-7z"/><path class="i-pause" d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg></button>
    <div class="np"><b>${SITE.project.song}</b><span class="np-t"></span></div>
    <div class="wave" role="slider" tabindex="0" aria-label="提案进度" aria-valuemin="1"></div>
    <div class="pos"><span class="pos-time"></span><span class="pos-dots" aria-hidden="true"></span></div>
    <button class="deck-btn lyr-btn" type="button">歌词<kbd>L</kbd></button>
    <button class="deck-btn notes-btn" type="button">备注<kbd>N</kbd></button>`;
  document.body.append(bar);
  document.body.append(el('div', 'beat-glow'));
  const wave = $('.wave', bar);
  const BARS = 132;
  const rnd = (i) => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };
  const chapterStarts = acts.map((a, i) => (i && a.chapter !== acts[i - 1].chapter ? i : -1)).filter((i) => i >= 0);
  for (let i = 0; i < BARS; i++) {
    const h = 0.18 + 0.82 * Math.abs(Math.sin(i * 0.23) * Math.sin(i * 0.071 + 1.3)) * (0.55 + 0.45 * rnd(i));
    const b = el('i');
    b.style.setProperty('--h', h.toFixed(3));
    const ai = Math.round((i / (BARS - 1)) * (acts.length - 1));
    if (chapterStarts.includes(ai) && Math.round(((i - 1) / (BARS - 1)) * (acts.length - 1)) !== ai) b.className = 'mark';
    wave.append(b);
  }
  wave.setAttribute('aria-valuemax', acts.length);
  const waveBars = [...wave.children];
  const atFraction = (f) => acts[Math.max(0, Math.min(acts.length - 1, Math.round(f * (acts.length - 1))))];
  wave.addEventListener('click', (e) => { const r = wave.getBoundingClientRect(); goAct(atFraction((e.clientX - r.left) / r.width), 0); });
  wave.addEventListener('mousemove', (e) => { const r = wave.getBoundingClientRect(); const a = atFraction((e.clientX - r.left) / r.width); wave.title = a.page ? `${UI.no(a.page.id)} ${a.page.title}` : a.title; });

  // the song: one for the whole site (ui.js), with the spectrum and the beat
  const play = $('.play', bar);
  const audio = UI.audio();
  play.addEventListener('click', UI.toggleSong);
  $('.lyr-btn', bar).addEventListener('click', () => UI.lyrics.toggle());
  const playing = (on) => { bar.classList.toggle('playing', on); play.setAttribute('aria-pressed', String(on)); };
  audio.addEventListener('play', () => { playing(true); wakeSpec(); });
  audio.addEventListener('pause', () => { playing(false); wakeSpec(); });

  // the spectrum round the disc on P7; on a strong beat the particle wave ripples
  let specRaf = 0, avg = 0, lastBeat = 0, lvl = 0, bass = 0, beatT = 0;
  const NOTES = ['♪', '♫', '10', '♩', '♬'];
  function beat() {
    if (window.Field) Field.pulse();
    html.classList.add('beat');
    clearTimeout(beatT);
    beatT = setTimeout(() => html.classList.remove('beat'), 140);
    const r = play.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const ring = el('i', 'beat-ring');
    ring.style.left = x + 'px';
    ring.style.top = y + 'px';
    document.body.append(ring);
    setTimeout(() => ring.remove(), 1200);
    const n = el('i', 'beat-note', NOTES[Math.floor(Math.random() * NOTES.length)]);
    n.style.left = (x - 8 + Math.random() * 30) + 'px';
    n.style.top = (y - 24) + 'px';
    n.style.setProperty('--dx', (Math.random() * 36 - 6).toFixed(1) + 'vw');
    n.style.setProperty('--rot', (Math.random() * 80 - 40).toFixed(0) + 'deg');
    document.body.append(n);
    setTimeout(() => n.remove(), 1900);
  }
  function calm() {
    lvl = bass = 0;
    html.style.setProperty('--lvl', 0);
    html.style.setProperty('--bass', 0);
    waveBars.forEach((b) => b.style.removeProperty('--lv'));
    if (window.Field && Field.level) Field.level(0);
  }
  const specIdle = new Uint8Array(128).map((_, i) => 40 + 30 * Math.abs(Math.sin(i * 0.31)));
  function drawSpec(cv, data) {
    const dpr = Math.min(2, devicePixelRatio || 1);
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w) return;
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, r0 = Math.min(w, h) * 0.34, len = Math.min(w, h) * 0.15;
    const N = 96;
    for (let i = 0; i < N; i++) {
      const v = data[Math.floor((i < N / 2 ? i : N - 1 - i) * 1.1) + 2] / 255;
      const a = (i / N) * Math.PI * 2 - Math.PI / 2;
      const l = 3 + v * v * len;
      g.strokeStyle = i % 9 === 0 ? '#b4282e' : `rgba(17,17,17,${(0.25 + v * 0.65).toFixed(3)})`;
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      g.lineTo(cx + Math.cos(a) * (r0 + l), cy + Math.sin(a) * (r0 + l));
      g.stroke();
    }
  }
  function specTick(now) {
    specRaf = 0;
    const A = UI.analyser(true);
    const live = A && !audio.paused;
    let data = specIdle;
    if (live) {
      A.a.getByteFrequencyData(A.data);
      data = A.data;
      let e = 0;
      for (let i = 1; i < 12; i++) e += A.data[i];
      e /= 11 * 255;
      avg += (e - avg) * 0.04;
      if (e > 0.4 && e > avg * 1.15 && now - lastBeat > 360) { lastBeat = now; beat(); }
      let all = 0;
      for (let i = 0; i < 64; i++) all += A.data[i];
      all /= 64 * 255;
      lvl += (Math.min(1, all * 1.6) - lvl) * 0.25;
      bass += (Math.min(1, Math.max(0, (e - 0.25) * 1.6)) - bass) * 0.35;
      html.style.setProperty('--lvl', lvl.toFixed(3));
      html.style.setProperty('--bass', bass.toFixed(3));
      if (window.Field && Field.level) Field.level(lvl);
      const nb = waveBars.length;
      for (let k = 0; k < nb; k++) {
        const j = Math.floor((k < nb / 2 ? k : nb - 1 - k) / (nb / 2) * 70) + 1;
        waveBars[k].style.setProperty('--lv', (A.data[j] / 255).toFixed(2));
      }
    } else calm();
    spectra.forEach((cv) => drawSpec(cv, data));
    if (live) specRaf = requestAnimationFrame(specTick);
  }
  const wakeSpec = () => { if (!specRaf) specRaf = requestAnimationFrame(specTick); };
  addEventListener('resize', wakeSpec);

  // where we are: the page among the main pages, or its module
  function updateBar() {
    const a = current;
    if (!a) return;
    const i = acts.indexOf(a);
    const f = acts.length > 1 ? i / (acts.length - 1) : 0;
    const at = Math.round(f * (BARS - 1));
    waveBars.forEach((b, k) => { b.classList.toggle('played', k < at); b.classList.toggle('now', k === at); });
    wave.setAttribute('aria-valuenow', i + 1);
    wave.setAttribute('aria-valuetext', a.page ? `${UI.no(a.page.id)} ${a.page.title}` : a.title);
    const p = a.page;
    $('.np-t', bar).textContent = p ? `${UI.no(p.id)}　${p.title}` : a.title;
    const order = UI.numbered();
    $('.pos-time', bar).innerHTML = p && order.includes(p.id) ? `<b>${UI.no(p.id)}</b> ／ ${order.length} 页` : p ? `<b>${p.id}</b> ${modLabel(UI.chapterOf(p))}` : `<b>${a.label || ''}</b>`;
    $('.pos-dots', bar).innerHTML = a.steps > 1 ? Array.from({ length: a.steps }, (_, k) => `<i class="${k === a.step ? 'on' : k < a.step ? 'done' : ''}"></i>`).join('') : '';
    const c = a.chapter;
    nowCh.innerHTML = c ? `<b>${c.id === 'backup' ? '备查' : pad(chapters.indexOf(c) + 1)}</b>${c.name}` : '';
  }

  // ---------- the contents: a shelf of records ----------
  // Every page stands on the shelf as a record sleeve, spine out, grouped by
  // module. Pointing at one (or tabbing to it) slides it up and shows its
  // cover, painted from that page's content, with the disc easing out of the
  // sleeve on the right; Enter or a click opens the page.
  const SHELVES = [['why', 'person', 'content'], ['ai', 'live', 'plan'], ['reuse', 'backup']];
  const tl = el('div', 'tracklist');
  tl.setAttribute('aria-hidden', 'true');
  tl.innerHTML = `<div class="tl-inner"><header class="tl-head"><div><span>CONTENTS · ${modules.length} 个模块 · 共 ${chapters.reduce((n, c) => n + c.pages.length, 0)} 页</span><h2>目录</h2></div><button class="deck-btn tl-close" type="button">关闭<kbd>Esc</kbd></button></header>
    <div class="tl-body"><div class="tl-shelves"></div>
    <aside class="tl-preview" aria-live="polite"><div class="pv-art"><i class="pv-disc"></i><div class="pv-cover"><img alt=""></div></div><p class="pv-meta"></p><h3 class="pv-title"></h3><p class="pv-sub"></p><p class="pv-go"></p></aside></div></div>`;
  const shelves = $('.tl-shelves', tl);
  const pv = $('.tl-preview', tl);
  const sleeves = [];
  SHELVES.forEach((ids) => {
    const shelf = el('div', 'shelf');
    ids.forEach((cid) => {
      const ci = chapters.findIndex((c) => c.id === cid);
      const c = chapters[ci];
      if (!c) return;
      const grp = el('div', 'shelf-group');
      grp.style.setProperty('--sleeve', SLEEVE[cid] || '#333');
      const row = el('div', 'shelf-row');
      const add = (id, title, sub, href, page, code = id) => {
        const a = el('a', 'sleeve', `<b>${code}</b><span>${title}</span>`);
        a.href = href;
        a.dataset.id = id;
        a.setAttribute('aria-label', `${code} ${title}`);
        row.append(a);
        const it = { a, id, title, sub, page, ch: `${modLabel(c)} · ${c.name}` };
        sleeves.push(it);
        a.addEventListener('pointerenter', () => show(it));
        a.addEventListener('focus', () => show(it));
      };
      c.pages.forEach((id) => { const p = UI.page(id); add(id, p.title, SUB[id] || p.subtitle || '', '#' + id, p, UI.no(id)); });
      grp.append(row, el('p', 'shelf-label', `<b>${cid === 'backup' ? '备查' : pad(ci + 1)}</b>${c.name}<em>${c.pages.length} 页</em>`));
      shelf.append(grp);
    });
    shelves.append(shelf);
  });
  let shown = null;
  function show(it) {
    if (shown === it) return;
    shown = it;
    sleeves.forEach((s) => s.a.classList.toggle('lift', s === it));
    pv.style.setProperty('--sleeve', getComputedStyle(it.a.parentNode.parentNode).getPropertyValue('--sleeve'));
    $('.pv-meta', pv).textContent = it.ch;
    $('.pv-title', pv).textContent = it.title;
    $('.pv-sub', pv).textContent = text(it.sub);
    $('.pv-go', pv).textContent = '点开或回车，转到这一页';
    const img = $('.pv-cover img', pv);
    pv.classList.remove('spin');
    void pv.offsetWidth;
    pv.classList.add('spin');
    if (it.page && window.Paint) Paint.get(it.page).then((u) => { if (shown === it) img.src = u; });
    else img.removeAttribute('src');
    pv.classList.toggle('blank', !it.page);
  }
  document.body.append(tl);
  const setTl = (open) => {
    tl.classList.toggle('open', open); tl.setAttribute('aria-hidden', String(!open)); tlBtn.setAttribute('aria-expanded', String(open));
    if (open) { const here = sleeves.find((s) => s.a.classList.contains('on')) || sleeves[0]; shown = null; show(here); }
  };
  tlBtn.addEventListener('click', () => setTl(!tl.classList.contains('open')));
  $('.tl-close', tl).addEventListener('click', () => setTl(false));
  tl.addEventListener('click', (e) => { if (e.target.closest('a') || e.target === tl) setTl(false); });

  // ---------- speaker notes ----------
  const notes = el('aside', 'notes', '<button class="deck-btn notes-close" type="button">关闭<kbd>N</kbd></button><div class="notes-body"></div>');
  notes.setAttribute('aria-hidden', 'true');
  document.body.append(notes);
  function fillNotes() {
    const a = current;
    if (!a) return;
    const box = $('.notes-body', notes);
    const p = a.page;
    if (!p) { box.innerHTML = `<h3>${a.title}</h3><p>${a.note || ''}</p>`; return; }
    let h = `<h3>${UI.no(p.id)}　${p.title}</h3>`;
    if (p.notes) h += `<h4>${t('notes')}</h4><p>${p.notes}</p>`;
    if (p.source) h += `<h4>${t('source')}</h4><p>${p.source}</p>`;
    if (p.basis && p.basis !== p.source) h += `<p>${p.basis}</p>`;
    if (p.missing) h += `<h4>${t('missing')}</h4><p>${clean(p.missing)}</p>`;
    if (p.owner) h += `<h4>${t('owner')}</h4><p>${p.owner}</p>`;
    if (p.links && p.links.length) h += `<h4>${t('links')}</h4><ul>${p.links.map(() => '<li><a target="_blank" rel="noopener noreferrer"></a></li>').join('')}</ul>`;
    box.innerHTML = h;
    $$('a', box).forEach((x, i) => { x.href = p.links[i].href; x.textContent = p.links[i].text; });
  }
  const setNotes = (open) => { notes.classList.toggle('open', open); notes.setAttribute('aria-hidden', String(!open)); if (open) fillNotes(); };
  $('.notes-btn', bar).addEventListener('click', () => setNotes(!notes.classList.contains('open')));
  $('.notes-close', notes).addEventListener('click', () => setNotes(false));

  // ---------- lightbox ----------
  const box = el('div', 'deck-lightbox', '<img alt=""><p></p>');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  document.body.append(box);
  function lightbox(src, alt) {
    $('img', box).src = src;
    $('img', box).alt = alt || '';
    $('p', box).textContent = alt || '';
    box.classList.add('open');
  }
  box.addEventListener('click', () => box.classList.remove('open'));

  // ---------- which act is on screen ----------
  // the particle field behind: a module's number on the way in, a record round the discs, a wave under a page, a globe at the close
  function formation(a) {
    if (a.form) return a.form();
    if (a.sec.classList.contains('closing-act')) return ['globe', { x: innerWidth * 0.2, y: innerHeight * 0.36, s: Math.min(innerWidth * 0.1, innerHeight * 0.2), tilt: 0.35 }];
    return ['wave', { x: innerWidth * 0.5, y: innerHeight * 0.8, s: innerWidth * 0.9, tilt: -0.12 }];
  }
  const settle = (a) => { if (window.Field) Field.to(...formation(a)); };
  addEventListener('resize', () => { if (current) settle(current); });

  // ---------- between modules: a band in the module's colour sweeps across with its number ----------
  const sting = el('div', 'stinger', '<i class="st-band"></i><i class="st-band st-b2"></i><div class="st-in"><span class="st-no"></span><div class="st-txt"><em class="st-note"></em><b class="st-name"></b></div></div>');
  sting.setAttribute('aria-hidden', 'true');
  document.body.append(sting);
  let stT = 0, holdT = 0;
  const glyphOf = (c) => (c.id === 'backup' ? '备' : pad(chapters.indexOf(c) + 1));
  function stinger(c) {
    sting.style.setProperty('--c', SLEEVE[c.id] || '#b4282e');
    $('.st-no', sting).textContent = glyphOf(c);
    $('.st-name', sting).textContent = c.name;
    $('.st-note', sting).textContent = c.id === 'backup' ? '备查 · 问答时调用' : `模块 ${pad(chapters.indexOf(c) + 1)} / ${pad(modules.length)}`;
    sting.classList.remove('go');
    void sting.offsetWidth;
    sting.classList.add('go');
    clearTimeout(stT);
    stT = setTimeout(() => sting.classList.remove('go'), 1800);
  }

  let current = null;
  function setCurrent(a) {
    if (current === a) return;
    const was = current;
    if (current) current.sec.classList.remove('is-current');
    current = a;
    a.sec.classList.add('is-current');
    if (a.chapter) html.style.setProperty('--mcs', SLEEVE[a.chapter.id] || '#b4282e');
    $$('a', tl).forEach((x) => x.classList.toggle('on', x.dataset.id === (a.page ? a.page.id : a.id)));
    history.replaceState(null, '', '#' + a.id);
    clearTimeout(holdT);
    settle(a);
    updateBar();
    if (notes.classList.contains('open')) fillNotes();
  }
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    const a = e.target.__act;
    if (e.intersectionRatio >= 0.55) setCurrent(a);
    if (e.intersectionRatio >= 0.3 && !a.sec.classList.contains('is-in')) { a.sec.classList.add('is-in'); a.enter(); }
    else if (!e.isIntersecting && a.sec.classList.contains('is-in')) {
      a.sec.classList.remove('is-in');
      a.leave();
      if (!a.keep) setStep(a, 0);
      a.keep = false;
    }
  }), { threshold: [0, 0.3, 0.55, 0.85] });
  acts.forEach((a) => io.observe(a.sec));

  function setStep(a, s) {
    const was = a.step;
    a.step = Math.max(0, Math.min(a.steps - 1, s));
    const moved = a.step !== was;
    a.set(a.step);
    if (a === current) { updateBar(); if (moved && window.Field) Field.pulse(); }
  }
  function goAct(a, s) {
    setStep(a, s);
    a.keep = true;
    a.sec.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  }
  function move(d) {
    const a = current || acts[0];
    const i = acts.indexOf(a);
    if (d > 0) {
      if (a.step < a.steps - 1) setStep(a, a.step + 1);
      else if (i < acts.length - 1) goAct(acts[i + 1], 0);
    } else if (a.step > 0) setStep(a, a.step - 1);
    else if (i > 0) goAct(acts[i - 1], acts[i - 1].steps - 1);
    else UI.go('index.html');
  }

  addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
    if (box.classList.contains('open')) { if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); box.classList.remove('open'); } return; }
    if (e.key === 'l' || e.key === 'L') { UI.lyrics.toggle(); return; }
    if (UI.lyrics.isOpen()) return;
    if (e.key === 'Escape') { setNotes(false); setTl(false); return; }
    if (e.key === 'n' || e.key === 'N') { setNotes(!notes.classList.contains('open')); return; }
    if (e.key === 't' || e.key === 'T') { setTl(!tl.classList.contains('open')); return; }
    if (tl.classList.contains('open')) return;
    const fwd = ['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && !e.shiftKey);
    const back = ['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key) || (e.key === ' ' && e.shiftKey);
    if (!fwd && !back) return;
    e.preventDefault();
    move(fwd ? 1 : -1);
  });

  // open at the act named in the address, if any. The address is read once,
  // now: the observer rewrites it as acts come into view, and on a slow load
  // it would already say #P1 by the time the load event re-checks it.
  const hashId = () => decodeURIComponent(location.hash.slice(1));
  const wanted = hashId();
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  function jump(id) {
    const a = acts.find((x) => x.id === id || (x.page && x.page.id === id));
    if (a) { a.sec.scrollIntoView({ behavior: 'auto' }); setCurrent(a); }
    else if (!current) setCurrent(acts[0]);
    wakeSpec();
  }
  let moved = false;
  ['wheel', 'keydown', 'touchstart', 'pointerdown'].forEach((t) => addEventListener(t, () => { moved = true; }, { once: true, passive: true }));
  jump(wanted);
  // fonts and pictures can shift things while loading: land again unless the reader has moved on
  addEventListener('load', () => { if (!moved) jump(wanted); }, { once: true });
  addEventListener('hashchange', () => jump(hashId()));
  html.classList.add('is-loaded');
  try {
    if (sessionStorage.getItem('warp')) {
      sessionStorage.removeItem('warp');
      if (!reduced) {
        const w = el('div', 'warp-in', '<i></i><i></i><i></i>');
        document.body.append(w);
        html.classList.add('warping');
        setTimeout(() => { w.remove(); html.classList.remove('warping'); }, 1700);
      }
    }
  } catch (e) { /* storage off: no arrival */ }
})();
