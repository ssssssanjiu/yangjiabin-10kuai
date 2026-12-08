/*
  A stretched canvas in CSS 3D: painted front, raw back (linen, stretcher bars,
  staples, handwritten label) and four edges where the painting wraps round.
  Each proposal page is one canvas; its label carries the page code, title and time.

  Structure:  .c3d > .c3d-rotor (oblique projection, sets the thickness)
                     > .c3d-flip (rotateY, turns the canvas over)
                       > front, back, edges
*/
(function () {
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  // The three lines written on the back: code, title, and owner or time.
  function label(page) {
    const time = page.time ? (/秒$/.test(page.time) ? `${window.UI.t('time')} ${page.time}` : page.time) : '';
    return [window.UI && UI.no ? UI.no(page.id) : page.id, page.title, time];
  }

  function staples(layer, w, h, bw, seed) {
    let s = seed * 9301 + 49297;
    const rand = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const step = Math.max(w, h) * 0.085;
    const add = (x, y, vertical) => {
      const n = el('i', 'c3d-staple' + (vertical ? ' is-v' : ''));
      n.style.left = x.toFixed(1) + 'px';
      n.style.top = y.toFixed(1) + 'px';
      n.style.rotate = ((rand() - 0.5) * 10).toFixed(1) + 'deg';
      layer.append(n);
    };
    for (let x = bw * 1.6; x < w - bw; x += step) { add(x, bw * 0.5, false); add(x, h - bw * 0.5, false); }
    for (let y = bw * 1.6; y < h - bw; y += step) { add(bw * 0.5, y, true); add(w - bw * 0.5, y, true); }
  }

  function build(art, url, opts) {
    const w = opts.width;
    const h = w * (art.size[1] / art.size[0]);
    const root = el('div', 'c3d');
    root.style.setProperty('--w', w + 'px');
    root.style.setProperty('--h', h.toFixed(2) + 'px');
    root.style.setProperty('--cw', w + 'px');
    root.style.setProperty('--k', String(opts.k));
    if (opts.depth != null) root.style.setProperty('--depth', opts.depth + 'px');
    // Absolute: a relative url() inside a custom property resolves against the stylesheet.
    root.style.setProperty('--art', `url("${new URL(url, location.href).href}")`);

    const rotor = el('div', 'c3d-rotor');
    const flip = el('div', 'c3d-flip');

    const front = el('div', 'c3d-front');
    const img = new Image();
    img.src = url;
    img.alt = art.title;
    img.draggable = false;
    img.decoding = 'async';
    front.append(img);

    const back = el('div', 'c3d-back');
    const bw = Math.min(w, h) * 0.075;
    back.style.setProperty('--bw', bw.toFixed(2) + 'px');
    back.append(el('div', 'c3d-fold'), el('div', 'c3d-wood'));
    if (Math.max(art.size[0], art.size[1]) >= 90) back.append(el('div', 'c3d-bar' + (art.size[0] >= art.size[1] ? '' : ' is-h')));
    const layer = el('div', 'c3d-staples');
    staples(layer, w, h, bw, art.seed || 1);
    back.append(layer);
    const lines = label(art);
    const copy = el('div', 'c3d-copy');
    copy.append(
      el('span', 'c3d-title', lines[0]),
      el('span', 'c3d-medium', lines[1]),
      el('span', 'c3d-dims', lines[2])
    );
    back.append(copy);

    flip.append(front, back);
    ['t', 'b', 'l', 'r'].forEach((side) => flip.append(el('span', 'c3d-edge is-' + side)));
    rotor.append(flip);
    root.append(rotor);
    return { root, rotor, flip, front, back, copy, img, width: w, height: h };
  }

  window.Canvas3D = { build, label };
})();
