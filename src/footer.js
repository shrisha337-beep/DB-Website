// Footer: live studio clock (IST) + tap-to-reveal phone/email on the homepage footer
const clock = document.getElementById('db-foot-time');
if (clock) {
  const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' });
  const tick = () => { clock.textContent = fmt.format(new Date()); };
  tick();
  setInterval(tick, 30000);
}
document.querySelectorAll('[data-foot-reveal]').forEach((btn) => {
  const val = document.getElementById(btn.getAttribute('aria-controls'));
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    val?.classList.toggle('is-on', open);
  });
});

// Footer arrival: the page above fogs over like frosted glass while the footer floats up into place
(() => {
  const foot = document.querySelector('.db-foot');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!foot) return;
  const above = foot.previousElementSibling;
  // never fog the page that holds the consultation form: visitors must be able to read and fill it
  const hasForm = !!above?.querySelector('#enquiry-form');
  let ticking = false;
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  function update() {
    ticking = false;
    if (reduce.matches) {
      foot.style.removeProperty('--foot-p');
      if (above) above.style.filter = above.style.opacity = '';
      return;
    }
    const vh = window.innerHeight;
    const top = foot.getBoundingClientRect().top;
    // 0 when the footer's top edge touches the bottom of the screen, 1 when it reaches 30% from the top
    const p = ease(clamp((vh - top) / (vh * 0.7)));
    foot.style.setProperty('--foot-p', p.toFixed(3));
    // contents settle in once the panel has mostly arrived; reset only when it has nearly left
    if (p > 0.45) foot.classList.add('is-in');
    else if (p < 0.06) foot.classList.remove('is-in');
    if (above) {
      // fog only once the footer covers a good part of the screen, so short pages (e.g. the contact form) stay sharp
      // and only as far as the visitor has actually scrolled, so nothing opens blurred
      const f = hasForm ? 0 : ease(clamp(((vh - top) / vh - 0.3) / 0.55)) * clamp(window.scrollY / (vh * 0.4));
      const maxBlur = window.innerWidth < 760 ? 9 : 14;
      if (f > 0.001) {
        above.style.filter = `blur(${(f * maxBlur).toFixed(2)}px) saturate(${(1 - f * 0.35).toFixed(3)}) brightness(${(1 - f * 0.4).toFixed(3)})`;
        above.style.opacity = (1 - f * 0.25).toFixed(3);
      } else {
        above.style.filter = '';
        above.style.opacity = '';
      }
    }
  }
  // tag the footer's text and details so they can rise in one after another
  const steps = {
    'db-foot-a': ['.db-foot-a-cta .db-foot-lab', '.db-foot-a-big', '.db-foot-a-direct', '.db-foot-a-grid > *', '.db-foot-a-strip'],
    'db-foot-b': ['.db-foot-b-clock', '.db-foot-b-nav > *', '.db-foot-b-info > *', '.db-foot-soc > *', '.db-foot-b-legal'],
  };
  const kind = foot.classList.contains('db-foot-a') ? 'db-foot-a' : 'db-foot-b';
  if (!reduce.matches) {
    let i = 0;
    steps[kind].forEach((sel) => foot.querySelectorAll(sel).forEach((el) => {
      if (el.classList.contains('db-foot-fx')) return;
      el.classList.add('db-foot-fx');
      el.style.setProperty('--fx-i', i++);
    }));
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  reduce.addEventListener?.('change', onScroll);
  // pictures and galleries change the page height after it opens, so measure again
  window.addEventListener('load', onScroll);
  if ('ResizeObserver' in window) new ResizeObserver(onScroll).observe(document.body);
  update();
})();
