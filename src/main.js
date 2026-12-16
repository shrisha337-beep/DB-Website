import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const preloader = document.getElementById('preloader');
const preloaderBar = document.getElementById('preloader-bar');
const heroStage = document.getElementById('hero-stage');
const heroBgContainer = document.getElementById('hero-bg-container');
const topbar = document.getElementById('topbar');
const menuToggle = document.getElementById('menu-toggle');
const navDrawer = document.getElementById('nav-drawer');
const drawerClose = document.getElementById('drawer-close');
const heroCopy = document.getElementById('hero-copy');
const mediaSwitcher = document.getElementById('media-switcher');
const scrollCue = document.getElementById('scroll-cue');

// 1. Accessible Navigation & Sticky Scrolled Header
function setDrawerOpen(open) {
  if (!navDrawer || !menuToggle) return;
  navDrawer.hidden = !open;
  menuToggle.setAttribute('aria-expanded', String(open));
}

menuToggle?.addEventListener('click', () => setDrawerOpen(true));
drawerClose?.addEventListener('click', () => setDrawerOpen(false));
navDrawer?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => setDrawerOpen(false));
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && navDrawer && !navDrawer.hidden) {
    setDrawerOpen(false);
    menuToggle?.focus();
  }
});
const lightSurfaceSections = Array.from(
  document.querySelectorAll('.db-surface-limestone-studio, .db-surface-alabaster, .db-surface-limestone'),
);

function updateTopbarSurface() {
  if (!topbar) return;
  const scrolled = window.scrollY > 40;
  const headerBottom = topbar.getBoundingClientRect().bottom * 0.6;
  const overLight = lightSurfaceSections.some((sec) => {
    const r = sec.getBoundingClientRect();
    return r.top <= headerBottom && r.bottom >= headerBottom;
  });
  topbar.classList.toggle('is-light-surface', overLight);
  topbar.classList.toggle('is-scrolled', scrolled && !overLight);
}

window.addEventListener('scroll', updateTopbarSurface, { passive: true });
window.addEventListener('resize', updateTopbarSurface, { passive: true });
updateTopbarSurface();

// 2. Stacked Auto-Crossfading Hero Background Slides (5s interval, 1.5s CSS opacity crossfade)
const HERO_BACKGROUNDS = [
  {
    id: 'pavilion',
    num: '01',
    label: 'Aquaflow Villa — Curved Pavilion by the Water',
    src: '/images/hero-pavilion.png',
  },
  {
    id: 'porte',
    num: '02',
    label: 'Radial Fluidity — Twilight Curved Luxury Residence',
    src: '/images/hero-twilight-residence.jpg',
  },
  {
    id: 'interiors',
    num: '03',
    label: 'The Minimalist — Double-Height Living Room',
    src: '/images/hero-living-room.jpg',
  },
  {
    id: 'towers',
    num: '04',
    label: 'Vansikha Sky Towers — Golden-Hour Twin Towers',
    src: '/images/hero-twin-towers.jpg',
  },
];

const heroSlides = Array.from(heroBgContainer?.querySelectorAll('.db-hero-slide') || []);
let activeBgIndex = 0;
let autoCycleTimer = null;

function setActiveSlide(index) {
  const count = heroSlides.length;
  if (count === 0) return;
  const targetIndex = ((index % count) + count) % count;
  activeBgIndex = targetIndex;

  heroSlides.forEach((slide, i) => {
    slide.classList.toggle('is-active', i === targetIndex);
  });

  mediaSwitcher?.querySelectorAll('.db-tick-btn').forEach((btn, i) => {
    const isAct = i === targetIndex;
    btn.classList.toggle('is-active', isAct);
    btn.setAttribute('aria-pressed', String(isAct));
  });
}

function startAutoCycle() {
  if (prefersReducedMotion || heroSlides.length < 2) return;
  if (autoCycleTimer) clearInterval(autoCycleTimer);
  autoCycleTimer = window.setInterval(() => {
    setActiveSlide(activeBgIndex + 1);
  }, 5000);
}

