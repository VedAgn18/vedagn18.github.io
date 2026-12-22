// Venom buttons: liquid tendrils reach for a nearby pointer, and dark ink floods the
// button from the point where the pointer enters. Without motion the button stays a plain pill.
(() => {
  const targets = [...document.querySelectorAll('.explore, header .talk, .spiral-open')];
  if (!targets.length) return;
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'defs');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = '<filter id="venom-goo" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">' +
    '<feGaussianBlur in="SourceGraphic" stdDeviation="6"/>' +
    '<feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"/></filter>';
  document.body.append(svg);

  const SIZES = [25, 20, 16, 12, 9];
  const SENSE = 72, REACH = 22; // Keep the nearest label clear when a button responds.
  const still = () => typeof siteMotion !== 'undefined' && siteMotion.paused;
  const pointer = {x: -9999, y: -9999};
  let frame = 0;

  const buttons = targets.map(el => {
    const label = document.createElement('span');
    label.className = 'venom-label';
    label.append(...el.childNodes);
    const goo = document.createElement('span');
    goo.className = 'venom-goo';
    goo.setAttribute('aria-hidden', 'true');
    goo.innerHTML = '<i class="venom-body"></i>' + SIZES.map(s => '<i class="venom-blob" style="--s:' + s + 'px"></i>').join('');
    const ink = document.createElement('span');
    ink.className = 'venom-ink';
    ink.setAttribute('aria-hidden', 'true');
    el.classList.add('venom');
    el.append(goo, ink, label);
    const button = {
      el, label, ink, inside: false, rect: null,
      blobs: [...goo.querySelectorAll('.venom-blob')].map(node => ({node, x: 0, y: 0, vx: 0, vy: 0})),
      lx: 0, ly: 0
    };
    const place = e => {
      const r = el.getBoundingClientRect();
      ink.style.setProperty('--x', (e.clientX - r.left).toFixed(1) + 'px');
      ink.style.setProperty('--y', (e.clientY - r.top).toFixed(1) + 'px');
    };
    el.addEventListener('pointerenter', e => { button.inside = true; place(e); el.classList.add('is-in'); wake(); });
    el.addEventListener('pointerleave', e => { button.inside = false; place(e); el.classList.remove('is-in'); wake(); });
    el.addEventListener('pointerdown', () => {
      if (still()) return;
      // Splat: every blob is thrown outwards, then the springs pull it back in.
      button.blobs.forEach((b, k) => {
        const angle = Math.random() * Math.PI * 2, force = 13 + Math.random() * 9 - k;
        b.vx += Math.cos(angle) * force;
        b.vy += Math.sin(angle) * force * .8;
      });
      wake();
    });
    return button;
  });

  function step(button) {
    const r = button.rect || (button.rect = button.el.getBoundingClientRect());
    const hw = r.width / 2, hh = r.height / 2;
    const px = pointer.x - (r.left + hw), py = pointer.y - (r.top + hh);
    const ex = Math.max(-hw, Math.min(hw, px)), ey = Math.max(-hh, Math.min(hh, py));
    const dx = px - ex, dy = py - ey, dist = Math.hypot(dx, dy);
    const reaching = !button.inside && dist > 0 && dist < SENSE;
    let moving = false;
    // Tip of the tendril: from the nearest edge towards the pointer, stronger as it gets closer.
    let tx = 0, ty = 0, ax = 0, ay = 0;
    if (reaching) {
      const pull = Math.pow(1 - dist / SENSE, .75), len = Math.min(dist, REACH) * pull;
      ax = ex * .86; ay = ey * .7;
      tx = ex + dx / dist * len; ty = ey + dy / dist * len;
    }
    button.blobs.forEach((b, k) => {
      const t = (k + 1) / SIZES.length;
      const gx = reaching ? ax + (tx - ax) * t : 0, gy = reaching ? ay + (ty - ay) * t : 0;
      b.vx = (b.vx + (gx - b.x) * (.2 - k * .022)) * .7;
      b.vy = (b.vy + (gy - b.y) * (.2 - k * .022)) * .7;
      b.x += b.vx; b.y += b.vy;
      if (Math.abs(b.vx) + Math.abs(b.vy) > .03 || Math.abs(gx - b.x) + Math.abs(gy - b.y) > .2) moving = true;
      b.node.style.transform = 'translate(' + b.x.toFixed(2) + 'px,' + b.y.toFixed(2) + 'px)';
    });
    // The label leans towards the pointer while it is inside.
    const mx = button.inside ? px * .16 : 0, my = button.inside ? py * .26 : 0;
    button.lx += (mx - button.lx) * .18; button.ly += (my - button.ly) * .18;
    if (Math.abs(mx - button.lx) + Math.abs(my - button.ly) > .05) moving = true;
    else { button.lx = mx; button.ly = my; }
    button.label.style.transform = 'translate(' + button.lx.toFixed(2) + 'px,' + button.ly.toFixed(2) + 'px)';
    return moving || reaching;
  }
  function tick() {
    frame = 0;
    if (still()) return rest();
    let busy = false;
    for (const button of buttons) busy = step(button) || busy;
    if (busy) frame = requestAnimationFrame(tick);
  }
  function wake() { if (!frame && !still()) frame = requestAnimationFrame(tick); }
  function rest() {
    for (const button of buttons) {
      button.blobs.forEach(b => { b.x = b.y = b.vx = b.vy = 0; b.node.style.transform = ''; });
      button.lx = button.ly = 0;
      button.label.style.transform = '';
    }
  }
  const stale = () => { for (const button of buttons) button.rect = null; };

  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    pointer.x = e.clientX; pointer.y = e.clientY;
    wake();
  }, {passive: true});
  addEventListener('scroll', () => { stale(); wake(); }, {passive: true});
  addEventListener('resize', stale);
  document.addEventListener('pointerleave', () => { pointer.x = pointer.y = -9999; wake(); });
  document.addEventListener('motionchange', () => { stale(); still() ? rest() : wake(); });
  document.fonts?.ready.then(stale);
})();
