/* Live reload, only with the local preview server (dev-server.py): when a
   file of the site changes, open pages reload. Does nothing anywhere else. */
(function () {
  if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
  let last = null;
  async function poll() {
    try {
      const r = await fetch('/__mtime', { cache: 'no-store' });
      if (!r.ok) return; // a plain server without /__mtime: stop
      const m = await r.text();
      if (last !== null && m !== last) { location.reload(); return; }
      last = m;
    } catch (e) { /* the server is restarting; try again */ }
    setTimeout(poll, 1000);
  }
  poll();
})();
