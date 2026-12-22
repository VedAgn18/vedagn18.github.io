// Colour and movement layer. Loaded after motion.js and before spiral.js.
(() => {
  const root = document.documentElement;
  root.classList.add('js', 'lively');
  const still = () => siteMotion.paused;

  // One colour pair per project: [stage background, bright tone].
  const themes = {
    audit: ['#0f3b3a', '#6fe9dc'], dashboard: ['#102c56', '#86b9ff'], disease: ['#54200f', '#ff9d6e'],
    cleaning: ['#3a1c4c', '#dba6ff'], annotation: ['#0d4027', '#5be584'], agriclean: ['#4a390c', '#ffd351'], package: ['#47141a', '#ff8a80'],
    counting: ['#4b1440', '#ff86d2'], unknowns: ['#262a44', '#b4bcff']
  };
  // Lumen: each project only tints the ground a little; the signal stays brass.
  const css = getComputedStyle(document.documentElement);
  const ground = css.getPropertyValue('--color-paper-2').trim() || 'transparent', brass = css.getPropertyValue('--color-accent').trim() || 'currentColor';
  const themeOf = href => themes[(href || '').replace('#', '')];
  document.querySelectorAll('.work-item').forEach(item => {
    const theme = themeOf(item.querySelector('.project')?.getAttribute('href'));
    /* one brass signal: cards keep the default tint */
  });

  // ---- Spiral: colour, kinetic type and rolling numbers ----
  const spiral = document.querySelector('.spiral');
  if (spiral) {
    const cards = [...spiral.querySelectorAll('.spiral-card')];
    const ghost = document.createElement('div');
    ghost.className = 'spiral-ghost';
    ghost.setAttribute('aria-hidden', 'true');
    ghost.append(...cards.map(card => Object.assign(document.createElement('b'), {textContent: card.dataset.name})));
    spiral.querySelector('.spiral-stage').prepend(ghost);
    let rolling = 0;
    spiral.addEventListener('spiralchange', e => {
      const i = e.detail.index, theme = themeOf(cards[i].getAttribute('href'));
      if (theme) { spiral.style.setProperty('--stage', 'color-mix(in oklab, ' + theme[0] + ' 30%, ' + ground + ')'); spiral.style.setProperty('--tone', brass); }
      [...ghost.children].forEach((b, k) => b.classList.toggle('on', k === i));
      cancelAnimationFrame(rolling);
      if (still() || !e.detail.moved) return;
      // Roll each figure up from zero, keeping its commas, decimals and unit.
      const cells = [...spiral.querySelectorAll('.spiral-stats dt')].map(dt => {
        const m = dt.textContent.match(/^([\d,]+(?:\.(\d+))?)(.*)$/);
        return m && {dt, end: parseFloat(m[1].replace(/,/g, '')), places: (m[2] || '').length, grouped: m[1].includes(','), unit: m[3], text: dt.textContent};
      }).filter(Boolean);
      const start = performance.now();
      const step = now => {
        const t = Math.min(1, (now - start) / 650), eased = 1 - Math.pow(1 - t, 3);
        for (const c of cells) {
          const v = c.end * eased;
          c.dt.textContent = t === 1 ? c.text : (c.grouped ? Math.round(v).toLocaleString('en-US') : v.toFixed(c.places)) + c.unit;
        }
        if (t < 1) rolling = requestAnimationFrame(step);
      };
      rolling = requestAnimationFrame(step);
    });
  }


  // ---- Headings rise into place ----
  const seen = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in', 'seen');
      seen.unobserve(entry.target);
    }
  }, {threshold: .3});
  document.querySelectorAll('.block h2:not(#reel-title)').forEach(h => {
    if (h.closest('footer')) return;
    const span = document.createElement('span');
    span.append(...h.childNodes);
    h.append(span);
    h.classList.add('rise');
    seen.observe(h);
  });
  document.querySelectorAll('main .block').forEach(b => seen.observe(b));

  // ---- Cards lean toward the pointer ----
  document.querySelectorAll('.project:not(:has(product-replay))').forEach(card => {
    const cover = card.querySelector('.cover');
    card.addEventListener('pointermove', e => {
      if (still() || e.pointerType !== 'mouse') return;
      const r = cover.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      card.classList.add('tilting');
      cover.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg');
      cover.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg');
    });
    card.addEventListener('pointerleave', () => {
      card.classList.remove('tilting');
      cover.style.setProperty('--ry', '0deg');
      cover.style.setProperty('--rx', '0deg');
    });
  });

  // ---- A label that follows the pointer and says what the thing under it does ----
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const tag = document.createElement('div');
    tag.className = 'pointer-tag';
    tag.setAttribute('aria-hidden', 'true');
    document.body.append(tag);
    const hints = [
      ['.spiral-card.is-front', 'Open'], ['.spiral.is-live .spiral-scene', 'Drag'], ['.spiral-now a,.venom', ''],
      ['.project product-replay', 'Hold to read'], ['.project', 'Open'], ['.stage', 'Drag'], ['.compare', 'Slide']
    ];
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
    const follow = () => {
      x += (tx - x) * .22; y += (ty - y) * .22;
      tag.style.transform = 'translate(' + (x + 16).toFixed(1) + 'px,' + (y + 18).toFixed(1) + 'px)';
      raf = Math.abs(tx - x) + Math.abs(ty - y) > .3 ? requestAnimationFrame(follow) : 0;
    };
    addEventListener('pointermove', e => {
      if (still() || e.pointerType !== 'mouse') return;
      tx = e.clientX; ty = e.clientY;
      const hit = hints.find(([selector]) => e.target.closest?.(selector));
      const text = hit && !document.querySelector('dialog[open]') ? hit[1] : '';
      if (text) tag.textContent = text;
      tag.classList.toggle('on', !!text);
      if (!raf) raf = requestAnimationFrame(follow);
    }, {passive: true});
    document.addEventListener('pointerleave', () => tag.classList.remove('on'));
    addEventListener('pointerdown', () => tag.classList.remove('on'));
  }
})();