// Render minimal 01 / 04 tick indicators synced to HERO_BACKGROUNDS
if (mediaSwitcher) {
  mediaSwitcher.innerHTML = HERO_BACKGROUNDS.map(
    (bg, i) => `
      <button
        type="button"
        class="db-tick-btn ${i === 0 ? 'is-active' : ''}"
        data-index="${i}"
        aria-label="${bg.label}"
        aria-pressed="${i === 0}"
      >
        <span>${bg.num}</span>
        <span class="db-tick-line"></span>
      </button>
    `,
  ).join('');

  mediaSwitcher.querySelectorAll('.db-tick-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-index'));
      if (!Number.isNaN(idx) && idx !== activeBgIndex) {
        setActiveSlide(idx);
        startAutoCycle();
      }
    });
  });
}

setActiveSlide(0);
startAutoCycle();

// 3. Authentic 11-Project Portfolio Stream & Full-Screen Architectural Overlay
const PROJECTS = [
  {
    id: 'royal-homes',
    title: 'Royal Homes',
    meta: 'Greater Noida, Uttar Pradesh · Row Housing',
    desc: 'Multi-residence row housing development in Greater Noida combining rhythmic elevation geometry, private terraces, and turnkey structural execution.',
    images: [
      '/images/projects/royal-homes-1.jpg',
      '/images/projects/royal-homes-2.png',
      '/images/projects/royal-homes-3.png',
      '/images/projects/royal-homes-4.png',
      '/images/projects/royal-homes-5.png',
      '/images/projects/royal-homes-6.png',
    ],
  },
  {
    id: 'ashiyana-villas',
    title: 'Ashiyana Villas',
    meta: 'Greater Noida, Uttar Pradesh · Row Housing & Commercial',
    desc: 'Row housing and commercial frontage in Greater Noida articulated through clean cantilevered balconies, recessed glazing, and warm stone cladding.',
    images: [
      '/images/projects/ashiyana-1.jpg',
      '/images/projects/ashiyana-2.jpg',
      '/images/projects/ashiyana-3.jpg',
      '/images/projects/ashiyana-4.jpg',
      '/images/projects/ashiyana-5.png',
    ],
  },
  {
    id: 'vaibhav-tomar-residence',
    title: 'Mr. Vaibhav Tomar Residence',
    meta: 'Delhi NCR · Residential Interior Architecture',
    desc: 'Bespoke interior architecture spanning the double-height living room, island kitchen, modular culinary zone, and private bedroom suites.',
    images: [
      '/images/projects/vaibhav-tomar-1.jpg',
      '/images/projects/vaibhav-tomar-2.jpg',
      '/images/projects/vaibhav-tomar-3.jpg',
      '/images/projects/vaibhav-tomar-4.jpg',
      '/images/projects/vaibhav-tomar-5.jpg',
    ],
  },
  {
    id: 'vansikha-hotel',
    title: 'Vansikha Hotel',
    meta: 'Raj Nagar Extension, Uttar Pradesh · Commercial Space',
    desc: 'Contemporary hospitality facade and vertical commercial elevation engineered in Raj Nagar Extension.',
    images: [
      '/images/projects/vansikha-1.jpg',
      '/images/projects/vansikha-2.jpg',
      '/images/projects/vansikha-3.jpg',
    ],
  },
  {
    id: 'gurudwara',
    title: 'Gurudwara',
    meta: 'Spiritual Space · Architecture & Execution',
    desc: 'Sacred architectural sanctuary balancing serene volumetric proportions, ceremonial gathering halls, and warm daylight.',
    images: [
      '/images/projects/gurudwara-1.jpg',
      '/images/projects/gurudwara-2.png',
      '/images/projects/gurudwara-3.jpg',
    ],
  },
  {
    id: 'a-08',
    title: 'A - 08',
    meta: 'Residential · Custom Residence',
    desc: 'Private contemporary residence featuring sculpted horizontal slab projections and integrated architectural lighting.',
    images: [
      '/images/projects/a08-1.png',
      '/images/projects/a08-2.png',
    ],
  },
  {
    id: 'dagar-residence',
    title: 'Dagar Residence',
    meta: 'Apartments · Multi-Unit Residential',
    desc: 'Multi-level apartment block organized around clean balcony rhythms and durable exterior finishes.',
    images: [
      '/images/projects/dagar-1.jpg',
      '/images/projects/dagar-2.jpg',
    ],
  },
  {
    id: 'dr-taiyab-residence',
    title: 'Dr. Taiyab Residence',
    meta: 'Greater Noida, Uttar Pradesh · Custom Residence',
    desc: 'Custom private residence in Greater Noida designed with bold rectilinear massing and warm timber-toned accents.',
    images: ['/images/projects/taiyab-1.png'],
  },
  {
    id: 'tyagi-residence',
    title: 'Tyagi Residence',
    meta: 'Ghaziabad, Uttar Pradesh · Residential',
    desc: 'Private residence in Ghaziabad crafted with layered facade screens, recessed glazing, and balanced street presence.',
    images: ['/images/projects/tyagi-1.jpg'],
  },
  {
    id: 'machod-villas',
    title: 'Machod Villas',
    meta: 'Residential Villas · Architecture',
    desc: 'Villa development articulated with clean geometric volumes and private outdoor living terraces.',
    images: ['/images/projects/machod-1.png'],
  },
  {
    id: 'b-47',
    title: 'B - 47',
    meta: 'Residential · Custom Residence',
    desc: 'Modern private residence integrating louvered facade screening with sheltered terrace overhangs.',
    images: ['/images/projects/b47-1.jpg'],
  },
];

