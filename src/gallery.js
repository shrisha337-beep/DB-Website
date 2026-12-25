// Gallery: hotels first. Every space is drawn as a bronze line sketch first,
// then a line of light wipes it into the finished photo as it scrolls into view.
const root = document.documentElement;
const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
const IMG = '/images/gallery/';

// key: [label, place, desktop crop, phone crop, alt text]
const J = 'Jasmine hotel', T = 'Terrace hotel', L = 'Lakeside hotel', C = 'Cascade resort', H = 'Hotel', R = 'Residence';
const ITEMS = {
  'x-lake': ['Lakeside tower', L, '50% 62%', '50% 64%', 'Aerial view of a curving hotel tower with cascading water gardens beside a lake'],
  'x-terraces': ['Cascading terraces', L, '50% 60%', '50% 62%', 'Hotel entrance under sweeping white terraces with waterfalls and a reflecting pool'],
  'x-cascade': ['Waterfall resort', C, '50% 58%', '55% 58%', 'Resort with layered curved floors and a waterfall falling to the arrival court'],
  'x-porte': ['Porte-cochère at dusk', H, '50% 60%', '40% 62%', 'Curved hotel porte-cochère at dusk with a stone column and red maples'],
  'x-jasmine': ['Waterfront wing', J, '40% 60%', '45% 55%', 'Wave-shaped hotel wing with timber louvres and planted terraces on the water'],
  'h1-ext': ['Wave façade', J, '50% 45%', '50% 45%', 'White wave-banded hotel façade on a city street'],
  'h2-extgold': ['Garden façade', T, '50% 40%', '50% 42%', 'Terraced hotel tower planted on every floor at golden hour'],
  'h2-lobby': ['Grand lobby', T, '50% 55%', '50% 50%', 'Double-height lobby with a cascading crystal chandelier and a sculpted stair'],
  'h1-lobby': ['Lobby', J, '50% 55%', '50% 55%', 'Lobby with a glowing perforated column wall and marble floor'],
  'h1-reception': ['Reception', J, '50% 60%', '45% 60%', 'Curved reception desk in front of a backlit onyx wall'],
  'h2-dome': ['Gold dome lounge', T, '50% 45%', '50% 40%', 'Lounge under a gold dome with a crystal chandelier and a marble feature wall'],
  'h2-lift': ['Gilded lift lobby', T, '50% 45%', '50% 45%', 'Lift lobby with a ceiling of floating gold leaves'],
  'h1-lift': ['Lift lobby', J, '55% 55%', '55% 55%', 'Arched lift lobby corridor with warm cove lighting'],
  'h2-restaurant': ['Signature restaurant', T, '50% 50%', '50% 45%', 'Restaurant under a canopy of glass pendant lights and tall arched windows'],
  'h2-bar': ['Cocktail bar', T, '50% 55%', '55% 55%', 'Cocktail bar with a glowing onyx counter and velvet seating'],
  'h1-bar': ['Lattice bar', J, '40% 50%', '35% 50%', 'Bar framed by a beaded lattice arch'],
  'h2-pdining': ['Alabaster private dining', T, '50% 50%', '50% 45%', 'Private dining room with an alabaster wall and a cluster of glass pendants'],
  'h1-restaurant': ['All-day restaurant', J, '50% 55%', '40% 55%', 'All-day restaurant with white pendants and garden views'],
  'h2-pliving': ['Presidential living', T, '50% 55%', '50% 55%', 'Presidential suite living room under a halo chandelier'],
  'h2-pbed': ['Presidential bedroom', T, '50% 55%', '50% 55%', 'Presidential bedroom with a gold ceiling dome and crystal chandelier'],
  'h1-bed': ['Garden suite', J, '45% 60%', '40% 60%', 'Suite bedroom opening to a garden'],
  'h2-pbath': ['Presidential bath', T, '50% 55%', '50% 55%', 'Marble bathroom with a freestanding tub and a crystal chandelier'],
  'h2-roofnight': ['Rooftop pool', T, '50% 55%', '50% 55%', 'Curving rooftop infinity pool at dusk'],
  'h2-spa': ['Vaulted spa pool', T, '50% 55%', '50% 55%', 'Indoor lap pool under a vaulted skylight'],
  'h1-spa': ['Water-wall spa', J, '60% 55%', '70% 55%', 'Spa pool with a lit water wall and arched loungers'],
  drawing: ['Drawing room', R, '50% 55%', '45% 55%', 'Cream drawing room with a curved sofa and marble TV wall'],
  'master-bedroom': ['Master bedroom', R, '50% 45%', '50% 45%', 'Master bedroom with a lotus chandelier'],
  kitchen: ['Kitchen', R, '55% 50%', '55% 50%', 'Walnut kitchen with an arched window'],
  pooja: ['Pooja ghar', R, '50% 45%', '50% 45%', 'Brass Ganesha in a lit arch with a carved lotus'],
  'bath-gf': ['Spa bath', R, '50% 55%', '50% 55%', 'Bathroom with a flowing lit ceiling and a stone basin'],
  wardrobe: ['Walk-in wardrobe', R, '50% 50%', '50% 50%', 'Walk-in wardrobe with marble doors'],
  'light-wall': ['Light wall', R, '50% 50%', '50% 50%', 'Wall of glass globe lights on brass rods'],
  dining: ['Dining', R, '50% 55%', '50% 55%', 'Dining table under leaf-shaped pendants'],
  'lounge-p139': ['Family lounge', R, '60% 55%', '60% 55%', 'Lounge with a green sofa and ring chandelier'],
  stairhall: ['Stair & lift hall', R, '45% 50%', '45% 50%', 'Lit stair and bronze lift doors'],
  'bedroom-walnut': ['Walnut suite', R, '60% 55%', '60% 55%', 'Bedroom with walnut wardrobes'],
  'bedroom-balcony': ['Balcony bedroom', R, '45% 55%', '45% 55%', 'Bedroom opening to a planted balcony'],
  parking: ['Car gallery', R, '50% 55%', '50% 55%', 'Car parked inside a lit outline in a stone-clad gallery'],
  'dressing-corridor': ['Dressing corridor', R, '50% 50%', '50% 50%', 'Dressing corridor with an oval mirror'],
  'bath-master': ['Master bath', R, '50% 50%', '50% 50%', 'Master bath with a glowing marble wall'],
  boutique: ['Boutique', R, '50% 40%', '50% 40%', 'Boutique with a crystal ceiling sculpture'],
};

