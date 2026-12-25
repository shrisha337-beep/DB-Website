// Projects page: design ↔ site slider and the light/dark switch.
const root = document.documentElement;

const cmp = document.getElementById('pr-compare');
const range = cmp?.querySelector('input[type="range"]');
range?.addEventListener('input', () => cmp.style.setProperty('--cut', `${range.value}%`));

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
