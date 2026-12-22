// Home hero: Gözde is the nucleus, ingredients are the atoms. Atoms drift, can be dragged on their
// springy bonds, and open the recipes that use them.
(() => {
  const root = document.getElementById('molecule');
  const svg = document.getElementById('bonds');
  const ATOMS = [
    { key: 'nohut', em: '🫘', x: -31, y: -27, r: 9.4, color: '#ffc917', bond: 2 },
    { key: 'kakao', em: '🍫', x: 3, y: -35, r: 8.2, color: '#ff8a65', bond: 1 },
    { key: 'yumurta', em: '🥚', x: 34, y: -23, r: 10, color: '#6ec9ff', bond: 1 },
    { key: 'brokoli', em: '🥦', x: 40, y: 11, r: 8.6, color: '#7be0a6', bond: 2 },
    { key: 'soğan', em: '🧅', x: 21, y: 32, r: 9.2, color: '#ff8fbd', bond: 1 },
    { key: 'balkabağı', em: '🎃', x: -16, y: 34, r: 8.4, color: '#b7a3ff', bond: 1 },
    { key: 'zeytinyağı', em: '🫒', x: -39, y: 7, r: 9.4, color: '#b9e34d', bond: 1 },
  ];
  // Loose hydrogens: decoration hanging off an atom, in percent offsets from it.
  const DOTS = [[0, -9, -9, '#ec1577'], [2, 10, -8, '#ff5426'], [4, 11, 6, '#00b56a'], [6, -8, 9, '#6a45ff']];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const make = (tag, attrs) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); svg.append(n); return n; };

  ATOMS.forEach((a, i) => {
    a.lines = Array.from({ length: a.bond }, () => make('line', {}));
    a.px = a.x; a.py = a.y; a.vx = 0; a.vy = 0; a.phase = i * 1.7;
    const el = document.createElement('a');
    el.className = 'atom';
    el.href = `tarifler/#malzeme=${encodeURIComponent(a.key)}`;
    el.draggable = false;
    el.innerHTML = `<span class="in" style="background:${a.color}"><span class="em" aria-hidden="true">${a.em}</span></span><span class="nm">${a.key}</span>`;
    root.append(el);
    a.el = el;
    let start = null, moved = false;
    el.addEventListener('pointerdown', (e) => { if (e.button) return; start = [e.clientX, e.clientY]; moved = false; });
    el.addEventListener('pointermove', (e) => {
      if (!start) return;
      if (!moved && Math.hypot(e.clientX - start[0], e.clientY - start[1]) < 6) return;
      if (!moved) { moved = true; el.setPointerCapture(e.pointerId); }
      const b = root.getBoundingClientRect();
      a.drag = [((e.clientX - b.left - b.width / 2) / b.width) * 100, ((e.clientY - b.top - b.height / 2) / b.width) * 100];
      kick();
    });
    const end = () => { start = null; a.drag = null; kick(); };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('dragstart', (e) => e.preventDefault());
    el.addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false; } });
  });
  const dots = DOTS.map(([i, dx, dy, color]) => ({ a: ATOMS[i], dx, dy, line: make('line', {}), dot: make('circle', { fill: color }) }));

  let raf = 0;
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  function frame(t) {
    raf = 0;
    const W = root.clientWidth, H = root.clientHeight, u = W / 100;
    let busy = !still;
    const held = ATOMS.find((a) => a.drag);
    for (const a of ATOMS) {
      const f = still ? 0 : 1.1;
      let tx = a.x + Math.sin(t / 1500 + a.phase) * f, ty = a.y + Math.cos(t / 1800 + a.phase) * f;
      if (a.drag) { [a.px, a.py] = a.drag; a.vx = a.vy = 0; busy = true; }
      else {
        if (held) { tx += (held.px - held.x) * 0.16; ty += (held.py - held.y) * 0.16; }
        a.vx = (a.vx + (tx - a.px) * 0.07) * 0.86; a.vy = (a.vy + (ty - a.py) * 0.07) * 0.86;
        a.px += a.vx; a.py += a.vy;
        if (Math.abs(a.vx) + Math.abs(a.vy) > 0.01) busy = true;
      }
      const cx = W / 2 + a.px * u, cy = H / 2 + a.py * u, r = a.r * u;
      a.el.style.width = a.el.style.height = `${r * 2}px`;
      a.el.style.fontSize = `${r * 0.72}px`;
      a.el.style.transform = `translate(${cx - r}px, ${cy - r}px)`;
      const len = Math.hypot(cx - W / 2, cy - H / 2) || 1, nx = -(cy - H / 2) / len, ny = (cx - W / 2) / len;
      a.lines.forEach((l, i) => {
        const o = a.bond === 2 ? (i ? 4 : -4) : 0;
        l.setAttribute('x1', W / 2 + nx * o); l.setAttribute('y1', H / 2 + ny * o);
        l.setAttribute('x2', cx + nx * o); l.setAttribute('y2', cy + ny * o);
      });
      a.cx = cx; a.cy = cy;
    }
    for (const d of dots) {
      const x = d.a.cx + d.dx * u, y = d.a.cy + d.dy * u;
      d.line.setAttribute('x1', d.a.cx); d.line.setAttribute('y1', d.a.cy); d.line.setAttribute('x2', x); d.line.setAttribute('y2', y);
      d.dot.setAttribute('cx', x); d.dot.setAttribute('cy', y); d.dot.setAttribute('r', 2.1 * u);
    }
    if (busy) kick();
  }
  addEventListener('resize', kick);
  kick();
})();
