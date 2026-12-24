// Homepage: theme switch, section reveals, top bar over light sections, slow louvre light.
const root = document.documentElement;
const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
const topbar = document.getElementById('topbar');
const hero = document.getElementById('hero-stage');

// ---- Theme ----------------------------------------------------------
const toggle = document.getElementById('theme-toggle');
function currentTheme() { return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }
function labelToggle() {
  if (!toggle) return;
  const t = currentTheme();
  toggle.setAttribute('aria-label', t === 'light' ? 'Switch to the dark theme' : 'Switch to the light theme');
  const txt = toggle.querySelector('span');
  if (txt) txt.textContent = t === 'light' ? 'Dark' : 'Light';
}
toggle?.addEventListener('click', () => {
  const next = currentTheme() === 'light' ? 'dark' : 'light';
  root.setAttribute('data-theme', next);
  try { localStorage.setItem('db-theme', next); } catch (e) { /* storage unavailable */ }
  labelToggle();
  updateBar();
});
labelToggle();
// Follow the device setting until the visitor picks a theme themselves.
window.matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', (e) => {
  let saved = null;
  try { saved = localStorage.getItem('db-theme'); } catch (err) { /* ignore */ }
  if (!saved) { root.setAttribute('data-theme', e.matches ? 'light' : 'dark'); labelToggle(); updateBar(); }
});

// ---- Top bar: light glass over light-theme sections -----------------
function updateBar() {
  if (!topbar || !hero) return;
  const pastHero = hero.getBoundingClientRect().bottom < 120;
  if (currentTheme() === 'light' && pastHero) {
    topbar.classList.add('is-light-surface');
    topbar.classList.remove('is-scrolled');
  } else if (currentTheme() === 'dark' && pastHero) {
    topbar.classList.remove('is-light-surface');
    topbar.classList.add('is-scrolled');
  }
}
window.addEventListener('scroll', updateBar, { passive: true });
window.addEventListener('resize', updateBar, { passive: true });
updateBar();

// ---- Reveal on scroll ----------------------------------------------
const revealEls = document.querySelectorAll('.hp-rv');
if ('IntersectionObserver' in window && !reduceMQ.matches) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  revealEls.forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 89}ms`; io.observe(el); });
} else {
  revealEls.forEach((el) => el.classList.add('is-in'));
}

// ---- Louvre light drifts slowly with the scroll ----------------------
const louvre = document.querySelector('.hp-louvre');
let ticking = false;
function moveLouvre() {
  ticking = false;
  if (!louvre) return;
  if (reduceMQ.matches) { louvre.style.transform = ''; return; }
  const r = louvre.parentElement.getBoundingClientRect();
  const p = (window.innerHeight - r.top) / (window.innerHeight + r.height);
  louvre.style.transform = `translate3d(${(p * 55).toFixed(1)}px, 0, 0)`;
}
window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(moveLouvre); } }, { passive: true });
reduceMQ.addEventListener?.('change', moveLouvre);
moveLouvre();
