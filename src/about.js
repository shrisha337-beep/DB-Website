// About page: the spark that draws the line as the page is scrolled, plus the light/dark switch.
const root = document.documentElement;
const toggle = document.getElementById('theme-toggle');
const topbar = document.getElementById('topbar');
const theme = () => (root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
function labelToggle() {
  if (!toggle) return;
  toggle.setAttribute('aria-label', theme() === 'light' ? 'Switch to the dark theme' : 'Switch to the light theme');
  const t = toggle.querySelector('span');
  if (t) t.textContent = theme() === 'light' ? 'Dark' : 'Light';
}
function updateBar() {
  if (!topbar) return;
  const light = theme() === 'light';
  topbar.classList.toggle('is-light-surface', light);
  topbar.classList.toggle('is-scrolled', !light);
}
toggle?.addEventListener('click', () => {
  const next = theme() === 'light' ? 'dark' : 'light';
  root.setAttribute('data-theme', next);
  try { localStorage.setItem('db-theme', next); } catch (e) { /* storage unavailable */ }
  labelToggle(); updateBar();
});
window.addEventListener('scroll', updateBar, { passive: true });
window.addEventListener('resize', updateBar, { passive: true });
labelToggle();
updateBar();

const page = document.querySelector('.ab-page');
if (page) {
  const $ = (s) => page.querySelector(s);
  const line = $('.ab-draw'), tail = $('.ab-tail'), spark = $('.ab-spark'), rays = $('.ab-rays');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const stacked = window.matchMedia('(max-width: 1000px)');
  const dots = Array.from({ length: 22 }, (_, i) => {
    const n = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    n.setAttribute('r', 0);
    n.style.fill = i % 3 ? '#E3B45F' : '#FFE9BD';
    spark.before(n);
    return { n, life: 0 };
  });
  let cur = 0, last = 0, size = '', owe = 0, running = false, len = 1, pts = [], map = [], wake = [];

  // The line's route for each desktop section, in % of that section: [c1x, c1y, c2x, c2y, x, y]
  const ROUTE = [
    [[61.8, 20, 50, 25, 30, 25], [10, 25, 2.6, 28, 2.6, 42], [2.6, 48, 2.6, 56, 2.6, 62], [2.6, 73, 14, 72, 25, 69.4], [36, 66.8, 42, 66.5, 50, 69.4], [58, 72.3, 68, 72.4, 75, 69.4], [82, 66.4, 97.4, 64, 97.4, 78], [97.4, 94, 61.8, 88, 61.8, 100]],
    [[61.8, 14, 2.6, 2, 2.6, 50], [2.6, 98, 61.8, 86, 61.8, 100]],
    [[61.8, 14, 2.6, 2, 2.6, 38], [2.6, 62, 4, 74, 14, 74], [30, 74, 34, 64, 50, 67], [66, 70, 80, 78, 90, 71], [99, 64, 99, 90, 80, 90], [66, 90, 61.8, 92, 61.8, 100]],
    [[61.8, 33, 61.8, 66, 61.8, 100]],
    [[61.8, 24, 2.6, 4, 2.6, 46], [2.6, 72, 10, 76, 22, 76], [36, 76, 50, 76, 62.6, 76]],
  ];

  function measure() {
    const o = page.getBoundingClientRect(), W = page.clientWidth;
    const top = (n) => n.getBoundingClientRect().top - o.top;
    const hero = $('.ab-hero-i'), S = [...page.querySelectorAll('.ab-thread > .ab-s')];
    const hx = hero.getBoundingClientRect().left - o.left, hy = top(hero), hw = hero.offsetWidth, hh = hero.offsetHeight;
    const P = (x, y) => `${(hx + x * hw).toFixed(1)} ${(hy + y * hh).toFixed(1)}`;
    let d = `M${P(0.44, 0)}C${P(-0.04, 0.3)} ${P(0.84, 0.55)} ${P(0.236, 1)}`;
    if (stacked.matches) {
      const edge = W > 760 ? 24 : 13;
      let x = edge;
      const y = hy + hh;
      d += `C${(hx + 0.236 * hw).toFixed(1)} ${y + 46} ${x} ${y + 14} ${x} ${y + 60}`;
      S.slice(1).forEach((s) => {
        const b = top(s) + 10, n = x < W / 2 ? W - edge : edge;
        d += `L${x} ${b}C${x} ${b + 46} ${n} ${b + 14} ${n} ${b + 60}`;
        x = n;
      });
      const c = $('.ab-btn').getBoundingClientRect(), cy = c.top - o.top + c.height / 2;
      d += `L${x} ${cy - 21}Q${x} ${cy} ${c.left - o.left - 3} ${cy}`;
    } else {
      S.forEach((s, i) => {
        const y = top(s), h = s.offsetHeight;
        ROUTE[i].forEach((c) => { d += `C${c.map((v, k) => (k % 2 ? y + (v * h) / 100 : (v * W) / 100).toFixed(1)).join(' ')}`; });
      });
    }
    line.setAttribute('d', d);
    tail.setAttribute('d', d);
    len = line.getTotalLength();
    const n = Math.ceil(len / 8);
    let low = -1e9;
    pts = [];
    for (let i = 0; i <= n; i++) { const q = line.getPointAtLength((len * i) / n); low = Math.max(low, q.y); pts.push([q.x, q.y, low]); }
    // smoothed "how far down has the line reached" table, so sideways sweeps glide instead of jumping
    const sum = [0];
    pts.forEach((q) => sum.push(sum[sum.length - 1] + q[2]));
    map = pts.map((q, i) => { const k = Math.min(34, i, n - i); return (sum[i + k + 1] - sum[i - k]) / (2 * k + 1); });
    wake = [...page.querySelectorAll('.ab-z')].map((e) => {
      if (e.hasAttribute('data-end')) return { e, at: len - 6 };
      const bead = e.querySelector('.ab-bead');
      const b = ((bead && bead.offsetWidth ? bead : null) || e.querySelector('img') || e).getBoundingClientRect();
      const cx = b.left - o.left + b.width / 2, cy = b.top - o.top + (e.classList.contains('ab-arch') ? b.height * 0.3 : b.height);
      let best = 1e18, at = 0;
      pts.forEach((q, i) => { const z = (q[0] - cx) ** 2 + (q[1] - cy) ** 2; if (z < best) { best = z; at = i; } });
      return { e, at: Math.max(0, (len * at) / n - 110) };
    });
  }

  function pointAt(l) {
    const f = Math.max(0, Math.min(pts.length - 1.001, (l / len) * (pts.length - 1))), i = Math.floor(f), a = pts[i], b = pts[i + 1];
    return [a[0] + (b[0] - a[0]) * (f - i), a[1] + (b[1] - a[1]) * (f - i)];
  }

  function finish() {
    // no motion wanted: the whole line and every photo simply show
    page.classList.remove('ab-live');
    line.style.strokeDasharray = 'none';
    tail.style.opacity = 0;
    spark.style.opacity = 0;
    dots.forEach((d) => d.n.setAttribute('r', 0));
    running = false;
  }

  function frame(t) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    const s = `${page.clientWidth}x${page.offsetHeight}`;
    if (s !== size) { size = s; measure(); }
    const vh = window.innerHeight, box = page.getBoundingClientRect(), room = page.offsetHeight - vh;
    if (still.matches || room < 200) { finish(); return; }
    if (!running) { running = true; cur = 0; page.classList.add('ab-live'); }
    // rest once the footer has covered the page
    if (box.bottom < vh * 0.62 && cur >= len - 1) return;
    const sc = -box.top, p = Math.max(0, Math.min(1, sc / room));
    const lead = 0.62 + 0.16 * (1 - Math.min(1, sc / (vh * 0.6))) + 0.4 * Math.max(0, (p - 0.86) / 0.14);
    const y = vh * lead - box.top;
    let a = 0, b = map.length - 1;
    while (a < b) { const c = (a + b) >> 1; if (map[c] < y) a = c + 1; else b = c; }
    const goal = p > 0.985 ? len : (len * a) / (map.length - 1);
    const cap = 3200 * dt, move = Math.max(-cap, Math.min(cap, (goal - cur) * (1 - Math.exp(-dt * 4.2))));
    cur += move;
    if (Math.abs(goal - cur) < 0.5) cur = goal;
    const glow = Math.min(cur, 60 + Math.min(260, Math.abs(move / dt) * 0.16));
    line.style.strokeDasharray = `${len} ${len}`;
    line.style.strokeDashoffset = len - cur;
    tail.style.opacity = 0.9;
    tail.style.strokeDasharray = `${glow} ${len * 2}`;
    tail.style.strokeDashoffset = glow - cur;
    const q = pointAt(cur), k = (window.innerWidth < 760 ? 0.72 : 1) * (0.82 + 0.18 * Math.sin(t / 90) * Math.sin(t / 37));
    spark.style.opacity = 1;
    spark.setAttribute('transform', `translate(${q[0].toFixed(1)} ${q[1].toFixed(1)}) scale(${k.toFixed(3)})`);
    rays.setAttribute('transform', `rotate(${((t / 45) % 360).toFixed(1)}) scale(${(0.75 + 0.35 * Math.sin(t / 160)).toFixed(3)})`);
    owe = Math.min(4, owe + Math.abs(move) / 26 + dt * 2.5);
    dots.forEach((d) => {
      if (d.life <= 0 && owe >= 1) {
        owe--; d.life = d.max = 0.6 + Math.random() * 0.8; [d.x, d.y] = q;
        d.vx = (Math.random() - 0.5) * 90; d.vy = -30 - Math.random() * 50; d.r = 1 + Math.random() * 1.8;
      }
      if (d.life <= 0) { if (d.on) { d.on = false; d.n.setAttribute('r', 0); } return; }
      d.on = true; d.life -= dt; d.vy += 170 * dt; d.x += d.vx * dt; d.y += d.vy * dt;
      d.n.setAttribute('cx', d.x.toFixed(1)); d.n.setAttribute('cy', d.y.toFixed(1));
      d.n.setAttribute('r', (d.r * Math.max(0, d.life / d.max)).toFixed(2));
    });
    wake.forEach((w) => { if (cur >= w.at) w.e.classList.add('is-lit'); });
  }
  requestAnimationFrame(frame);
}