const inlinePanel = document.getElementById('showcase-inline-panel');
const inlineCount = document.getElementById('inline-proj-count');
const inlineMeta = document.getElementById('inline-proj-meta');
const inlineTitle = document.getElementById('inline-proj-title');
const inlineDesc = document.getElementById('inline-proj-desc');
const inlineGallery = document.getElementById('inline-gallery');
const inlineScrollBody = document.getElementById('inline-scroll-body');
const inlineCloseBtn = document.getElementById('inline-close-btn');
const inlinePrevBtn = document.getElementById('inline-prev-btn');
const inlineNextBtn = document.getElementById('inline-next-btn');

let activeInlineIdx = 0;
let lastFocusedCard = null;

function renderInlineProject(idx) {
  const count = PROJECTS.length;
  activeInlineIdx = ((idx % count) + count) % count;
  const proj = PROJECTS[activeInlineIdx];
  if (!proj) return;

  if (inlineCount) inlineCount.textContent = `${String(activeInlineIdx + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;
  if (inlineMeta) inlineMeta.textContent = proj.meta;
  if (inlineTitle) inlineTitle.textContent = proj.title;
  if (inlineDesc) inlineDesc.textContent = proj.desc;
  if (inlineGallery) {
    inlineGallery.innerHTML = proj.images
      .map(
        (src, i) => `
          <figure class="${i === 0 ? 'is-lead' : ''}">
            <img src="${src}" alt="${proj.title} — View ${i + 1}" loading="${i === 0 ? 'eager' : 'lazy'}" />
          </figure>
        `,
      )
      .join('');
  }
  if (inlineScrollBody) inlineScrollBody.scrollTop = 0;
}

function openInlineProject(idx, triggerEl) {
  if (!inlinePanel) return;
  lastFocusedCard = triggerEl || document.activeElement;
  renderInlineProject(idx);
  inlinePanel.hidden = false;
  requestAnimationFrame(() => {
    inlinePanel.classList.add('is-open');
    inlineCloseBtn?.focus();
  });
}

function closeInlineProject() {
  if (!inlinePanel || inlinePanel.hidden) return;
  inlinePanel.classList.remove('is-open');
  const finish = () => {
    inlinePanel.hidden = true;
    lastFocusedCard?.focus?.();
  };
  if (prefersReducedMotion) {
    finish();
  } else {
    window.setTimeout(finish, 360);
  }
}

inlineCloseBtn?.addEventListener('click', closeInlineProject);
inlinePrevBtn?.addEventListener('click', () => {
  const next = activeInlineIdx - 1;
  renderInlineProject(next);
  goToShowcaseIndex(next);
});
inlineNextBtn?.addEventListener('click', () => {
  const next = activeInlineIdx + 1;
  renderInlineProject(next);
  goToShowcaseIndex(next);
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && inlinePanel && !inlinePanel.hidden) {
    closeInlineProject();
  }
});

const showcaseSection = document.getElementById('projects');
const showcaseViewport = document.getElementById('showcase-viewport');
const showcaseTrack = document.getElementById('showcase-track');
const showcaseCurrNum = document.getElementById('showcase-curr-num');
const exfullMeta = document.getElementById('exfull-meta');
const exfullTitle = document.getElementById('exfull-title');
const exfullTicks = document.getElementById('exfull-ticks');
const showcasePrevBtn = document.getElementById('showcase-prev');
const showcaseNextBtn = document.getElementById('showcase-next');

let activeShowcaseIdx = 0;
let exSlides = [];
let exTickBtns = [];

function updateShowcase(idx) {
  const count = PROJECTS.length;
  const next = ((idx % count) + count) % count;
  activeShowcaseIdx = next;
  const proj = PROJECTS[next];
  if (!proj) return;

  exSlides.forEach((slide, i) => slide.classList.toggle('is-active', i === next));
  exTickBtns.forEach((btn, i) => {
    const isAct = i === next;
    btn.classList.toggle('is-active', isAct);
    btn.setAttribute('aria-pressed', String(isAct));
  });

  if (showcaseCurrNum) showcaseCurrNum.textContent = `${String(next + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;
  if (exfullMeta) exfullMeta.textContent = proj.meta;
  if (exfullTitle) exfullTitle.textContent = proj.title;
  if (showcaseViewport) showcaseViewport.setAttribute('aria-label', `Explore ${proj.title} photographs`);
}

function goToShowcaseIndex(targetIdx) {
  updateShowcase(targetIdx);
}

if (showcaseTrack) {
  showcaseTrack.innerHTML = PROJECTS.map(
    (proj, idx) => `
      <div class="db-exfull-slide ${idx === 0 ? 'is-active' : ''}" data-ex-idx="${idx}">
        <img src="${proj.images[0]}" alt="${proj.title}" loading="${idx < 3 ? 'eager' : 'lazy'}" />
      </div>
    `,
  ).join('');
  exSlides = Array.from(showcaseTrack.querySelectorAll('.db-exfull-slide'));

  if (exfullTicks) {
    exfullTicks.innerHTML = PROJECTS.map(
      (proj, idx) => `
        <button type="button" class="db-exfull-tick ${idx === 0 ? 'is-active' : ''}" data-tick-idx="${idx}" aria-label="${proj.title}" aria-pressed="${idx === 0}">
          ${String(idx + 1).padStart(2, '0')}
        </button>
      `,
    ).join('');
    exTickBtns = Array.from(exfullTicks.querySelectorAll('.db-exfull-tick'));
    exTickBtns.forEach((btn, idx) => btn.addEventListener('click', () => updateShowcase(idx)));
  }

  showcaseViewport?.addEventListener('click', () => openInlineProject(activeShowcaseIdx, showcaseViewport));
  showcaseViewport?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openInlineProject(activeShowcaseIdx, showcaseViewport);
    }
  });

  let wheelCooldown = 0;
  showcaseViewport?.addEventListener(
    'wheel',
    (e) => {
      const useHoriz = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      const delta = useHoriz ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 14) return;
      const dir = delta > 0 ? 1 : -1;
      const atStart = activeShowcaseIdx === 0 && dir < 0;
      const atEnd = activeShowcaseIdx === PROJECTS.length - 1 && dir > 0;
      if (!useHoriz && (atStart || atEnd)) return;
      e.preventDefault();
      const now = performance.now();
      if (now - wheelCooldown < 360) return;
      wheelCooldown = now;
      updateShowcase(activeShowcaseIdx + dir);
    },
    { passive: false },
  );

  let touchStartX = 0;
  let touchStartY = 0;
  showcaseViewport?.addEventListener(
    'touchstart',
    (e) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true },
  );
  showcaseViewport?.addEventListener(
    'touchend',
    (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
        updateShowcase(activeShowcaseIdx + (dx < 0 ? 1 : -1));
      }
    },
    { passive: true },
  );

  updateShowcase(0);
}

