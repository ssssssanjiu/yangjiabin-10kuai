/*
  A field of particles behind the deck, in 3D. At a chapter divider the points
  gather into a record (a tilted, spinning disc of grooves) around the chapter
  number; at a module's opening they write its number (01, 02 …) from left to
  right, a little deep in 3D and swaying; under a page they lie down as a slow
  sound wave along the bottom of the screen; at the close they round into a
  globe. A step sends a ripple through the wave, and the pointer pushes the
  points aside as it passes. One canvas, about 1,800 points; it pauses while
  the tab is hidden and holds still when the viewer asks for reduced motion.

  Field.to(kind, view, opts) moves the points to a formation; view = { x, y, s,
  tilt } in CSS pixels (centre, scale) and radians; opts.text is the glyph to
  write. Field.pulse() starts a ripple.
*/
(function () {
  const N = 2600;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.createElement('canvas');
  canvas.className = 'field';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0;
  function size() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    W = innerWidth;
    H = innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    wake();
  }

  const rnd = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
  const pts = Array.from({ length: N }, (_, i) => ({ x: 0, y: 0, z: 0, fx: 0, fy: 0, fz: 0, tx: 0, ty: 0, tz: 0, lag: rnd(i, 1) * 0.35, hot: rnd(i, 2) < 0.055, r: rnd(i, 3) }));

  // formations in a unit space, x and z across, y up
  const COLS = 100;
  const ROWS = Math.ceil(N / COLS);
  const SHAPES = {
    record(i) {
      const groove = i % 11;
      const a = (i / N) * Math.PI * 2 * 29 + groove * 0.7;
      const rr = groove === 10 ? 1.02 : 0.3 + groove * 0.068 + (pts[i].r - 0.5) * 0.018;
      return [Math.cos(a) * rr, (pts[i].r - 0.5) * 0.03, Math.sin(a) * rr];
    },
    wave(i) {
      const cx = i % COLS, cz = Math.floor(i / COLS);
      return [(cx / (COLS - 1)) * 2 - 1 + (pts[i].r - 0.5) * 0.008, 0, (cz / (ROWS - 1)) * 2 - 1];
    },
    globe(i) {
      if (i % 7 === 0) {
        const a = (i / N) * Math.PI * 2 * 7 + pts[i].r * 0.3;
        const rr = 1.38 + (pts[i].r - 0.5) * 0.16;
        return [Math.cos(a) * rr, (pts[i].r - 0.5) * 0.025, Math.sin(a) * rr];
      }
      const k = i + 0.5;
      const phi = Math.acos(1 - (2 * k) / N);
      const th = Math.PI * (1 + Math.sqrt(5)) * k;
      return [Math.cos(th) * Math.sin(phi), Math.cos(phi), Math.sin(th) * Math.sin(phi)];
    }
  };
  // w is how heavy the points look: light while they lie spread out as a
  // field, full when they gather into a shape (record, globe, glyph)
  const LOOK = {
    record: { spin: 0.26, amp: 0, alpha: 0.62, sway: 0, w: 1.05 },
    wave: { spin: 0, amp: 0.05, alpha: 0.42, sway: 0, w: 0.22 },
    globe: { spin: 0.2, amp: 0, alpha: 0.66, sway: 0, w: 1.15 },
    glyph: { spin: 0, amp: 0, alpha: 0.78, sway: 0.32, w: 1.05 }
  };

  // a glyph as points: drawn once on a small canvas, its inked pixels sampled,
  // centred in a unit space and given a little depth
  const glyphs = {};
  function glyphPoints(text) {
    if (glyphs[text]) return glyphs[text];
    const c = document.createElement('canvas');
    const S = 260;
    c.width = S * Math.max(1, text.length) * 0.75 + 40;
    c.height = S;
    const g = c.getContext('2d');
    g.fillStyle = '#000';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = /[\u4e00-\u9fa5]/.test(text) ? `700 ${S * 0.8}px 'Noto Serif SC', serif` : `500 ${S * 0.9}px 'Instrument Sans', 'Helvetica Neue', Arial, sans-serif`;
    g.fillText(text, c.width / 2, S * 0.53);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    const on = [];
    for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) if (d[(y * c.width + x) * 4 + 3] > 120) on.push(x, y);
    const n = on.length / 2;
    const sc = 2 / c.height;
    const out = [];
    for (let i = 0; i < N; i++) {
      const k = Math.floor(rnd(i, 7) * n) * 2;
      out.push([(on[k] - c.width / 2 + (rnd(i, 8) - 0.5) * 2) * sc, -(on[k + 1] - c.height / 2) * sc, (rnd(i, 9) - 0.5) * 0.16]);
    }
    if (n) glyphs[text] = out;
    return out;
  }

  let kind = 'wave';
  let view = { x: 0, y: 0, s: 1, tilt: 1.2 };
  let goal = { x: 0, y: 0, s: 1, tilt: 1.2 };
  let look = { ...LOOK.wave };
  let morphAt = -1e9;
  let pulseAt = -1e9;
  let energy = 0;
  let spin = 0;
  let last = 0;
  let raf = 0;
  const MORPH = 1500;

  function to(next, v, opts = {}) {
    const glyph = next === 'glyph' ? glyphPoints(opts.text || '') : null;
    if (next === 'glyph' && !glyph.length) next = 'record';
    const shape = glyph ? (i) => glyph[i] : SHAPES[next] || SHAPES.wave;
    pts.forEach((p, i) => {
      p.fx = p.x; p.fy = p.y; p.fz = p.z;
      [p.tx, p.ty, p.tz] = shape(i);
      // a glyph is written from left to right; other shapes gather at random
      p.lag = glyph ? 0.05 + (p.tx + 1.4) * 0.16 + p.r * 0.08 : rnd(i, 1) * 0.35;
    });
    kind = next;
    goal = Object.assign({}, goal, v);
    morphAt = performance.now();
    if (reduced) { view = { ...goal }; look = { ...LOOK[kind] }; }
    wake();
  }
  function pulse() { pulseAt = performance.now(); wake(); }
  // how loud the song is now, 0 to 1: the points swell, brighten and ripple with it
  function level(v) { const was = energy; energy = Math.max(0, Math.min(1, v || 0)); if (energy > 0.01 || was > 0.01) wake(); }

  const ease = (x) => (x >= 1 ? 1 : 1 - Math.pow(1 - x, 3));
  function draw(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    const k = reduced ? 1 : 1 - Math.pow(0.0025, dt);
    for (const key of ['x', 'y', 's', 'tilt']) view[key] += (goal[key] - view[key]) * k;
    const L = LOOK[kind];
    for (const key of ['spin', 'amp', 'alpha', 'sway', 'w']) look[key] += (L[key] - look[key]) * k;
    const w = look.w;
    if (!reduced) spin += look.spin * dt;
    const turn = spin + (reduced ? 0 : look.sway * Math.sin(now / 1000 * 0.55));

    ctx.clearRect(0, 0, W, H);
    const t = reduced ? 0 : now / 1000;
    const since = (now - pulseAt) / 1000;
    const ca = Math.cos(turn), sa = Math.sin(turn);
    const ct = Math.cos(view.tilt), st = Math.sin(view.tilt);
    const persp = 3.2;
    let moving = false;
    const hot = [];
    ctx.fillStyle = '#111';
    for (let i = 0; i < N; i++) {
      const p = pts[i];
      const m = reduced ? 1 : ease(Math.max(0, Math.min(1, (now - morphAt) / MORPH - p.lag)));
      if (m < 1) moving = true;
      p.x = p.fx + (p.tx - p.fx) * m;
      p.y = p.fy + (p.ty - p.fy) * m;
      p.z = p.fz + (p.tz - p.fz) * m;
      let y = p.y;
      const amp = look.amp + energy * 0.09;
      if (amp > 0.001 || since < 2.6) {
        y += amp * Math.sin(p.x * 3.1 + t * (0.9 + energy * 2.4)) * Math.cos(p.z * 2.3 + t * 0.6);
        if (since < 2.6) {
          const d = Math.hypot(p.x, p.z) - since * 1.3;
          y += (0.09 + energy * 0.08) * Math.exp(-d * d * 26) * (1 - since / 2.6);
        }
      }
      // spin about y, then tilt about x, then perspective
      const x1 = p.x * ca - p.z * sa;
      const z1 = p.x * sa + p.z * ca;
      const y2 = y * ct - z1 * st;
      const z2 = y * st + z1 * ct;
      const s = persp / (persp + z2);
      let X = view.x + x1 * view.s * s;
      let Y = view.y - y2 * view.s * s;
      // the pointer parts the points as it passes
      if (mouse.on) {
        const dx = X - mouse.x, dy = Y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 14400) { const d = Math.sqrt(d2) || 1, f = (1 - d / 120) * 26; X += (dx / d) * f; Y += (dy / d) * f; }
      }
      if (X < -4 || X > W + 4 || Y < -4 || Y > H + 4) continue;
      const tw = p.r < 0.3 ? 0.55 + 0.45 * Math.sin(t * 2.4 + i) : 1;
      const a = Math.min(1, look.alpha * tw * (1 + energy * 0.7) * Math.max(0.15, Math.min(1, (s - 0.55) * 1.6)));
      const r = (1.05 + 0.65 * w) * s * (1 + energy * (0.5 + 0.6 * w));
      if (p.hot) { hot.push(X, Y, r * (1.25 + 0.95 * w), a); continue; }
      ctx.globalAlpha = a;
      ctx.fillRect(X - r / 2, Y - r / 2, r, r);
    }
    ctx.strokeStyle = '#b4282e';
    ctx.lineWidth = 0.6;
    const reach = 9000 * (1 + energy) * w * w;
    for (let j = 0; j < hot.length; j += 4) {
      for (let k = j + 4; k < hot.length; k += 4) {
        const dx = hot[k] - hot[j], dy = hot[k + 1] - hot[j + 1], d2 = dx * dx + dy * dy;
        if (d2 > reach) continue;
        ctx.globalAlpha = (1 - d2 / reach) * 0.3 * w * Math.min(1, hot[j + 3] * 2);
        ctx.beginPath();
        ctx.moveTo(hot[j], hot[j + 1]);
        ctx.lineTo(hot[k], hot[k + 1]);
        ctx.stroke();
      }
    }
    ctx.fillStyle = '#b4282e';
    for (let j = 0; j < hot.length; j += 4) {
      const al = Math.min(1, hot[j + 3] * 2.2);
      if (w > 0.4) {
        ctx.globalAlpha = al * 0.14 * Math.min(1, (w - 0.4) * 1.6);
        ctx.beginPath();
        ctx.arc(hot[j], hot[j + 1], hot[j + 2] * (1.6 + energy * 1.4), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = al * (0.4 + 0.6 * Math.min(1, w));
      ctx.beginPath();
      ctx.arc(hot[j], hot[j + 1], hot[j + 2] / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const still = reduced || (!moving && energy < 0.01 && look.spin < 0.001 && look.amp < 0.001 && look.sway < 0.001 && since > 2.6 && !mouse.on);
    if (!still && !document.hidden) raf = requestAnimationFrame(draw);
  }
  function wake() { if (!raf && !document.hidden) { last = 0; raf = requestAnimationFrame(draw); } }
  const mouse = { x: 0, y: 0, on: false };
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true; wake(); }, { passive: true });
  document.addEventListener('pointerleave', () => { mouse.on = false; });
  addEventListener('blur', () => { mouse.on = false; });
  document.addEventListener('visibilitychange', wake);
  addEventListener('resize', size);
  size();
  window.Field = { to, pulse, level };
})();