// ---- Lower half of the page: skills wall, timeline, entries and footer ----
document.addEventListener('DOMContentLoaded', () => {
  const still = () => siteMotion.paused;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

  // Skills: every tool on one wall. Picking an area lights its tools; picking a tool jumps to its area.
  const areas = window.skillAreas, grid = document.querySelector('.skill-grid');
  const tabs = [...document.querySelectorAll('.skill-select button')];
  if (areas && grid && tabs.length) {
    const owners = new Map();
    areas.forEach(([, , stack], i) => stack.split('|').forEach(tool => owners.set(tool, [...(owners.get(tool) || []), i])));
    const wall = document.createElement('div');
    wall.className = 'skill-wall';
    wall.setAttribute('role', 'group');
    wall.setAttribute('aria-label', 'All tools');
    const chips = [...owners].map(([tool, list]) => {
      const chip = document.createElement('button');
      chip.textContent = tool;
      chip.areas = list;
      chip.onclick = () => { stop(); tabs[list.find(i => i !== current()) ?? list[0]].click(); };
      wall.append(chip);
      return chip;
    });
    const count = document.createElement('p');
    count.className = 'skill-count mono';
    grid.after(count, wall);
    grid.closest('section').classList.add('has-wall');
    const current = () => tabs.findIndex(b => b.getAttribute('aria-pressed') === 'true');
    const paint = () => {
      const now = current();
      let order = 0;
      chips.forEach(chip => {
        const on = chip.areas.includes(now);
        chip.classList.toggle('on', on);
        chip.setAttribute('aria-pressed', String(on));
        if (on) chip.style.setProperty('--i', order++);
      });
      count.textContent = order + ' of ' + chips.length + ' tools, ' + areas[now][0];
    };
    new MutationObserver(paint).observe(tabs[0].parentNode, {attributes: true, subtree: true, attributeFilter: ['aria-pressed']});
    paint();

    // The areas play through on their own until someone takes over.
    let timer = 0, auto = true, visible = false;
    const section = grid.closest('section');
    const stop = () => { auto = false; clearTimeout(timer); section.classList.remove('touring'); };
    const tick = () => {
      clearTimeout(timer);
      const run = auto && visible && !still() && !document.hidden;
      section.classList.toggle('touring', run);
      if (!run) return;
      timer = setTimeout(() => { tabs[(current() + 1) % tabs.length].click(); tick(); }, 4200);
    };
    ['pointerdown', 'keydown', 'focusin'].forEach(type => section.addEventListener(type, e => { if (e.isTrusted) stop(); }));
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; tick(); }, {threshold: .35}).observe(section);
    document.addEventListener('motionchange', tick);
    document.addEventListener('visibilitychange', tick);
    tabs.forEach((tab, i) => tab.addEventListener('keydown', e => {
      const step = {ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1}[e.key];
      if (!step) return;
      e.preventDefault();
      const next = tabs[(i + step + tabs.length) % tabs.length];
      next.focus(); next.click();
    }));

    // Tools lean toward the pointer.
    if (fine) {
      let boxes = [];
      const measure = () => { boxes = chips.map(chip => { chip.style.translate = ''; const r = chip.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2 + scrollY]; }); };
      wall.addEventListener('pointerenter', measure);
      wall.addEventListener('pointermove', e => {
        if (still()) return;
        chips.forEach((chip, i) => {
          const dx = e.clientX - boxes[i][0], dy = e.clientY + scrollY - boxes[i][1], d = Math.hypot(dx, dy);
          const pull = Math.max(0, 1 - d / 150);
          chip.style.translate = pull ? (dx * pull * .16).toFixed(1) + 'px ' + (dy * pull * .16).toFixed(1) + 'px' : '';
          chip.style.setProperty('--near', pull.toFixed(2));
        });
      });
      wall.addEventListener('pointerleave', () => chips.forEach(chip => { chip.style.translate = ''; chip.style.setProperty('--near', 0); }));
    }
  }

  // Entries slide in one after another; the experience line fills as you read down it.
  const entering = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in');
      entering.unobserve(entry.target);
    }
  }, {threshold: .2, rootMargin: '0px 0px -8% 0px'});
  document.querySelectorAll('#research article,#experience article,#next details').forEach((item, i) => {
    item.classList.add('slide');
    item.style.setProperty('--i', i % 3);
    entering.observe(item);
  });
  const line = document.querySelector('#experience .entries');
  const footer = document.querySelector('footer');
  const title = footer?.querySelector('h2');
  if (line) line.classList.add('timeline');

  // Footer heading: letters rise one by one, then lift under the pointer.
  let letters = [];
  if (title) {
    const dot = title.querySelector('span');
    const text = [...title.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('');
    title.setAttribute('aria-label', text.trim() + '.');
    const word = document.createElement('span');
    word.className = 'letters';
    word.setAttribute('aria-hidden', 'true');
    [...text].forEach((ch, i) => {
      const b = document.createElement('b');
      b.textContent = ch === ' ' ? '\u00a0' : ch;
      b.style.setProperty('--i', i);
      word.append(b);
    });
    if (dot) { dot.style.setProperty('--i', text.length); dot.classList.add('dot'); word.append(dot); }
    title.replaceChildren(word);
    letters = [...word.children];
    entering.observe(title);
    if (fine) {
      title.addEventListener('pointermove', e => {
        if (still()) return;
        letters.forEach(b => {
          const r = b.getBoundingClientRect();
          const near = Math.max(0, 1 - Math.abs(e.clientX - (r.left + r.width / 2)) / 220);
          b.style.setProperty('--lift', (near * near).toFixed(3));
        });
      });
      title.addEventListener('pointerleave', () => letters.forEach(b => b.style.setProperty('--lift', 0)));
    }
  }

  // One scroll reader drives the timeline fill and the footer's approach.
  let queued = 0;
  const read = () => {
    queued = 0;
    const h = innerHeight;
    if (line) {
      const r = line.getBoundingClientRect();
      line.style.setProperty('--fill', Math.min(1, Math.max(0, (h * .62 - r.top) / r.height)).toFixed(3));
    }
    if (footer) {
      const r = footer.getBoundingClientRect();
      footer.style.setProperty('--near', Math.min(1, Math.max(0, (h - r.top) / Math.min(h * .8, r.height))).toFixed(3));
    }
  };
  addEventListener('scroll', () => { if (!queued) queued = requestAnimationFrame(read); }, {passive: true});
  addEventListener('resize', read);
  read();
});