// id, title, kicker, line, chapter images (first is the big frame), extra grid, band after
const CHAPTERS = [
  ['arrival', 'Arrival', 'Hotels', 'The first impression is drawn from the street: façades that breathe, terraces that grow, water that welcomes you in.',
    ['x-lake', 'x-terraces', 'x-cascade', 'x-porte', 'x-jasmine', 'h1-ext', 'h2-extgold'], [], 'site'],
  ['lobbies', 'Lobbies & lounges', 'Hotels', 'The room every guest remembers. Light, height and a single gesture that holds the space.',
    ['h2-lobby', 'h1-lobby', 'h1-reception', 'h2-dome', 'h2-lift', 'h1-lift'], [], 'film'],
  ['dining', 'Dining & bar', 'Hotels', 'Rooms for an evening — a signature restaurant, a cocktail bar, a private table under alabaster.',
    ['h2-restaurant', 'h2-bar', 'h1-bar', 'h2-pdining', 'h1-restaurant'], []],
  ['suites', 'Suites', 'Hotels', 'Quiet, layered and warm — where the stay becomes personal.',
    ['h2-pliving', 'h2-pbed', 'h1-bed', 'h2-pbath'], []],
  ['wellness', 'Pool & spa', 'Hotels', 'Water, stone and light, from the rooftop to the spa below.',
    ['h2-roofnight', 'h2-spa', 'h1-spa'], []],
  ['residences', 'Residences', 'Homes', 'The same hand, at home: sixteen rooms, each drawn for one family.',
    ['drawing', 'master-bedroom', 'kitchen', 'pooja', 'bath-gf', 'wardrobe', 'light-wall'],
    ['dining', 'lounge-p139', 'stairhall', 'bedroom-walnut', 'bedroom-balcony', 'parking', 'dressing-corridor', 'bath-master', 'boutique']],
];

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function tile(key, size) {
  const [label, place, pos, posM, alt] = ITEMS[key];
  const big = size === 'hero';
  const sizes = big ? '(max-width: 1000px) 100vw, 60vw' : '(max-width: 560px) 45vw, (max-width: 1000px) 25vw, 20vw';
  return `<button type="button" class="gl-tile gl-${size}" data-key="${key}" style="--pos:${pos};--pos-m:${posM}" aria-label="${esc(label)}, ${esc(place)}">
    <img class="gl-sk" src="${IMG}s/${key}.jpg" alt="" loading="lazy" decoding="async">
    <img class="gl-ph" src="${IMG}pm/${key}.jpg" srcset="${IMG}pm/${key}.jpg 900w, ${IMG}p/${key}.jpg 1600w" sizes="${sizes}" alt="${esc(alt)}" loading="lazy" decoding="async">
    <span class="gl-edge" aria-hidden="true"></span>
    ${big ? '' : `<span class="gl-tag"><span class="gl-tag-place">${esc(place)}</span><span class="gl-tag-name">${esc(label)}</span></span>`}
  </button>`;
}