showcasePrevBtn?.addEventListener('click', () => updateShowcase(activeShowcaseIdx - 1));
showcaseNextBtn?.addEventListener('click', () => updateShowcase(activeShowcaseIdx + 1));

// 3b. Continuous Flowing Studio Gallery (Shared Image Library, Separate Presentation)
const GALLERY_ITEMS = [
  { src: '/images/projects/royal-homes-1.jpg', cat: 'architecture', layout: 'is-wide', caption: 'Royal Homes · Greater Noida' },
  { src: '/images/projects/vaibhav-tomar-2.jpg', cat: 'interiors', layout: 'is-tall', caption: 'Double-Height Living Room' },
  { src: '/images/projects/ashiyana-2.jpg', cat: 'details', layout: 'is-half', caption: 'Cantilever & Cladding Detail' },
  { src: '/images/projects/gurudwara-1.jpg', cat: 'architecture', layout: 'is-half', caption: 'Spiritual Space · Sanctuary' },
  { src: '/images/projects/a08-1.png', cat: 'architecture', layout: 'is-full', caption: 'A - 08 · Horizontal Slab Study' },
  { src: '/images/gallery/interior-01.jpg', cat: 'interiors', layout: 'is-tall', caption: '' },
  { src: '/images/projects/vansikha-1.jpg', cat: 'architecture', layout: 'is-wide', caption: 'Vansikha Hotel · Raj Nagar Ext.' },
  { src: '/images/gallery/interior-04.jpg', cat: 'interiors', layout: 'is-half', caption: '' },
  { src: '/images/projects/royal-homes-4.png', cat: 'details', layout: 'is-half', caption: 'Facade Rhythm · Row Housing' },
  { src: '/images/projects/vaibhav-tomar-3.jpg', cat: 'interiors', layout: 'is-wide', caption: 'Island Kitchen Articulation' },
  { src: '/images/gallery/interior-07.jpg', cat: 'details', layout: 'is-tall', caption: '' },
  { src: '/images/projects/taiyab-1.png', cat: 'architecture', layout: 'is-full', caption: 'Dr. Taiyab Residence · Greater Noida' },
  { src: '/images/gallery/interior-10.jpg', cat: 'interiors', layout: 'is-half', caption: '' },
  { src: '/images/projects/tyagi-1.jpg', cat: 'details', layout: 'is-half', caption: 'Tyagi Residence · Screen Detail' },
  { src: '/images/gallery/interior-14.jpg', cat: 'interiors', layout: 'is-wide', caption: '' },
  { src: '/images/gallery/interior-18.jpg', cat: 'details', layout: 'is-tall', caption: '' },
];

