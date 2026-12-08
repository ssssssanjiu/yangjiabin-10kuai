/*
  Canvas faces for the proposal pages. Each page without a photo gets a painted
  poster: a colour field from the song's world (the moon over 湘西 at night,
  Miao embroidery red, the hills, the stove fire, silver), a scene drawn from
  what that page proposes (SCENES below; pages without one get a quiet motif)
  and an embroidered band. The code, title and time are written on the back
  (canvas3d.js), as on the template; the front carries the picture and at most
  a short handwritten tag inside it. Brush texture and grain go on top, and the result is handed
  out as a blob: URL. Pages with an `image` field
  use that image instead.
*/
(function () {
  const TAU = Math.PI * 2;
  const cache = new Map();
  let queue = Promise.resolve();

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const rgba = (h, a) => { const c = hex(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };

  function rad(ctx, x0, y0, r0, x1, y1, r1, stops) {
    const g = ctx.createRadialGradient(x0, y0, r0, x1, y1, r1);
    stops.forEach((s) => g.addColorStop(s[0], s[1]));
    return g;
  }
  function circle(ctx, x, y, r, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  function soft(ctx, x, y, r, color, a = 1) {
    circle(ctx, x, y, r, rad(ctx, x, y, 0, x, y, r, [[0, rgba(color, a)], [1, rgba(color, 0)]]));
  }

  // Short curved strokes, the basic "brush mark".
  function dabs(ctx, R, o) {
    ctx.lineCap = 'round';
    for (let i = 0; i < o.n; i++) {
      const px = o.x + R() * o.w;
      const py = o.y + R() * o.h;
      const a = (o.angle || 0) + (R() - 0.5) * (o.jitter == null ? 0.3 : o.jitter);
      const l = o.len * (0.5 + R());
      ctx.strokeStyle = typeof o.color === 'function' ? o.color(px, py, R) : o.color;
      ctx.globalAlpha = o.alpha * (0.4 + R() * 0.6);
      ctx.lineWidth = o.width * (0.5 + R());
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.quadraticCurveTo(
        px + Math.cos(a) * l * 0.5 + (R() - 0.5) * o.width,
        py + Math.sin(a) * l * 0.5 + (R() - 0.5) * o.width,
        px + Math.cos(a) * l,
        py + Math.sin(a) * l
      );
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // bg / bg2 / alt: the colour field; ink: lettering; mark: the motif.
  const PALETTES = [
    { bg: '#1d1f2b', bg2: '#2b2e40', alt: '#3b3550', ink: '#f1ece2', mark: '#cfc9bd' }, // indigo black, silver
    { bg: '#9e2f27', bg2: '#b43b2f', alt: '#76231d', ink: '#f7efe1', mark: '#e3b24f' }, // embroidery red, gold
    { bg: '#ebe3d1', bg2: '#e0d3ba', alt: '#d5c6a8', ink: '#1d1f2b', mark: '#a8352b' }, // paper, red
    { bg: '#2d5a48', bg2: '#386b56', alt: '#22473a', ink: '#f3eee2', mark: '#e3b24f' }, // green, gold
    { bg: '#6d93b4', bg2: '#7ea2c1', alt: '#5a7ea0', ink: '#10233a', mark: '#f3efe6' }, // poster blue, white
    { bg: '#d9a640', bg2: '#e4b757', alt: '#c38e2b', ink: '#1d1f2b', mark: '#9e2f27' }, // gold, red
    { bg: '#dcd9d2', bg2: '#e7e4dd', alt: '#c9c5bc', ink: '#1d1f2b', mark: '#8e8a82' }, // silver
    { bg: '#3a393f', bg2: '#47464d', alt: '#2e2d33', ink: '#ece8df', mark: '#d9a640' }, // graphite, gold
    { bg: '#33494f', bg2: '#3e5a61', alt: '#273a3f', ink: '#efe9dd', mark: '#d9d3c4' }, // 湘西 hills, mist
    { bg: '#b0612a', bg2: '#c2733a', alt: '#8c4a1e', ink: '#fbf3e4', mark: '#f4c86e' }, // stove fire
    { bg: '#20264a', bg2: '#2c335c', alt: '#171b38', ink: '#efe9dd', mark: '#efe3c2' }  // night sky, moon
  ];
  const EMBROIDERY = ['#b8352b', '#e3b24f', '#2f6b52', '#d8d3c8'];

  // An embroidered strip: zigzag of coloured triangles between two gold threads.
  function band(ctx, y, w, hb) {
    ctx.fillStyle = '#15161d';
    ctx.fillRect(0, y, w, hb);
    const n = Math.max(8, Math.round(w / (hb * 0.95)));
    const step = w / n;
    for (let i = 0; i < n; i++) {
      const x = i * step;
      ctx.fillStyle = EMBROIDERY[i % EMBROIDERY.length];
      ctx.beginPath();
      ctx.moveTo(x + step * 0.08, y + hb * 0.78);
      ctx.lineTo(x + step * 0.5, y + hb * 0.24);
      ctx.lineTo(x + step * 0.92, y + hb * 0.78);
      ctx.fill();
      ctx.fillStyle = '#15161d';
      ctx.beginPath();
      ctx.moveTo(x + step * 0.36, y + hb * 0.66);
      ctx.lineTo(x + step * 0.5, y + hb * 0.47);
      ctx.lineTo(x + step * 0.64, y + hb * 0.66);
      ctx.fill();
    }
    ctx.fillStyle = '#e3b24f';
    ctx.fillRect(0, y + hb * 0.07, w, Math.max(1, hb * 0.05));
    ctx.fillRect(0, y + hb * 0.88, w, Math.max(1, hb * 0.05));
  }

  const motifs = {
    // A pale moon with a halo, high on the right.
    moon(ctx, w, h, R, P) {
      const m = Math.min(w, h), x = w * (0.7 + R() * 0.1), y = h * (0.22 + R() * 0.08), r = m * 0.15;
      soft(ctx, x, y, r * 3.2, P.mark, 0.16);
      circle(ctx, x, y, r, rgba(P.mark, 0.9));
      dabs(ctx, R, { x: x - r, y: y - r, w: r * 2, h: r * 2, n: 70, len: r * 0.4, width: r * 0.06, color: P.bg, alpha: 0.12, jitter: 1.5 });
    },
    // Layered hills behind the title.
    ridges(ctx, w, h, R, P) {
      const base = h * 0.94;
      [[0.5, P.alt, 0.55], [0.62, P.bg2, 0.6], [0.74, P.alt, 0.8]].forEach(([top, col, a], k) => {
        const ph = R() * TAU, f1 = 2 + R() * 2, f2 = 5 + R() * 4;
        ctx.fillStyle = rgba(col, a);
        ctx.beginPath();
        ctx.moveTo(0, base);
        for (let x = 0; x <= w + 8; x += 8) {
          const u = x / w;
          const y = h * top + Math.sin(u * f1 + ph) * h * 0.05 + Math.sin(u * f2 + ph * 2) * h * 0.018 + k * h * 0.02;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, base);
        ctx.fill();
      });
    },
    // The silver-studded sash across the top right corner.
    sash(ctx, w, h, R) {
      const m = Math.min(w, h), bw = m * 0.13;
      const x0 = w * 0.6, y0 = -bw, x1 = w + bw, y1 = h * 0.5;
      const ang = Math.atan2(y1 - y0, x1 - x0), len = Math.hypot(x1 - x0, y1 - y0);
      ctx.save();
      ctx.translate(x0, y0);
      ctx.rotate(ang);
      ctx.fillStyle = '#9e2f27';
      ctx.fillRect(0, -bw / 2 - bw * 0.08, len, bw * 1.16);
      ctx.fillStyle = '#17181f';
      ctx.fillRect(0, -bw / 2, len, bw);
      for (let d = bw * 0.6; d < len; d += bw * 0.62) {
        const big = Math.round(d / (bw * 0.62)) % 2 === 0;
        const r = bw * (big ? 0.3 : 0.2);
        const y = big ? 0 : (R() < 0.5 ? -1 : 1) * bw * 0.22;
        circle(ctx, d, y, r, '#d9d5cc');
        circle(ctx, d - r * 0.25, y - r * 0.25, r * 0.45, 'rgba(255,255,255,.35)');
      }
      ctx.restore();
    },
    // A village stage: valance with scallops, a drape on the right, lanterns.
    stage(ctx, w, h, R, P) {
      const m = Math.min(w, h), vh = h * 0.07;
      ctx.fillStyle = '#7d1f1a';
      ctx.beginPath();
      ctx.moveTo(w, 0);
      ctx.bezierCurveTo(w * 0.86, h * 0.18, w * 0.84, h * 0.46, w * 0.9, h * 0.66);
      ctx.lineTo(w, h * 0.68);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.25)';
      ctx.lineWidth = m * 0.006;
      for (let k = 1; k < 4; k++) {
        ctx.beginPath();
        ctx.moveTo(w - k * w * 0.025, 0);
        ctx.quadraticCurveTo(w * (0.9 - k * 0.012), h * 0.36, w * (0.93 - k * 0.006), h * 0.66);
        ctx.stroke();
      }
      ctx.fillStyle = '#9e2f27';
      ctx.fillRect(w * 0.42, 0, w * 0.58, vh);
      const n = 7, sw = (w * 0.58) / n;
      for (let i = 0; i < n; i++) {
        ctx.beginPath();
        ctx.arc(w * 0.42 + sw * (i + 0.5), vh, sw / 2, 0, Math.PI);
        ctx.fill();
      }
      ctx.fillStyle = '#e3b24f';
      ctx.fillRect(w * 0.42, vh * 0.2, w * 0.58, Math.max(1, m * 0.006));
      for (let i = 0; i < 4; i++) {
        const x = w * (0.52 + i * 0.1), y = vh + sw * 0.5 + h * (0.05 + (i % 2) * 0.03);
        ctx.strokeStyle = 'rgba(0,0,0,.4)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, vh + sw * 0.4);
        ctx.lineTo(x, y - m * 0.03);
        ctx.stroke();
        soft(ctx, x, y, m * 0.09, '#f4b24a', 0.35);
        ctx.fillStyle = '#d8452f';
        ctx.beginPath();
        ctx.ellipse(x, y, m * 0.028, m * 0.036, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#f4c86e';
        ctx.fillRect(x - m * 0.02, y - m * 0.04, m * 0.04, m * 0.008);
        ctx.fillRect(x - m * 0.02, y + m * 0.032, m * 0.04, m * 0.008);
      }
    },
    // Warm glow rising from the bottom right, with sparks: the stove fire.
    fire(ctx, w, h, R, P) {
      const m = Math.min(w, h), x = w * 0.78, y = h * 0.86;
      soft(ctx, x, y, m * 0.75, '#ffb347', 0.4);
      soft(ctx, x, y, m * 0.42, '#ffd27a', 0.5);
      soft(ctx, x, y + m * 0.05, m * 0.2, '#fff0c2', 0.55);
      for (let i = 0; i < 40; i++) {
        const t = R();
        const px = x + (R() - 0.5) * m * 0.7 * (0.4 + t);
        const py = y - t * h * 0.7;
        circle(ctx, px, py, m * (0.003 + R() * 0.007), `rgba(255,${190 + Math.round(R() * 50)},110,${(0.85 - t * 0.6).toFixed(2)})`);
      }
    },
    // The sung digits of the chant, 5 6 5 6, large and faint.
    notes(ctx, w, h, R, P) {
      const m = Math.min(w, h), size = m * 0.3;
      ctx.save();
      ctx.fillStyle = rgba(P.mark, 0.28);
      ctx.font = `${size.toFixed(0)}px "Reenie Beanie", "Long Cang", cursive`;
      ctx.translate(w * 0.5, h * 0.36);
      ctx.rotate(-0.06);
      ['5', '6', '5', '6'].forEach((d, i) => ctx.fillText(d, i * size * 0.42, (i % 2 ? -1 : 1) * size * 0.12));
      ctx.restore();
      ctx.strokeStyle = rgba(P.mark, 0.25);
      ctx.lineWidth = Math.max(1, m * 0.004);
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        for (let x = w * 0.42; x <= w * 0.96; x += 6) {
          const y = h * (0.42 + k * 0.035) + Math.sin(x / w * 9 + k) * h * 0.012;
          if (x === w * 0.42) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    },
    // Ruled lines, as in a ledger: the pages about plans, money and tables.
    lines(ctx, w, h, R, P) {
      ctx.strokeStyle = rgba(P.ink, 0.16);
      ctx.lineCap = 'round';
      const left = w * 0.46, right = w * 0.92;
      for (let y = h * 0.14; y < h * 0.56; y += h * 0.055) {
        ctx.lineWidth = Math.max(1, Math.min(w, h) * 0.004);
        ctx.beginPath();
        ctx.moveTo(left + R() * w * 0.04, y + (R() - 0.5) * 3);
        ctx.quadraticCurveTo((left + right) / 2, y + (R() - 0.5) * 6, right - R() * w * 0.05, y + (R() - 0.5) * 3);
        ctx.stroke();
      }
      circle(ctx, w * 0.86, h * 0.2, Math.min(w, h) * 0.05, rgba(P.mark, 0.85));
    }
  };

  // Chinese lines break after a comma or colon first. A part that is still too
  // wide is cut into equal pieces (no lone last character), never starting a
  // line with closing punctuation.
  const NO_START = '，。、：；！？）》」』,.:;!?)';
  function wrap(ctx, text, maxW) {
    const segs = text.split(/(?<=[，：])/);
    const lines = [];
    segs.forEach((seg) => {
      const chars = [...seg];
      const k = Math.ceil(ctx.measureText(seg).width / maxW);
      if (k <= 1) { lines.push(seg); return; }
      const per = Math.ceil(chars.length / k);
      let line = '';
      chars.forEach((ch, i) => {
        if (line && i % per === 0 && !NO_START.includes(ch)) { lines.push(line); line = ''; }
        line += ch;
      });
      if (line) lines.push(line);
    });
    return lines;
  }
  const fits = (ctx, lines, maxW) => lines.every((l) => ctx.measureText(l).width <= maxW);

  const HAND = '"Long Cang", "Reenie Beanie", cursive';
  const LATIN_HAND = '"Reenie Beanie", "Long Cang", cursive';
  const SANS = '"Instrument Sans", "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", sans-serif';

  // ---------- one scene per page, drawn from what the page proposes ----------
  // Each canvas on the home stack shows its page's content as a picture: the
  // things the page talks about (a record, a house, six people, thirteen
  // weeks…), and one handwritten tag in the painting, the way a painted label
  // sits in a still life. Every number here is one the proposal itself states.
  const INK = '#15161d', PAPER = '#f3ecdc', GOLD = '#e3b24f', RED = '#b8352b';

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  // A paper label with a strip of tape, the handwriting slightly tilted.
  function tag(ctx, text, x, y, fs, rot, o = {}) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    ctx.font = `${fs.toFixed(1)}px ${HAND}`;
    const tw = ctx.measureText(text).width, pw = tw + fs * 1.1, ph = fs * 1.55;
    ctx.fillStyle = 'rgba(0,0,0,.28)';
    rr(ctx, -pw / 2 + fs * 0.08, -ph / 2 + fs * 0.12, pw, ph, fs * 0.08);
    ctx.fill();
    ctx.fillStyle = o.paper || PAPER;
    rr(ctx, -pw / 2, -ph / 2, pw, ph, fs * 0.08);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.45)';
    ctx.fillRect(-fs * 0.7, -ph / 2 - fs * 0.22, fs * 1.4, fs * 0.42);
    ctx.fillStyle = o.ink || INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, fs * 0.06);
    ctx.restore();
  }
  // Handwriting straight on the painting.
  function hand(ctx, text, x, y, fs, color, o = {}) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(o.rot || 0);
    ctx.font = `${fs.toFixed(1)}px ${o.latin ? LATIN_HAND : HAND}`;
    ctx.fillStyle = color;
    ctx.globalAlpha = o.alpha == null ? 1 : o.alpha;
    ctx.textAlign = o.align || 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }
  // A person: head and shoulders, painted flat.
  function person(ctx, x, y, s, color) {
    ctx.fillStyle = color;
    circle(ctx, x, y - s * 0.62, s * 0.2, color);
    ctx.beginPath();
    ctx.moveTo(x - s * 0.36, y + s * 0.3);
    ctx.quadraticCurveTo(x - s * 0.36, y - s * 0.36, x, y - s * 0.38);
    ctx.quadraticCurveTo(x + s * 0.36, y - s * 0.36, x + s * 0.36, y + s * 0.3);
    ctx.closePath();
    ctx.fill();
  }
  function mic(ctx, x, y, s, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = s * 0.05;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + s);
    ctx.moveTo(x - s * 0.22, y + s);
    ctx.lineTo(x + s * 0.22, y + s);
    ctx.stroke();
    ctx.fillStyle = color;
    rr(ctx, x - s * 0.08, y - s * 0.26, s * 0.16, s * 0.3, s * 0.08);
    ctx.fill();
  }
  function record(ctx, x, y, r, label) {
    circle(ctx, x, y, r, '#121218');
    ctx.strokeStyle = 'rgba(255,255,255,.08)';
    ctx.lineWidth = Math.max(1, r * 0.012);
    for (let k = 0.42; k < 0.97; k += 0.06) { ctx.beginPath(); ctx.arc(x, y, r * k, 0, TAU); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,.22)';
    ctx.lineWidth = r * 0.05;
    ctx.beginPath(); ctx.arc(x, y, r * 0.78, -2.4, -1.7); ctx.stroke();
    circle(ctx, x, y, r * 0.34, label || RED);
    circle(ctx, x, y, r * 0.04, '#0d0d10');
  }
  function coin(ctx, x, y, r) {
    circle(ctx, x + r * 0.12, y + r * 0.14, r, 'rgba(0,0,0,.25)');
    circle(ctx, x, y, r, '#d9a640');
    circle(ctx, x, y, r * 0.74, '#e8bd5c');
    circle(ctx, x - r * 0.3, y - r * 0.3, r * 0.22, 'rgba(255,255,255,.35)');
  }
  function lantern(ctx, x, y, s, lit) {
    if (lit) soft(ctx, x, y, s * 2.6, '#f4b24a', 0.42);
    ctx.fillStyle = lit ? '#d8452f' : 'rgba(216,69,47,.35)';
    ctx.beginPath();
    ctx.ellipse(x, y, s * 0.62, s * 0.8, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = lit ? '#f4c86e' : 'rgba(244,200,110,.4)';
    ctx.fillRect(x - s * 0.44, y - s * 0.9, s * 0.88, s * 0.16);
    ctx.fillRect(x - s * 0.44, y + s * 0.74, s * 0.88, s * 0.16);
  }
  function house(ctx, x, y, s, wall, roof, glow) {
    ctx.fillStyle = wall;
    ctx.fillRect(x - s * 0.5, y - s * 0.55, s, s * 0.55);
    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.66, y - s * 0.5);
    ctx.lineTo(x, y - s * 0.98);
    ctx.lineTo(x + s * 0.66, y - s * 0.5);
    ctx.closePath();
    ctx.fill();
    if (glow) {
      soft(ctx, x, y - s * 0.3, s * 0.7, '#ffcf7a', 0.35);
      ctx.fillStyle = '#ffd98e';
      ctx.fillRect(x - s * 0.16, y - s * 0.42, s * 0.32, s * 0.24);
    }
  }
  function arrow(ctx, x0, y0, x1, y1, color, wd, bend = 0) {
    const mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend;
    ctx.strokeStyle = color;
    ctx.lineWidth = wd;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(mx, my, x1, y1);
    ctx.stroke();
    const a = Math.atan2(y1 - my, x1 - mx), hl = wd * 4.5;
    ctx.beginPath();
    ctx.moveTo(x1 - Math.cos(a - 0.45) * hl, y1 - Math.sin(a - 0.45) * hl);
    ctx.lineTo(x1, y1);
    ctx.lineTo(x1 - Math.cos(a + 0.45) * hl, y1 - Math.sin(a + 0.45) * hl);
    ctx.stroke();
  }
  function stars(ctx, R, w, h, n, top) {
    for (let i = 0; i < n; i++) circle(ctx, R() * w, R() * h * top, Math.max(0.8, R() * 2.2), `rgba(255,248,225,${(0.25 + R() * 0.6).toFixed(2)})`);
  }

  const SCENES = {
    // Why: connect the work, the singer and the live room.
    P2: { words: '作品歌手现场让被听见', draw(ctx, w, h, R, P, m) {
      stars(ctx, R, w, h, 120, 0.8);
      const A = [w * 0.2, h * 0.52], B = [w * 0.5, h * 0.3], C = [w * 0.8, h * 0.52];
      ctx.setLineDash([m * 0.012, m * 0.014]);
      [[A, B], [B, C], [A, C]].forEach(([p, q]) => {
        ctx.strokeStyle = rgba(GOLD, 0.75); ctx.lineWidth = m * 0.006;
        ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo((p[0] + q[0]) / 2, Math.min(p[1], q[1]) - h * 0.06, q[0], q[1]); ctx.stroke();
      });
      ctx.setLineDash([]);
      for (let k = 1; k <= 3; k++) { ctx.strokeStyle = rgba('#efe3c2', 0.28 / k); ctx.lineWidth = m * 0.005; ctx.beginPath(); ctx.arc(A[0], A[1], m * (0.14 + k * 0.05), 0, TAU); ctx.stroke(); }
      record(ctx, A[0], A[1], m * 0.13);
      soft(ctx, B[0], B[1], m * 0.2, '#efe3c2', 0.35);
      person(ctx, B[0], B[1] + m * 0.06, m * 0.2, '#0f1124');
      mic(ctx, B[0] + m * 0.1, B[1] - m * 0.02, m * 0.13, '#0f1124');
      house(ctx, C[0], C[1] + m * 0.08, m * 0.2, '#2a2016', '#7d1f1a', true);
      lantern(ctx, C[0] - m * 0.15, C[1] - m * 0.12, m * 0.025, true);
      lantern(ctx, C[0] + m * 0.15, C[1] - m * 0.12, m * 0.025, true);
      hand(ctx, '作品', A[0], A[1] + m * 0.21, m * 0.06, P.ink);
      hand(ctx, '歌手', B[0], B[1] + m * 0.2, m * 0.06, P.ink);
      hand(ctx, '现场', C[0], C[1] + m * 0.21, m * 0.06, P.ink);
      tag(ctx, '让作品被听见', w * 0.5, h * 0.8, m * 0.05, -0.04);
    } },
    // The singer already has a stage: the small house where he sings.
    P3: { words: '大冰的小屋驻唱', draw(ctx, w, h, R, P, m) {
      stars(ctx, R, w, h, 90, 0.45);
      soft(ctx, w * 0.5, h * 0.6, m * 0.7, '#f4b24a', 0.18);
      const x = w * 0.5, base = h * 0.8, s = w * 0.72;
      ctx.fillStyle = '#2a2016';
      ctx.fillRect(x - s * 0.5, base - s * 0.62, s, s * 0.62);
      ctx.fillStyle = '#5c1712';
      ctx.beginPath(); ctx.moveTo(x - s * 0.62, base - s * 0.58); ctx.lineTo(x, base - s * 1.0); ctx.lineTo(x + s * 0.62, base - s * 0.58); ctx.closePath(); ctx.fill();
      const wx = x - s * 0.34, wy = base - s * 0.5, ww = s * 0.68, wh = s * 0.42;
      ctx.fillStyle = '#f2b860';
      ctx.fillRect(wx, wy, ww, wh);
      soft(ctx, x, wy + wh * 0.4, ww * 0.6, '#fff0c2', 0.55);
      person(ctx, x - ww * 0.1, wy + wh * 0.78, wh * 0.62, '#2a1a10');
      ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = wh * 0.05;
      ctx.beginPath(); ctx.ellipse(x - ww * 0.02, wy + wh * 0.82, wh * 0.16, wh * 0.09, -0.5, 0, TAU); ctx.stroke();
      mic(ctx, x + ww * 0.2, wy + wh * 0.42, wh * 0.58, '#2a1a10');
      ctx.strokeStyle = 'rgba(42,32,22,.9)'; ctx.lineWidth = m * 0.012;
      ctx.strokeRect(wx, wy, ww, wh);
      for (let i = 0; i < 9; i++) {
        const t = i / 8, lx = x - s * 0.6 + t * s * 1.2, ly = base - s * 0.62 - Math.sin(t * Math.PI) * s * 0.14 - s * 0.02;
        soft(ctx, lx, ly, m * 0.03, '#ffd27a', 0.6); circle(ctx, lx, ly, m * 0.008, '#fff0c2');
      }
      tag(ctx, '大冰的小屋', w * 0.5, h * 0.18, m * 0.075, 0.04);
    } },
    // A listener hears his own memory in the song: home, under the moon.
    P4: { words: '听见自己的回忆', draw(ctx, w, h, R, P, m) {
      const mx = w * 0.64, my = h * 0.36, r = m * 0.25;
      soft(ctx, mx, my, r * 2.4, P.mark, 0.2);
      circle(ctx, mx, my, r, rgba('#f0d79a', 0.95));
      dabs(ctx, R, { x: mx - r, y: my - r, w: r * 2, h: r * 2, n: 90, len: r * 0.3, width: r * 0.05, color: '#c99b4a', alpha: 0.18, jitter: 1.5 });
      ctx.save(); ctx.beginPath(); ctx.arc(mx, my, r * 0.98, 0, TAU); ctx.clip();
      ctx.fillStyle = rgba('#7a4a2a', 0.55);
      ctx.beginPath(); ctx.moveTo(mx - r, my + r * 0.6);
      for (let x = -1; x <= 1.01; x += 0.1) ctx.lineTo(mx + x * r, my + r * 0.45 + Math.sin(x * 3) * r * 0.08);
      ctx.lineTo(mx + r, my + r); ctx.lineTo(mx - r, my + r); ctx.fill();
      house(ctx, mx + r * 0.15, my + r * 0.5, r * 0.46, rgba('#5a3420', 0.75), rgba('#7d1f1a', 0.8), false);
      person(ctx, mx - r * 0.35, my + r * 0.62, r * 0.36, rgba('#5a3420', 0.7));
      ctx.restore();
      const px = w * 0.24, py = h * 0.7, s = m * 0.32;
      ctx.fillStyle = '#3d0f0c';
      ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, h * 0.78); ctx.quadraticCurveTo(w * 0.4, h * 0.7, w, h * 0.84); ctx.lineTo(w, h); ctx.fill();
      person(ctx, px, py, s, '#2a0a08');
      ctx.strokeStyle = '#e3b24f'; ctx.lineWidth = s * 0.05;
      ctx.beginPath(); ctx.arc(px, py - s * 0.62, s * 0.25, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      circle(ctx, px - s * 0.24, py - s * 0.58, s * 0.07, '#e3b24f'); circle(ctx, px + s * 0.24, py - s * 0.58, s * 0.07, '#e3b24f');
      for (let k = 1; k <= 3; k++) { ctx.strokeStyle = rgba('#f7efe1', 0.5 / k); ctx.lineWidth = m * 0.006; ctx.beginPath(); ctx.arc(px + s * 0.25, py - s * 0.58, s * 0.2 * k, -0.9, 0.2); ctx.stroke(); }
      tag(ctx, '听见自己的回忆', w * 0.3, h * 0.2, m * 0.06, -0.05);
    } },
    // Benchmark for keeping going, not for the one top post.
    P5: { words: '持续最高赞', draw(ctx, w, h, R, P, m) {
      const n = 22, x0 = w * 0.08, x1 = w * 0.92, base = h * 0.74, step = (x1 - x0) / n;
      for (let i = 0; i < n; i++) {
        const spike = i === 6;
        const v = spike ? 0.62 : 0.13 + (i > 9 ? 0.07 + 0.004 * i : 0.02 * R());
        const bx = x0 + i * step, bh = h * v;
        ctx.fillStyle = spike ? 'rgba(207,201,189,.28)' : i > 9 ? GOLD : 'rgba(207,201,189,.5)';
        ctx.fillRect(bx + step * 0.18, base - bh, step * 0.64, bh);
        if (spike) {
          ctx.strokeStyle = 'rgba(207,201,189,.6)'; ctx.lineWidth = m * 0.004;
          for (let y = base - bh; y < base; y += m * 0.02) { ctx.beginPath(); ctx.moveTo(bx + step * 0.18, y + m * 0.02); ctx.lineTo(bx + step * 0.82, y); ctx.stroke(); }
        }
      }
      ctx.strokeStyle = '#f1ece2'; ctx.lineWidth = m * 0.008;
      ctx.beginPath(); ctx.moveTo(x0, base); ctx.lineTo(x1, base); ctx.stroke();
      ctx.strokeStyle = '#f7efe1'; ctx.lineWidth = m * 0.01; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x0 + step * 10, base - h * 0.24);
      for (let i = 10; i < n; i++) ctx.lineTo(x0 + (i + 0.5) * step, base - h * (0.13 + 0.07 + 0.004 * i) - h * 0.05);
      ctx.stroke();
      hand(ctx, '最高赞？', x0 + step * 6.5, base - h * 0.68, m * 0.07, '#cfc9bd', { alpha: 0.85 });
      tag(ctx, '学会持续', x0 + step * 16, base - h * 0.4, m * 0.08, -0.05, { paper: GOLD });
    } },
    // The song: ten yuan, a mother, home, and the thread that ties them.
    P6: { words: '10块钱母亲故乡牵挂拾', draw(ctx, w, h, R, P, m) {
      const hx = w * 0.7, hy = h * 0.3;
      soft(ctx, hx, hy - m * 0.12, m * 0.26, '#f0d79a', 0.35);
      circle(ctx, w * 0.78, h * 0.12, m * 0.07, rgba('#f0d79a', 0.9));
      ctx.fillStyle = '#5b1814';
      ctx.beginPath(); ctx.moveTo(w * 0.35, hy + m * 0.02); ctx.quadraticCurveTo(hx, hy - m * 0.12, w * 1.05, hy + m * 0.05); ctx.lineTo(w, hy + m * 0.2); ctx.lineTo(w * 0.35, hy + m * 0.2); ctx.fill();
      house(ctx, hx, hy + m * 0.03, m * 0.22, '#2a1a10', '#15161d', true);
      ctx.save();
      const nx = w * 0.42, ny = h * 0.6, nw = w * 0.62, nh = nw * 0.48;
      ctx.translate(nx, ny); ctx.rotate(-0.12);
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(-nw / 2 + m * 0.012, -nh / 2 + m * 0.016, nw, nh);
      ctx.fillStyle = '#c9c2a2'; ctx.fillRect(-nw / 2, -nh / 2, nw, nh);
      ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.fillRect(-nw / 6, -nh / 2, 2, nh); ctx.fillRect(nw / 6, -nh / 2, 2, nh);
      ctx.strokeStyle = 'rgba(60,70,50,.55)'; ctx.lineWidth = m * 0.006; ctx.strokeRect(-nw / 2 + nh * 0.08, -nh / 2 + nh * 0.08, nw - nh * 0.16, nh - nh * 0.16);
      ctx.fillStyle = 'rgba(60,70,50,.25)'; circle(ctx, nw * 0.22, 0, nh * 0.26, 'rgba(60,70,50,.18)');
      ctx.restore();
      hand(ctx, '10', nx - nw * 0.2, ny - nh * 0.02, nh * 0.62, '#3c4632', { latin: true, rot: -0.12 });
      hand(ctx, '拾', nx + nw * 0.22, ny - nh * 0.06, nh * 0.34, '#3c4632', { rot: -0.12 });
      ctx.strokeStyle = RED; ctx.lineWidth = m * 0.008; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(nx + nw * 0.05, ny - nh * 0.5); ctx.bezierCurveTo(nx + nw * 0.1, h * 0.42, hx - m * 0.2, hy + m * 0.2, hx - m * 0.02, hy + m * 0.02); ctx.stroke();
      tag(ctx, '母亲 · 故乡 · 牵挂', w * 0.5, h * 0.84, m * 0.06, 0.03);
    } },
    // First, a listen and a look: the sound and the picture.
    P7: { words: '声音画面', draw(ctx, w, h, R, P, m) {
      const fx = w * 0.12, fy = h * 0.12, fw = w * 0.76, fh = fw * 9 / 16 * 0.82;
      ctx.fillStyle = '#0d0e14'; ctx.fillRect(fx - m * 0.03, fy - m * 0.03, fw + m * 0.06, fh + m * 0.06);
      for (let x = fx; x < fx + fw; x += m * 0.05) { ctx.fillStyle = '#cfc9bd'; ctx.fillRect(x, fy - m * 0.022, m * 0.022, m * 0.013); ctx.fillRect(x, fy + fh + m * 0.009, m * 0.022, m * 0.013); }
      const g = ctx.createLinearGradient(0, fy, 0, fy + fh); g.addColorStop(0, '#3b3550'); g.addColorStop(1, '#7d1f1a');
      ctx.fillStyle = g; ctx.fillRect(fx, fy, fw, fh);
      soft(ctx, fx + fw * 0.5, fy + fh * 0.45, fh * 0.6, '#ffd27a', 0.45);
      person(ctx, fx + fw * 0.5, fy + fh * 0.98, fh * 0.6, '#1a0d0a');
      circle(ctx, fx + fw * 0.5, fy + fh * 0.45, fh * 0.16, 'rgba(255,255,255,.82)');
      ctx.fillStyle = '#7d1f1a'; ctx.beginPath(); ctx.moveTo(fx + fw * 0.485, fy + fh * 0.38); ctx.lineTo(fx + fw * 0.485, fy + fh * 0.52); ctx.lineTo(fx + fw * 0.53, fy + fh * 0.45); ctx.fill();
      const wy = fy + fh + h * 0.14;
      for (let i = 0; i < 64; i++) {
        const x = fx + (i / 63) * fw, a = Math.abs(Math.sin(i * 0.37) * 0.6 + Math.sin(i * 0.11) * 0.4) * h * 0.08 + h * 0.008;
        ctx.fillStyle = i < 26 ? GOLD : 'rgba(207,201,189,.55)';
        ctx.fillRect(x - fw / 160, wy - a, fw / 80, a * 2);
      }
      hand(ctx, '声音', fx + fw * 0.08, wy - h * 0.13, m * 0.055, P.ink, { align: 'left' });
      tag(ctx, '先听，再看', w * 0.74, fy + fh + m * 0.075, m * 0.055, 0.05);
    } },
    // Three openings to test, two weeks, two posts each.
    P8: { words: '故事开头连续演唱简短互动首轮两周条', draw(ctx, w, h, R, P, m) {
      const pw = w * 0.17, ph = pw * 16 / 9, top = h * 0.16, gap = w * 0.08;
      const x0 = w / 2 - pw * 1.5 - gap;
      const labels = ['故事开头', '连续演唱', '简短互动'];
      for (let k = 0; k < 3; k++) {
        const x = x0 + k * (pw + gap), y = top + (k === 1 ? -h * 0.03 : 0);
        ctx.fillStyle = 'rgba(0,0,0,.3)'; rr(ctx, x + m * 0.012, y + m * 0.016, pw, ph, pw * 0.12); ctx.fill();
        ctx.fillStyle = '#121418'; rr(ctx, x, y, pw, ph, pw * 0.12); ctx.fill();
        const sx = x + pw * 0.06, sy = y + pw * 0.08, sw = pw * 0.88, sh = ph - pw * 0.16;
        ctx.fillStyle = ['#d9d3c4', '#7d1f1a', '#d9a640'][k]; rr(ctx, sx, sy, sw, sh, pw * 0.07); ctx.fill();
        const cx = sx + sw / 2, cy = sy + sh * 0.42;
        if (k === 0) { ctx.fillStyle = '#33494f'; for (let j = 0; j < 5; j++) ctx.fillRect(sx + sw * 0.16, sy + sh * (0.2 + j * 0.1), sw * (j === 4 ? 0.4 : 0.68), sh * 0.03); hand(ctx, '“', cx - sw * 0.24, sy + sh * 0.12, sw * 0.5, '#7d1f1a'); }
        if (k === 1) { soft(ctx, cx, cy, sw * 0.6, '#ffd27a', 0.5); person(ctx, cx, cy + sw * 0.4, sw * 0.6, '#1a0d0a'); mic(ctx, cx + sw * 0.22, cy - sw * 0.02, sw * 0.4, '#1a0d0a'); }
        if (k === 2) { ctx.fillStyle = '#fbf3e4'; rr(ctx, sx + sw * 0.1, sy + sh * 0.22, sw * 0.62, sh * 0.12, sw * 0.08); ctx.fill(); rr(ctx, sx + sw * 0.3, sy + sh * 0.4, sw * 0.6, sh * 0.12, sw * 0.08); ctx.fill(); ctx.fillStyle = '#9e2f27'; rr(ctx, sx + sw * 0.1, sy + sh * 0.58, sw * 0.5, sh * 0.12, sw * 0.08); ctx.fill(); }
        for (let j = 0; j < 2; j++) circle(ctx, x + pw * (0.38 + j * 0.24), y + ph + h * 0.05, m * 0.018, GOLD);
        hand(ctx, labels[k], x + pw / 2, y + ph + h * 0.13, m * 0.05, P.ink);
      }
      tag(ctx, '首轮两周 · 6 条', w * 0.2, h * 0.09, m * 0.05, -0.05);
    } },
    // Each channel has a job: find, know, go deeper, stay.
    P9: { words: '发现认识深入留存', draw(ctx, w, h, R, P, m) {
      const names = ['发现', '认识', '深入', '留存'];
      const cols = ['#5e7b80', '#4a666c', '#3b5359', '#d9a640'];
      for (let k = 0; k < 4; k++) {
        const y = h * (0.14 + k * 0.17), half = w * (0.42 - k * 0.08), cx = w / 2;
        ctx.fillStyle = cols[k];
        ctx.beginPath();
        ctx.moveTo(cx - half, y);
        for (let x = -half; x <= half; x += w * 0.02) ctx.lineTo(cx + x, y + Math.sin(x / w * 9 + k) * h * 0.012);
        ctx.lineTo(cx + half - w * 0.04, y + h * 0.15);
        ctx.lineTo(cx - half + w * 0.04, y + h * 0.15);
        ctx.closePath(); ctx.fill();
        hand(ctx, names[k], cx, y + h * 0.08, m * 0.065, k === 3 ? '#1d1f2b' : '#efe9dd');
      }
      for (let i = 0; i < 9; i++) circle(ctx, w * (0.16 + i * 0.03) + R() * 6, h * (0.1 + i * 0.075), m * 0.011, rgba('#efe3c2', 0.9 - i * 0.05));
      tag(ctx, '先把一个主阵地做稳', w * 0.62, h * 0.86, m * 0.045, -0.03);
    } },
    // Every income line: who pays, who gets it. No amounts.
    P11: { words: '谁付钱谁获得', draw(ctx, w, h, R, P, m) {
      const rows = [h * 0.3, h * 0.5, h * 0.7];
      rows.forEach((y, k) => {
        person(ctx, w * 0.14, y + m * 0.05, m * 0.13, '#5a2a10');
        person(ctx, w * 0.86, y + m * 0.05, m * 0.13, '#fbf3e4');
        ctx.setLineDash([m * 0.02, m * 0.016]);
        ctx.strokeStyle = rgba('#fbf3e4', 0.6); ctx.lineWidth = m * 0.008;
        ctx.beginPath(); ctx.moveTo(w * 0.22, y); ctx.lineTo(w * 0.78, y); ctx.stroke();
        ctx.setLineDash([]);
        for (let j = 0; j < 3; j++) coin(ctx, w * (0.32 + j * 0.16 + k * 0.03), y - m * 0.005, m * 0.035);
        arrow(ctx, w * 0.72, y, w * 0.78, y, '#fbf3e4', m * 0.008);
      });
      hand(ctx, '谁付钱', w * 0.14, h * 0.13, m * 0.06, '#fbf3e4');
      hand(ctx, '谁获得', w * 0.86, h * 0.13, m * 0.06, '#fbf3e4');
      tag(ctx, '分开记', w * 0.5, h * 0.83, m * 0.055, 0.04);
    } },
    // Reuse what the house already has; count the new spending apart.
    P12: { words: '复用新增另算', draw(ctx, w, h, R, P, m) {
      const base = h * 0.62, k = '#2a1a10';
      ctx.fillStyle = k;
      ctx.fillRect(w * 0.05, base - m * 0.16, m * 0.16, m * 0.022);
      ctx.fillRect(w * 0.07, base - m * 0.14, m * 0.016, m * 0.14); ctx.fillRect(w * 0.05 + m * 0.13, base - m * 0.14, m * 0.016, m * 0.14);
      mic(ctx, w * 0.3, base - m * 0.32, m * 0.32, k);
      ctx.fillStyle = k; rr(ctx, w * 0.4, base - m * 0.26, m * 0.18, m * 0.26, m * 0.02); ctx.fill();
      circle(ctx, w * 0.4 + m * 0.09, base - m * 0.17, m * 0.05, '#c38e2b'); circle(ctx, w * 0.4 + m * 0.09, base - m * 0.06, m * 0.032, '#c38e2b');
      ctx.strokeStyle = k; ctx.lineWidth = m * 0.008; ctx.beginPath(); ctx.moveTo(w * 0.03, base + m * 0.01); ctx.lineTo(w * 0.62, base + m * 0.01); ctx.stroke();
      hand(ctx, '复用', w * 0.31, base + m * 0.1, m * 0.08, k);
      ctx.save(); ctx.translate(w * 0.8, h * 0.38); ctx.rotate(0.08);
      const rw = m * 0.26, rh = m * 0.44;
      ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(-rw / 2 + 6, -rh / 2 + 8, rw, rh);
      ctx.fillStyle = PAPER; ctx.beginPath(); ctx.moveTo(-rw / 2, -rh / 2);
      for (let x = -rw / 2; x <= rw / 2; x += rw / 8) ctx.lineTo(x, -rh / 2 + ((x / (rw / 8)) % 2 ? 6 : 0));
      ctx.lineTo(rw / 2, rh / 2); ctx.lineTo(-rw / 2, rh / 2); ctx.fill();
      ctx.fillStyle = 'rgba(29,31,43,.4)'; for (let j = 0; j < 6; j++) ctx.fillRect(-rw * 0.36, -rh * 0.32 + j * rh * 0.12, rw * (j % 2 ? 0.5 : 0.7), rh * 0.02);
      ctx.restore();
      hand(ctx, '新增另算', w * 0.8, h * 0.66, m * 0.06, '#9e2f27');
      tag(ctx, '核清新增支出', w * 0.32, h * 0.18, m * 0.06, -0.04);
    } },
    // Thirteen weeks, three try-out shows (weeks 5, 8 and 11), then decide on a tour.
    P13: { words: '周次试演再判断巡演', draw(ctx, w, h, R, P, m) {
      hand(ctx, '13', w * 0.8, h * 0.3, m * 0.6, rgba('#fbf3e4', 0.16), { latin: true });
      const x0 = w * 0.07, x1 = w * 0.93, y = h * 0.5, cw = (x1 - x0) / 13;
      ctx.strokeStyle = '#4a2610'; ctx.lineWidth = m * 0.006;
      ctx.beginPath(); ctx.moveTo(x0, h * 0.2); ctx.quadraticCurveTo(w / 2, h * 0.26, x1, h * 0.2); ctx.stroke();
      for (let i = 0; i < 13; i++) {
        const x = x0 + i * cw, show = [4, 7, 10].includes(i);
        ctx.fillStyle = show ? '#fbf3e4' : 'rgba(251,243,228,.28)';
        ctx.fillRect(x + cw * 0.12, y, cw * 0.76, h * 0.13);
        hand(ctx, String(i + 1), x + cw / 2, y + h * 0.18, m * 0.04, rgba('#fbf3e4', 0.75), { latin: true });
        if (show) {
          const lx = x + cw / 2, ly = h * 0.33;
          ctx.strokeStyle = '#4a2610'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(lx, h * 0.225); ctx.lineTo(lx, ly - m * 0.04); ctx.stroke();
          lantern(ctx, lx, ly, m * 0.04, true);
        }
      }
      ctx.fillStyle = '#6d3514';
      ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, h * 0.82); ctx.quadraticCurveTo(w * 0.5, h * 0.76, w, h * 0.8); ctx.lineTo(w, h); ctx.fill();
      ctx.fillStyle = '#f4c86e';
      ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.79); ctx.lineTo(w * 0.62, h); ctx.lineTo(w * 0.38, h); ctx.fill();
      tag(ctx, '13 周 · 3 次试演', w * 0.24, h * 0.1, m * 0.05, -0.04);
    } },
    // Six people, one deliverable each that can be checked.
    P14: { words: '个人份成果统筹运营组杨佳滨门店内容分发', draw(ctx, w, h, R, P, m) {
      const names = ['统筹', '运营组', '杨佳滨', '门店组', '内容组', '分发组'];
      const n = 6, x0 = w * 0.1, step = (w * 0.8) / (n - 1), base = h * 0.7;
      ctx.fillStyle = '#22473a'; ctx.fillRect(0, base + m * 0.04, w, h);
      names.forEach((nm, i) => {
        const x = x0 + i * step, s = m * 0.15, y = base;
        person(ctx, x, y, s, '#14291f');
        ctx.save(); ctx.translate(x, y - s * 1.35); ctx.rotate((i % 2 ? 1 : -1) * 0.07);
        ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-s * 0.32 + 3, -s * 0.4 + 4, s * 0.64, s * 0.8);
        ctx.fillStyle = PAPER; ctx.fillRect(-s * 0.32, -s * 0.4, s * 0.64, s * 0.8);
        ctx.fillStyle = 'rgba(29,31,43,.35)'; for (let j = 0; j < 3; j++) ctx.fillRect(-s * 0.2, -s * 0.18 + j * s * 0.16, s * 0.4, s * 0.04);
        ctx.strokeStyle = '#9e2f27'; ctx.lineWidth = s * 0.06; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-s * 0.12, -s * 0.3); ctx.lineTo(-s * 0.04, -s * 0.24); ctx.lineTo(s * 0.12, -s * 0.36); ctx.stroke();
        ctx.restore();
        hand(ctx, nm, x, base + m * 0.11, m * 0.045, '#f3eee2');
      });
      tag(ctx, '6 人 · 6 份能验收的成果', w * 0.5, h * 0.1, m * 0.05, -0.03, { paper: GOLD });
    } },
    // When results are weak, the loop tells you what to change next.
    P15: { words: '发布小时天补看评论改进下一步', draw(ctx, w, h, R, P, m) {
      const cx = w * 0.5, cy = h * 0.44, r = m * 0.26;
      const steps = [['发布', -Math.PI / 2], ['48 小时', 0], ['7 天补看', Math.PI / 2], ['改进', Math.PI]];
      steps.forEach(([t, a], i) => {
        const b = a + Math.PI / 2;
        ctx.strokeStyle = rgba('#a8352b', 0.85);
        ctx.lineWidth = m * 0.012; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(cx, cy, r, a + 0.3, b - 0.3); ctx.stroke();
        const ex = cx + Math.cos(b - 0.3) * r, ey = cy + Math.sin(b - 0.3) * r, ta = b - 0.3 + Math.PI / 2, hl = m * 0.045;
        ctx.beginPath(); ctx.moveTo(ex - Math.cos(ta - 0.5) * hl, ey - Math.sin(ta - 0.5) * hl); ctx.lineTo(ex, ey); ctx.lineTo(ex - Math.cos(ta + 0.5) * hl, ey - Math.sin(ta + 0.5) * hl); ctx.stroke();
        const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
        circle(ctx, px, py, m * 0.075, i === 3 ? '#a8352b' : '#1d1f2b');
        hand(ctx, String(i + 1), px, py, m * 0.07, '#ebe3d1', { latin: true });
        const lx = cx + Math.cos(a) * (r + m * 0.17), ly = cy + Math.sin(a) * (r + m * 0.1);
        hand(ctx, t, lx, ly, m * 0.06, '#1d1f2b');
      });
      tag(ctx, '下一步改什么', cx, cy, m * 0.055, -0.05, { paper: '#fbf6ea' });
    } },
    // Keep the method: eight forms another singer can pick up.
    P17: { words: '八张表换个歌手接着做', draw(ctx, w, h, R, P, m) {
      const cx = w * 0.5, cy = h * 0.62, cw = m * 0.22, ch = m * 0.3;
      for (let i = 0; i < 8; i++) {
        const a = -0.7 + i * 0.2;
        ctx.save(); ctx.translate(cx, cy + m * 0.1); ctx.rotate(a); ctx.translate(0, -m * 0.32);
        ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-cw / 2 + 4, -ch / 2 + 5, cw, ch);
        ctx.fillStyle = i % 2 ? '#f3eee2' : '#e8e0cc'; ctx.fillRect(-cw / 2, -ch / 2, cw, ch);
        ctx.strokeStyle = 'rgba(29,31,43,.3)'; ctx.lineWidth = 1.5;
        for (let j = 1; j < 5; j++) { ctx.beginPath(); ctx.moveTo(-cw * 0.38, -ch / 2 + j * ch * 0.17); ctx.lineTo(cw * 0.38, -ch / 2 + j * ch * 0.17); ctx.stroke(); }
        hand(ctx, '①②③④⑤⑥⑦⑧'[i], 0, -ch * 0.38, cw * 0.28, '#9e2f27');
        ctx.restore();
      }
      person(ctx, w * 0.14, h * 0.8, m * 0.18, '#14291f');
      person(ctx, w * 0.86, h * 0.8, m * 0.18, '#e3b24f');
      arrow(ctx, w * 0.26, h * 0.72, w * 0.74, h * 0.72, '#f3eee2', m * 0.008, -0.12);
      tag(ctx, '八张表 · 换个歌手也能做', w * 0.5, h * 0.1, m * 0.05, -0.03);
    } },
    // The end: each member signs up for one concrete thing to keep doing.
    P18: { words: '愿意继续做的事', draw(ctx, w, h, R, P, m) {
      circle(ctx, w * 0.5, h * 0.3, m * 0.17, rgba('#a8352b', 0.9));
      dabs(ctx, R, { x: w * 0.33, y: h * 0.13, w: m * 0.34, h: m * 0.34, n: 80, len: m * 0.05, width: m * 0.01, color: '#ebe3d1', alpha: 0.18, jitter: 1.5 });
      for (let i = 0; i < 6; i++) {
        const col = i % 3, row = Math.floor(i / 3);
        const x = w * (0.12 + col * 0.28), y = h * (0.6 + row * 0.15);
        ctx.strokeStyle = '#1d1f2b'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w * 0.22, y); ctx.stroke();
        ctx.strokeStyle = 'rgba(29,31,43,.85)'; ctx.lineWidth = m * 0.006; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x + w * 0.02, y - m * 0.02);
        for (let t = 0; t < 1; t += 0.04) ctx.lineTo(x + w * (0.02 + t * 0.16), y - m * 0.02 - Math.sin(t * (14 + i * 3)) * m * 0.025 * (1 - t * 0.5));
        ctx.stroke();
      }
      tag(ctx, '愿意继续做的事', w * 0.5, h * 0.3, m * 0.06, -0.04);
    } }
  };

  function drawPage(ctx, w, h, R, page) {
    const P = PALETTES[page.pal || 0];
    const m = Math.min(w, h);

    ctx.fillStyle = P.bg;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) soft(ctx, R() * w, R() * h, Math.max(w, h) * (0.25 + R() * 0.35), R() < 0.5 ? P.bg2 : P.alt, 0.35);
    dabs(ctx, R, {
      x: -w * 0.1, y: -h * 0.1, w: w * 1.2, h: h * 1.2, n: Math.round((w * h) / 2600), len: w * 0.16, width: m * 0.03,
      color: (x, y, r) => (r() < 0.5 ? P.bg2 : P.alt), alpha: 0.22, jitter: 0.5, angle: -0.3
    });
    const scene = SCENES[page.id];
    if (scene) scene.draw(ctx, w, h, R, P, m);
    else (motifs[page.motif] || (() => {}))(ctx, w, h, R, P);

    const hb = m * 0.07;
    band(ctx, h - hb - m * 0.03, w, hb);
  }

  function finish(ctx, w, h, R) {
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    dabs(ctx, R, {
      x: -20, y: -20, w: w + 40, h: h + 40, n: Math.round((w * h) / 900), len: w * 0.04, width: Math.max(2, w * 0.008),
      color: (x, y, r) => (r() < 0.5 ? '#ffffff' : '#000000'), alpha: 0.1, jitter: 0.6
    });
    ctx.restore();
    ctx.fillStyle = rad(ctx, w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.8, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(20,12,4,.26)']]);
    ctx.fillRect(0, 0, w, h);
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = (R() - 0.5) * 12;
      d[i] += n; d[i + 1] += n; d[i + 2] += n;
    }
    ctx.putImageData(img, 0, 0);
  }

  // Canvas text needs the web fonts first; give up waiting after a few seconds.
  function fontsFor(page) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    const loads = [
      document.fonts.load('80px "Long Cang"', page.title + ((SCENES[page.id] || {}).words || '') + '①②③④⑤⑥⑦⑧·，？“'),
      document.fonts.load('80px "Reenie Beanie"', page.id + '0123456789'),
      document.fonts.load('600 20px "Instrument Sans"', 'abc')
    ];
    return Promise.race([Promise.all(loads), new Promise((r) => setTimeout(r, 3000))]).catch(() => {});
  }

  function render(page) {
    const ratio = page.size[1] / page.size[0];
    const MAX = 1200;
    const w = ratio >= 1 ? Math.round(MAX / ratio) : MAX;
    const h = ratio >= 1 ? MAX : Math.round(MAX * ratio);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    const R = rng(page.seed || 1);
    drawPage(ctx, w, h, R, page);
    finish(ctx, w, h, R);
    return new Promise((resolve) => c.toBlob((b) => resolve(URL.createObjectURL(b)), 'image/jpeg', 0.9));
  }

  function linen() {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const ctx = c.getContext('2d');
    const R = rng(99);
    ctx.fillStyle = '#c6bda9';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 256; i += 2) {
      ctx.fillStyle = R() < 0.5 ? `rgba(255,250,235,${0.05 + R() * 0.1})` : `rgba(70,55,35,${0.04 + R() * 0.08})`;
      ctx.fillRect(0, i, 256, 1);
      ctx.fillStyle = R() < 0.5 ? `rgba(255,250,235,${0.04 + R() * 0.08})` : `rgba(70,55,35,${0.04 + R() * 0.08})`;
      ctx.fillRect(i, 0, 1, 256);
    }
    for (let i = 0; i < 260; i++) {
      ctx.fillStyle = `rgba(60,45,25,${R() * 0.12})`;
      ctx.fillRect(R() * 256, R() * 256, 1 + R() * 6, 1);
    }
    return new Promise((resolve) => c.toBlob((b) => resolve(URL.createObjectURL(b)), 'image/png'));
  }

  window.Paint = {
    get(page) {
      if (page.image) return Promise.resolve(page.image);
      if (!cache.has(page.id)) {
        // One at a time, yielding in between, so the page stays responsive.
        const job = queue.then(() => fontsFor(page)).then(() => new Promise((r) => setTimeout(r, 0))).then(() => render(page));
        queue = job.catch(() => {});
        cache.set(page.id, job);
      }
      return cache.get(page.id);
    },
    linen() {
      if (!cache.has('__linen')) cache.set('__linen', linen());
      return cache.get('__linen');
    }
  };
})();