function plaque(key) {
  const [label, place] = ITEMS[key];
  return `<span class="gl-plaque-name">${esc(label)}</span><span class="gl-plaque-place">${esc(place)}</span>`;
}

const BANDS = {
  site: `<section class="gl-band gl-pad" aria-label="Vansikha Hotel on site">
    <div class="gl-band-media"><video src="/videos/projects/hotel-site-progress.mp4" poster="/images/projects/hotel-site-poster.webp" muted loop playsinline preload="none" aria-label="Site film of the Vansikha Hotel under construction"></video></div>
    <div class="gl-band-text"><div class="gl-cap gl-cap-light">On site · Raj Nagar Extension</div>
      <h2 class="gl-band-title">Vansikha Hotel, <em>rising</em></h2>
      <p>The drawings leave the studio and become concrete, steel and stone. Our hotel under construction, filmed on site.</p></div>
  </section>`,
  film: `<section class="gl-band gl-pad" aria-label="Hotel film">
    <div class="gl-band-media"><video src="/videos/gallery/jasmine-walk.mp4" poster="/images/gallery/jasmine-walk-poster.jpg" muted loop playsinline preload="none" aria-label="Film walking through the Jasmine hotel"></video></div>
    <div class="gl-band-text"><div class="gl-cap gl-cap-light">Drawn · built · lived in</div>
      <h2 class="gl-band-title">From the first line <em>to the first guest</em></h2>
      <p>Reception, dining, the lift lobby and the spa — one walk through the Jasmine, the way a guest arrives.</p></div>
  </section>`,
};

function render() {
  const host = document.getElementById('gallery-chapters');
  const nav = document.getElementById('gallery-nav');
  if (!host) return;
  nav.innerHTML = CHAPTERS.map((c, i) => `<a href="#ch-${c[0]}"><b>${String(i + 1).padStart(2, '0')}</b>${esc(c[1])}</a>`).join('');
  host.innerHTML = CHAPTERS.map((c, i) => {
    const [id, title, kicker, line, pool, more, band] = c;
    const n = String(i + 1).padStart(2, '0');
    return `<section id="ch-${id}" class="gl-ch gl-pad${i % 2 ? ' is-alt' : ''}" data-ch="${i}" aria-labelledby="ch-${id}-t">
      <div class="gl-bands" aria-hidden="true"></div>
      <div class="gl-num" aria-hidden="true">${n}</div>
      <div class="gl-head">
        <div><div class="gl-cap">${n} · ${esc(kicker)}</div><h2 id="ch-${id}-t" class="gl-h2">${esc(title)}</h2></div>
        <p class="gl-line">${esc(line)}</p>
      </div>
      <div class="gl-lay">
        <div class="gl-hero-col">${tile(pool[0], 'hero')}<div class="gl-plaque">${plaque(pool[0])}</div></div>
        <div class="gl-side">${pool.slice(1).map((k) => `<div class="gl-cell">${tile(k, 'sm')}</div>`).join('')}</div>
      </div>
      ${more.length ? `<div class="gl-more">${more.map((k) => `<div class="gl-cell">${tile(k, 'sm')}</div>`).join('')}</div>` : ''}
    </section>${band ? BANDS[band] : ''}`;
  }).join('');
}

// ---- Build (sketch → photo) as tiles scroll into view --------------------
function build(el) { el.classList.add('is-on'); }
function watchTiles(scope) {
  const tiles = scope.querySelectorAll('.gl-tile:not(.is-on)');
  if (reduceMQ.matches || !('IntersectionObserver' in window)) { tiles.forEach(build); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      // Let the drawing be seen for a moment before it is built.
      setTimeout(() => build(el), 450 + (Number(el.dataset.delay) || 0));
      io.unobserve(el);
    });
  }, { threshold: 0.45 });
  tiles.forEach((el, i) => { el.dataset.delay = (i % 4) * 233; io.observe(el); });
}

