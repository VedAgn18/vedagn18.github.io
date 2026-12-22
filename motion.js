// One control for CSS, the canvas renderer and interruptible UI transitions.
const siteMotion = (() => {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const toggle = document.getElementById('motion');
  const live = new Set();
  let paused = preference.matches;
  try { paused ||= localStorage.getItem('pause-motion') === 'true' } catch {}

  function apply() {
    root.toggleAttribute('data-still', paused);
    const label = paused ? 'Play motion' : 'Pause motion';
    toggle.title = label;
    toggle.setAttribute('aria-label', label);
    if (paused) live.forEach(a => a.cancel());
    document.dispatchEvent(new Event('motionchange'));
  }
  function animate(element, frames, duration = 340, delay = 0) {
    if (paused || !element?.animate) return;
    for (const a of live) if (a.effect.target === element) a.cancel();
    const animation = element.animate(frames, {
      duration, delay, fill: 'backwards', easing: 'cubic-bezier(.19,.8,.19,1)'
    });
    live.add(animation);
    animation.onfinish = animation.oncancel = () => live.delete(animation);
  }
  function reveal(element, distance = 8, delay = 0) {
    animate(element, [
      {opacity: .15, transform: 'translateY('+distance+'px)'},
      {opacity: 1, transform: 'translateY(0)'}
    ], 325, delay);
  }
  toggle.onclick = () => {
    paused = !paused;
    try {localStorage.setItem('pause-motion', String(paused))} catch {}
    apply();
  };
  preference.addEventListener('change', e => {
    paused = e.matches;
    apply();
  });
  apply();

  // Track the selected option without recalculating its geometry on every frame.
  for (const parent of document.querySelectorAll('.viewer .modes, .layout, header nav')) {
    const isNav = parent.matches('nav');
    const active = () => parent.querySelector(isNav ? '[aria-current]' : '[aria-pressed="true"]');
    const marker = document.createElement('i');
    marker.className = 'selection';
    marker.setAttribute('aria-hidden','true');
    parent.prepend(marker);
    let hovered;
    function move() {
      const target = hovered || active();
      marker.style.opacity = target ? 1 : 0;
      if (!target) return;
      const x = target.offsetLeft, w = target.offsetWidth;
      marker.style.width = w + 'px';
      marker.style.transform = 'translateX('+x+'px)';
    }
    if (isNav) {
      parent.addEventListener('pointerover', e => {
        if (e.pointerType !== 'mouse' || e.target.tagName !== 'A') return;
        hovered = e.target;
        move();
      });
      parent.addEventListener('pointerleave', () => {hovered = null; move()});
    }
    new ResizeObserver(move).observe(parent);
    new MutationObserver(move).observe(parent, {attributes:true, subtree:true, attributeFilter:['aria-pressed','aria-current']});
    document.fonts.ready.then(move);
    move();
  }

  // Echo the centre of the sunflower in the closing section. Each dot follows
  // the golden-angle spiral, so it scales cleanly at every device resolution.
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox','-155 -155 310 310');
  svg.setAttribute('aria-hidden','true');
  svg.classList.add('seeds');
  const spiral = [];
  for(let i=0;i<420;i++){
    const a = i * Math.PI * (3-Math.sqrt(5)), r = Math.sqrt(i)*7.25;
    const x = (r*Math.cos(a)).toFixed(2), y=(r*Math.sin(a)).toFixed(2);
    spiral.push('<circle cx="'+x+'" cy="'+y+'" r="'+(1.15+r*.016).toFixed(1)+'" opacity="'+(.22+.75*(i/420)).toFixed(2)+'"/>');
  }
  svg.innerHTML = '<g>'+spiral.join('')+'</g>';
  document.querySelector('footer').prepend(svg);

  const observer = new IntersectionObserver(entries => {
    for(const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      target.classList.add('in-view');
      observer.unobserve(target);
    }
  }, {threshold: .16});
  document.querySelectorAll('.work-item, .bench, .seeds').forEach(el => observer.observe(el));
  return {get paused(){return paused}, animate, reveal};
})();