const galleryFlow = document.getElementById('gallery-flow');
const galleryFilterBtns = document.querySelectorAll('#gallery-filters .db-gal-filter');

function renderGallery(filter = 'all') {
  if (!galleryFlow) return;
  const items = filter === 'all' ? GALLERY_ITEMS : GALLERY_ITEMS.filter((it) => it.cat === filter);
  galleryFlow.innerHTML = items
    .map(
      (it) => `
        <figure class="db-gal-item ${it.layout}">
          <div class="db-gal-frame">
            <img src="${it.src}" alt="${it.caption || 'Diametric Builds exhibition photograph'}" loading="lazy" />
          </div>
          ${it.caption ? `<figcaption class="db-gal-cap">${it.caption}</figcaption>` : ''}
        </figure>
      `,
    )
    .join('');

  if (!prefersReducedMotion) {
    gsap.fromTo(
      galleryFlow.children,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.75, stagger: 0.05, ease: 'power2.out' },
    );
  }
}

if (galleryFlow) {
  renderGallery('all');
  galleryFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter') || 'all';
      galleryFilterBtns.forEach((b) => {
        const act = b === btn;
        b.classList.toggle('is-active', act);
        b.setAttribute('aria-selected', String(act));
      });
      renderGallery(filter);
    });
  });
}