// ---- Swap a small tile into the big frame; open the big frame -----------
function swapIntoHero(ch, smallBtn) {
  const heroBtn = ch.querySelector('.gl-hero');
  const heroKey = heroBtn.dataset.key, smallKey = smallBtn.dataset.key;
  const cell = smallBtn.parentElement;
  const tmp = document.createElement('div');
  tmp.innerHTML = tile(smallKey, 'hero');
  const newHero = tmp.firstElementChild;
  tmp.innerHTML = tile(heroKey, 'sm');
  const newSmall = tmp.firstElementChild;
  newSmall.classList.add('is-on');
  heroBtn.replaceWith(newHero);
  cell.replaceChildren(newSmall);
  ch.querySelector('.gl-plaque').innerHTML = plaque(smallKey);
  requestAnimationFrame(() => requestAnimationFrame(() => build(newHero)));
  newHero.focus({ preventScroll: true });
}

// ---- Lightbox ------------------------------------------------------------
const lb = document.getElementById('gallery-lightbox');
let lbList = [], lbIdx = 0, lbReturn = null;
function lbShow(i) {
  lbIdx = (i + lbList.length) % lbList.length;
  const key = lbList[lbIdx];
  const [label, place, , , alt] = ITEMS[key];
  const img = lb.querySelector('img');
  img.src = `${IMG}p/${key}.jpg`;
  img.alt = alt;
  lb.querySelector('.gl-lb-name').textContent = label;
  lb.querySelector('.gl-lb-place').textContent = place;
  lb.querySelector('.gl-lb-count').textContent = `${lbIdx + 1} / ${lbList.length}`;
}
function lbOpen(ch, key, from) {
  lbList = Array.from(ch.querySelectorAll('.gl-tile')).map((t) => t.dataset.key);
  lbReturn = from;
  lb.hidden = false;
  document.body.style.overflow = 'hidden';
  lbShow(lbList.indexOf(key));
  lb.querySelector('.gl-lb-close').focus();
}
function lbClose() {
  lb.hidden = true;
  document.body.style.overflow = '';
  lbReturn?.focus({ preventScroll: true });
}

function wire() {
  const host = document.getElementById('gallery-chapters');
  host.addEventListener('click', (e) => {
    const btn = e.target.closest('.gl-tile');
    if (!btn) return;
    const ch = btn.closest('.gl-ch');
    if (!btn.classList.contains('is-on')) { build(btn); return; }
    if (btn.classList.contains('gl-hero') || btn.closest('.gl-more')) lbOpen(ch, btn.dataset.key, btn);
    else swapIntoHero(ch, btn);
  });
  lb.querySelector('.gl-lb-close').addEventListener('click', lbClose);
  lb.querySelector('.gl-lb-prev').addEventListener('click', () => lbShow(lbIdx - 1));
  lb.querySelector('.gl-lb-next').addEventListener('click', () => lbShow(lbIdx + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) lbClose(); });
  window.addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') lbClose();
    if (e.key === 'ArrowLeft') lbShow(lbIdx - 1);
    if (e.key === 'ArrowRight') lbShow(lbIdx + 1);
    if (e.key === 'Tab') { // keep focus inside the viewer
      const f = Array.from(lb.querySelectorAll('button'));
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
  let swipeX = null;
  lb.addEventListener('touchstart', (e) => { swipeX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (swipeX === null) return;
    const dx = e.changedTouches[0].clientX - swipeX; swipeX = null;
    if (Math.abs(dx) > 50) lbShow(lbIdx + (dx < 0 ? 1 : -1));
  });

  document.getElementById('gallery-build-all')?.addEventListener('click', (e) => {
    const all = host.querySelectorAll('.gl-tile');
    const allOn = Array.from(all).every((t) => t.classList.contains('is-on'));
    all.forEach((t) => t.classList.toggle('is-on', !allOn));
    e.currentTarget.textContent = allOn ? 'Build all' : 'Back to drawings';
  });

  // Films play only while on screen.
  const vids = host.querySelectorAll('video');
  if ('IntersectionObserver' in window) {
    const vio = new IntersectionObserver((entries) => entries.forEach((en) => {
      const v = en.target;
      if (en.isIntersecting && !reduceMQ.matches) v.play().catch(() => {});
      else v.pause();
    }), { threshold: 0.3 });
    vids.forEach((v) => vio.observe(v));
  }
}

// ---- Theme switch (same as the homepage) --------------------------------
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

render();
wire();
watchTiles(document);
labelToggle();
updateBar();