// 4. Interactive Turnkey Packages (Moon / Earth / Sun)
const PACKAGES = {
  moon: [
    ['Structure & Shell', 'Rathi / Kamdhenu steel, Ultratech / JK 53 Grade cement, M25 RCC mix, 10.5 ft ceiling height, A1 red bricks.'],
    ['Kitchen & Joinery', 'Granite countertop (130 sq.ft), stainless double sink, Fenesta 3-track uPVC windows, Sal wood main frame.'],
    ['Bathrooms & Plumbing', 'Hindware sanitaryware & CP fittings (up to ₹30,000/bath), Astral/Apollo CPVC, WPC waterproof doors.'],
    ['Flooring & Surfaces', '2×4 vitrified tiles (₹60/sq.ft), Sadarahalli granite stairs, JK putty + Asian Ace exterior emulsion.'],
    ['Electrical & Lighting', 'Polycab Optima wiring, Anchor Roma / Schneider switches, UPS wiring, concealed roof lighting.'],
    ['Site & Utilities', '1,000 L Sintex tank, 4,000 L underground sump, MS custom railing, full 2D/3D structural & MEP drawings.'],
  ],
  earth: [
    ['Structure & Shell', 'SAIL / JSW steel, Ultratech Weather Plus, M30 RCC mix, 11.5 ft ceiling height, double-layer false ceiling.'],
    ['Kitchen & Joinery', 'Granite slab (160 sq.ft), smart/granite double-bowl sink, veneer flush doors with PU polish, custom Fenesta uPVC.'],
    ['Bathrooms & Plumbing', 'Jaquar sanitaryware & fittings (up to ₹53,000/bath), Supreme CPVC piping, full-height ceramic dado.'],
    ['Flooring & Surfaces', '4×8 large-format tiles (₹100/sq.ft living), Sadarahalli granite stairs (₹120/sq.ft), Apcolite Premium emulsion.'],
    ['Electrical & EV', 'Havells wiring & Legrand Lyncus switches, strip + cove lighting, dedicated ground-floor EV charging point.'],
    ['Site & Elevation', '1,500 L tank, 6,000 L sump, SS 304 railing, full 3D visualizations, optional OTIS 6-passenger elevator.'],
  ],
  sun: [
    ['Structure & Shell', 'TATA / Jindal Panther steel, Ultratech Weather Plus, M30 RCC, 12.5 ft ceiling height, triple-layer living ceiling.'],
    ['Kitchen & Wardrobes', 'Modular acrylic/lacquered glass kitchen, KAFF hob & chimney, Hettich fittings, lacquered master wardrobes.'],
    ['Bathrooms & Plumbing', 'Kohler fittings (up to ₹73,000/bath), veneer-finish WPC doors, geysers & exhausts in all baths/kitchen.'],
    ['Marble & Surfaces', 'Italian marble in living, dining, foyer & lounge; Royale Luxury interior emulsion & Apex Ultima exterior.'],
    ['Electrical & Chandelier', 'Havells wiring, Legrand Lyncus / GM Modular switches, living area chandelier, EV charging & concealed coves.'],
    ['Signature Amenities', '2,000 L tank, 8,000 L sump, SS 304 + glass balustrades, 6-passenger OTIS elevator included.'],
  ],
};

const pkgGrid = document.getElementById('pkg-grid');
function renderPackage(key) {
  if (!pkgGrid || !PACKAGES[key]) return;
  pkgGrid.innerHTML = PACKAGES[key]
    .map(([title, copy]) => `<div class="db-spec-block"><h4>${title}</h4><p>${copy}</p></div>`)
    .join('');
}
renderPackage('moon');

document.querySelectorAll('.db-pkg-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    const key = tab.getAttribute('data-pkg');
    if (!key || !PACKAGES[key]) return;
    document.querySelectorAll('.db-pkg-tab').forEach((t) => {
      const active = t === tab;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
    renderPackage(key);
    if (!prefersReducedMotion && pkgGrid) {
      gsap.fromTo(pkgGrid.children, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.04, ease: 'power2.out' });
    }
  });
});

// 5. Plot Enquiry Form Handler
const enquiryForm = document.getElementById('enquiry-form');
const formStatus = document.getElementById('form-status');
enquiryForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const fd = new FormData(enquiryForm);
  const name = String(fd.get('name') || '').trim();
  const plot = String(fd.get('plot') || '').trim();
  if (formStatus) {
    formStatus.textContent = `Thank you, ${name}. Your consultation request for ${plot} is ready — connect directly via support@diametricbuilds.com or +91-9266822566.`;
  }
  enquiryForm.reset();
});

// 6. Image-First Hero Opening Sequence (0-2s photo only, 2-3s nav, 3-4s text)
function startHeroReveal() {
  const revealTargets = [topbar, heroCopy, mediaSwitcher, scrollCue].filter(Boolean);
  if (prefersReducedMotion) {
    document.body.classList.remove('db-hero-awaiting');
    return;
  }

  gsap.set(topbar, { opacity: 0, y: -10, visibility: 'visible', pointerEvents: 'none' });
  gsap.set([heroCopy, mediaSwitcher, scrollCue], { opacity: 0, visibility: 'visible', pointerEvents: 'none' });
  document.body.classList.remove('db-hero-awaiting');

  const master = gsap.timeline();
  master
    // 2.0s - 3.0s: Reveal brand name and navigation
    .to(topbar, {
      opacity: 1,
      y: 0,
      duration: 0.9,
      ease: 'power2.out',
      onComplete: () => {
        if (topbar) topbar.style.pointerEvents = 'auto';
      },
    }, 2.0)
    // 3.0s - 4.0s: Reveal hero heading, hairline, discipline tag, ticks & scroll cue
    .to(heroCopy, { opacity: 1, duration: 0.1 }, 3.0)
    .from('.db-reveal-item', { yPercent: 105, opacity: 0, duration: 0.95, stagger: 0.11, ease: 'power3.out' }, 3.0)
    .from('#hero-hairline', { scaleX: 0, duration: 0.7, ease: 'power3.out' }, 3.25)
    .from('#hero-tag', { y: 12, opacity: 0, duration: 0.75, ease: 'power3.out' }, 3.32)
    .to([mediaSwitcher, scrollCue], {
      opacity: 1,
      y: 0,
      duration: 0.7,
      stagger: 0.08,
      ease: 'power2.out',
      onComplete: () => {
        if (mediaSwitcher) mediaSwitcher.style.pointerEvents = 'auto';
        if (scrollCue) scrollCue.style.pointerEvents = 'auto';
      },
    }, 3.35);
}

startHeroReveal();

// 7. Progressive Studio Heading Line Reveal & Section Typography Reveals
if (!prefersReducedMotion) {
  const studioHeading = document.getElementById('studio-heading');
  const studioLines = document.querySelectorAll('#studio-heading .db-studio-line > span');
  const studioHairline = document.getElementById('studio-hairline');
  if (studioHeading && studioLines.length > 0) {
    gsap
      .timeline({
        scrollTrigger: {
          trigger: '#studio',
          start: 'top 74%',
          once: true,
        },
      })
      .from(studioLines, {
        yPercent: 108,
        opacity: 0,
        duration: 0.95,
        stagger: 0.14,
        ease: 'power3.out',
      })
      .from(
        studioHairline,
        {
          scaleX: 0,
          duration: 0.7,
          ease: 'power3.out',
        },
        '-=0.55',
      );
  }

  document
    .querySelectorAll('.db-editorial-section, .db-exhibition-fullscreen, .db-gallery-section, .db-packages-section, .db-inquiry-sticky')
    .forEach((sec) => {
      const els = sec.querySelectorAll('.db-sec-reveal');
      if (els.length === 0) return;
      gsap.from(els, {
        y: 20,
        opacity: 0,
        duration: 1.1,
        stagger: 0.09,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sec,
          start: 'top 80%',
          once: true,
        },
      });
    });

  // 8. Scroll-Driven CTA Shrink & Dim as Frosted Glass Footer Slides Over
  const inquiryInner = document.getElementById('inquiry-inner');
  const inquiryDim = document.getElementById('inquiry-dim');
  const footerGlass = document.querySelector('.db-footer-glass');
  if (inquiryInner && inquiryDim && footerGlass) {
    gsap
      .timeline({
        scrollTrigger: {
          trigger: footerGlass,
          start: 'top bottom',
          end: 'top 25%',
          scrub: true,
        },
      })
      .to(inquiryInner, { scale: 0.93, ease: 'none' }, 0)
      .to(inquiryDim, { opacity: 1, ease: 'none' }, 0);
  }

  ScrollTrigger.refresh();
}

// 9. Footer Support Email Click-to-Copy
const copyEmailBtn = document.getElementById('copy-email-btn');
copyEmailBtn?.addEventListener('click', async () => {
  const email = copyEmailBtn.getAttribute('data-email') || 'support@diametricbuilds.com';
  try {
    await navigator.clipboard.writeText(email);
    copyEmailBtn.textContent = 'COPIED';
    window.setTimeout(() => {
      copyEmailBtn.textContent = 'COPY';
    }, 2000);
  } catch {
    window.location.href = `mailto:${email}`;
  }
});
