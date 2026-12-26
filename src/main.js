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
  const scrolled = window.scrollY > 40 || !heroStage;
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
    src: '/images/hero-pavilion.webp',
  },
  {
    id: 'porte',
    num: '02',
    label: 'Radial Fluidity — Twilight Curved Luxury Residence',
    src: '/images/hero-twilight-residence.webp',
  },
  {
    id: 'interiors',
    num: '03',
    label: 'The Minimalist — Double-Height Living Room',
    src: '/images/hero-living-room.webp',
  },
  {
    id: 'towers',
    num: '04',
    label: 'Vansikha Sky Towers — Golden-Hour Twin Towers',
    src: '/images/hero-twin-towers.webp',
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

// 3. Authentic Project Portfolio Grid, Filter Bar & Split-Screen Viewer
const PROJECTS = [
  {
    id: 'vansikha-hotel',
    place: 'Raj Nagar Extension',
    type: 'Hotel & commercial',
    title: 'Vansikha Hotel',
    meta: 'Raj Nagar Extension, Uttar Pradesh · Commercial Space',
    cat: 'commercial',
    loc: 'ghaziabad',
    scope: 'exterior',
    desc: 'Contemporary hospitality facade and vertical commercial elevation engineered in Raj Nagar Extension. Aerial site footage tracks the structure and facade works now under construction.',
    video: {
      src: '/videos/projects/hotel-site-progress.mp4',
      poster: '/images/projects/hotel-site-poster.webp',
    },
    images: [
      '/images/projects/vansikha-1.jpg',
      '/images/projects/vansikha-3.webp',
      '/images/projects/hotel-site-1.jpg',
      '/images/projects/hotel-site-2.jpg',
      '/images/projects/hotel-site-3.jpg',
      '/images/projects/hotel-site-4.webp',
    ],
  },
  {
    id: 'gurudwara',
    place: 'Delhi NCR',
    type: 'Spiritual space',
    title: 'Gurudwara',
    meta: 'Spiritual Space · Architecture & Execution',
    cat: 'commercial',
    loc: 'delhi-ncr',
    scope: 'exterior',
    desc: 'Sacred architectural sanctuary balancing serene volumetric proportions, ceremonial gathering halls, and warm daylight.',
    images: [
      '/images/projects/gurudwara-1.webp',
      '/images/projects/gurudwara-2.webp',
    ],
  },
  {
    id: 'royal-homes',
    place: 'Greater Noida',
    type: 'Row housing',
    title: 'Royal Homes',
    meta: 'Greater Noida, Uttar Pradesh · Row Housing',
    cat: 'villas',
    loc: 'greater-noida',
    scope: 'exterior',
    desc: 'Multi-residence row housing development in Greater Noida combining rhythmic elevation geometry, private terraces, and turnkey structural execution.',
    images: [
      '/images/projects/royal-homes-1.webp',
      '/images/projects/royal-homes-2.webp',
      '/images/projects/royal-homes-3.webp',
      '/images/projects/royal-homes-4.webp',
      '/images/projects/royal-homes-5.webp',
      '/images/projects/royal-homes-6.webp',
    ],
  },
  {
    id: 'ashiyana-villas',
    place: 'Greater Noida',
    type: 'Row housing & commercial',
    title: 'Ashiyana Villas',
    meta: 'Greater Noida, Uttar Pradesh · Row Housing & Commercial',
    cat: 'villas',
    loc: 'greater-noida',
    scope: 'exterior',
    desc: 'Row housing and commercial frontage in Greater Noida articulated through clean cantilevered balconies, recessed glazing, and warm stone cladding.',
    images: [
      '/images/projects/ashiyana-1.jpg',
      '/images/projects/ashiyana-2.webp',
      '/images/projects/ashiyana-3.jpg',
      '/images/projects/ashiyana-4.webp',
      '/images/projects/ashiyana-5.webp',
    ],
  },
  {
    id: 'vaibhav-tomar-residence',
    place: 'Delhi NCR',
    type: 'Interior architecture',
    title: 'Mr. Vaibhav Tomar Residence',
    meta: 'Delhi NCR · Residential Interior Architecture',
    cat: 'residences',
    loc: 'delhi-ncr',
    scope: 'interior',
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
    id: 'a-08',
    place: 'Delhi NCR',
    type: 'Custom residence',
    title: 'A - 08',
    meta: 'Residential · Custom Residence',
    cat: 'residences',
    loc: 'delhi-ncr',
    scope: 'exterior',
    desc: 'Private contemporary residence featuring sculpted horizontal slab projections and integrated architectural lighting.',
    images: [
      '/images/projects/a08-1.webp',
      '/images/projects/a08-2.webp',
    ],
  },
  {
    id: 'dagar-residence',
    place: 'Delhi NCR',
    type: 'Multi-unit residential',
    title: 'Dagar Residence',
    meta: 'Apartments · Multi-Unit Residential',
    cat: 'residences',
    loc: 'delhi-ncr',
    scope: 'exterior',
    desc: 'Multi-level apartment block organized around clean balcony rhythms and durable exterior finishes.',
    images: [
      '/images/projects/dagar-1.jpg',
      '/images/projects/dagar-2.webp',
    ],
  },
  {
    id: 'dr-taiyab-residence',
    place: 'Greater Noida',
    type: 'Custom residence',
    title: 'Dr. Taiyab Residence',
    meta: 'Greater Noida, Uttar Pradesh · Custom Residence',
    cat: 'residences',
    loc: 'greater-noida',
    scope: 'exterior',
    desc: 'Custom private residence in Greater Noida designed with bold rectilinear massing and warm timber-toned accents.',
    images: ['/images/projects/taiyab-1.webp'],
  },
  {
    id: 'tyagi-residence',
    place: 'Ghaziabad',
    type: 'Residence',
    title: 'Tyagi Residence',
    meta: 'Ghaziabad, Uttar Pradesh · Residential',
    cat: 'residences',
    loc: 'ghaziabad',
    scope: 'exterior',
    desc: 'Private residence in Ghaziabad crafted with layered facade screens, recessed glazing, and balanced street presence.',
    images: ['/images/projects/tyagi-1.webp'],
  },
  {
    id: 'machod-villas',
    place: 'Delhi NCR',
    type: 'Villas',
    title: 'Machod Villas',
    meta: 'Residential Villas · Architecture',
    cat: 'villas',
    loc: 'delhi-ncr',
    scope: 'exterior',
    desc: 'Villa development articulated with clean geometric volumes and private outdoor living terraces.',
    images: ['/images/projects/machod-1.webp'],
  },
  {
    id: 'b-47',
    place: 'Delhi NCR',
    type: 'Custom residence',
    title: 'B - 47',
    meta: 'Residential · Custom Residence',
    cat: 'residences',
    loc: 'delhi-ncr',
    scope: 'exterior',
    desc: 'Modern private residence integrating louvered facade screening with sheltered terrace overhangs.',
    images: ['/images/projects/b47-1.webp'],
  },
];

const projRegister = document.getElementById('proj-register');
const projGrid = document.getElementById('proj-grid') || projRegister;
const projVisibleCount = document.getElementById('proj-visible-count');
const projCatTabs = Array.from(document.querySelectorAll('.db-proj-cat-tab'));
const projLocFilter = document.getElementById('proj-loc-filter');
const projScopeFilter = document.getElementById('proj-scope-filter');

const splitOverlay = document.getElementById('proj-split-overlay');
const splitMainImg = document.getElementById('split-main-img');
const splitMainVideo = document.getElementById('split-main-video');
const splitProjCounter = document.getElementById('split-proj-counter');
const splitProjMeta = document.getElementById('split-proj-meta');
const splitProjTitle = document.getElementById('split-proj-title');
const splitProjDesc = document.getElementById('split-proj-desc');
const splitImgCounter = document.getElementById('split-img-counter');
const splitThumbList = document.getElementById('split-thumb-list');
const splitCloseBtn = document.getElementById('split-close-btn');
const splitImgPrev = document.getElementById('split-img-prev');
const splitImgNext = document.getElementById('split-img-next');
const splitProjPrev = document.getElementById('split-proj-prev');
const splitProjNext = document.getElementById('split-proj-next');

let activeCat = 'all';
let activeProjIdx = 0;
let activeImgIdx = 0;
let lastGridTrigger = null;

function projMedia(proj) {
  const media = proj.images.map((src) => ({ type: 'image', src }));
  if (proj.video) media.unshift({ type: 'video', src: proj.video.src, poster: proj.video.poster });
  return media;
}

function mediaCountLabel(proj) {
  const n = proj.images.length;
  const photos = `${n} ${n === 1 ? 'Photograph' : 'Photographs'}`;
  return proj.video ? `Site Film + ${photos}` : photos;
}

function setSplitImage(imgIdx) {
  const proj = PROJECTS[activeProjIdx];
  if (!proj || !splitMainImg) return;
  const media = projMedia(proj);
  const total = media.length;
  activeImgIdx = ((imgIdx % total) + total) % total;
  const item = media[activeImgIdx];
  if (item.type === 'video' && splitMainVideo) {
    splitMainImg.hidden = true;
    splitMainVideo.hidden = false;
    if (splitMainVideo.getAttribute('src') !== item.src) {
      splitMainVideo.poster = item.poster || '';
      splitMainVideo.src = item.src;
    }
    splitMainVideo.setAttribute('aria-label', `${proj.title} — Site film`);
    if (!prefersReducedMotion) splitMainVideo.play().catch(() => {});
  } else {
    if (splitMainVideo) {
      splitMainVideo.pause();
      splitMainVideo.hidden = true;
    }
    splitMainImg.hidden = false;
    splitMainImg.src = item.src;
    splitMainImg.alt = `${proj.title} — Photograph ${activeImgIdx + 1}`;
  }
  if (splitImgCounter) {
    splitImgCounter.textContent = `${String(activeImgIdx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  }
  splitThumbList?.querySelectorAll('.db-proj-thumb-btn').forEach((btn, i) => {
    btn.classList.toggle('is-active', i === activeImgIdx);
  });
}

function renderSplitProject(projIdx) {
  const total = PROJECTS.length;
  activeProjIdx = ((projIdx % total) + total) % total;
  const proj = PROJECTS[activeProjIdx];
  if (!proj) return;

  if (splitProjCounter) {
    splitProjCounter.textContent = `${String(activeProjIdx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  }
  if (splitProjMeta) splitProjMeta.textContent = proj.meta;
  if (splitProjTitle) splitProjTitle.textContent = proj.title;
  if (splitProjDesc) splitProjDesc.textContent = proj.desc;

  if (splitThumbList) {
    splitThumbList.innerHTML = projMedia(proj)
      .map(
        (item, i) => `
          <button type="button" class="db-proj-thumb-btn ${i === 0 ? 'is-active' : ''} ${item.type === 'video' ? 'is-film' : ''}" data-thumb-idx="${i}">
            <img src="${item.type === 'video' ? item.poster : item.src}" alt="${proj.title} — ${item.type === 'video' ? 'Site film' : `View ${i + 1}`}" loading="lazy" />
            <span>${item.type === 'video' ? 'Site Film' : `View ${String(i + 1).padStart(2, '0')}`}</span>
          </button>
        `,
      )
      .join('');
    splitThumbList.querySelectorAll('.db-proj-thumb-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-thumb-idx'));
        if (!Number.isNaN(idx)) setSplitImage(idx);
      });
    });
  }

  setSplitImage(0);
}

function openSplitProject(projIdx, triggerEl) {
  if (!splitOverlay) return;
  lastGridTrigger = triggerEl || document.activeElement;
  renderSplitProject(projIdx);
  splitOverlay.hidden = false;
  requestAnimationFrame(() => {
    splitOverlay.classList.add('is-open');
    splitCloseBtn?.focus();
  });
}

function closeSplitProject() {
  if (!splitOverlay || splitOverlay.hidden) return;
  splitOverlay.classList.remove('is-open');
  splitMainVideo?.pause();
  const finish = () => {
    splitOverlay.hidden = true;
    lastGridTrigger?.focus?.();
  };
  if (prefersReducedMotion) {
    finish();
  } else {
    window.setTimeout(finish, 320);
  }
}

const webImg = (src, small) => src.replace('/images/projects/', '/images/projects/web/').replace(/\.(png|jpg|webp)$/, small ? '-s.jpg' : '.jpg');
let previewIdx = 0;

function showPreview(idx) {
  const proj = PROJECTS[idx];
  const img = document.getElementById('proj-prev-img');
  if (!proj || !img) return;
  previewIdx = idx;
  img.classList.remove('is-in');
  img.src = webImg(proj.images[0]);
  img.srcset = `${webImg(proj.images[0], true)} 800w, ${webImg(proj.images[0])} 1600w`;
  img.alt = `${proj.title}, ${proj.place}`;
  requestAnimationFrame(() => img.classList.add('is-in'));
  document.getElementById('proj-prev-title').textContent = proj.title;
  document.getElementById('proj-prev-no').textContent = String(idx + 1).padStart(2, '0');
  document.getElementById('proj-prev-desc').textContent = proj.desc;
  const n = proj.images.length;
  document.getElementById('proj-prev-open').textContent = `Open project \u00b7 ${proj.video ? 'site film + ' : ''}${n} ${n === 1 ? 'photo' : 'photos'}`;
  projGrid.querySelectorAll('.pr-row').forEach((r) => r.classList.toggle('is-on', Number(r.dataset.projIdx) === idx));
}

function renderProjectsGrid() {
  if (!projGrid) return;
  const filtered = PROJECTS.map((proj, idx) => ({ proj, idx })).filter(({ proj }) => activeCat === 'all' || proj.cat === activeCat);
  if (projVisibleCount) projVisibleCount.textContent = String(filtered.length).padStart(2, '0');
  projGrid.innerHTML = filtered
    .map(({ proj, idx }) => `
      <button type="button" class="pr-row" data-proj-idx="${idx}" aria-label="${proj.title}, ${proj.place}. Open project">
        <span class="pr-no">${String(idx + 1).padStart(2, '0')}</span>
        <span class="pr-name">${proj.title}</span>
        <span class="pr-loc">${proj.place}</span>
        <span class="pr-type">${proj.type}</span>
        <img class="pr-thumb" src="${webImg(proj.images[0], true)}" alt="" loading="lazy" decoding="async" />
      </button>`)
    .join('');
  const fine = window.matchMedia('(hover: hover) and (min-width: 900px)');
  projGrid.querySelectorAll('.pr-row').forEach((row) => {
    const idx = Number(row.dataset.projIdx);
    row.addEventListener('mouseenter', () => { if (fine.matches) showPreview(idx); });
    row.addEventListener('focus', () => { if (fine.matches) showPreview(idx); });
    row.addEventListener('click', () => openSplitProject(idx, row));
  });
  if (filtered.length) showPreview(filtered.some((f) => f.idx === previewIdx) ? previewIdx : filtered[0].idx);
}

document.getElementById('proj-prev-open')?.addEventListener('click', (e) => openSplitProject(previewIdx, e.currentTarget));
document.querySelectorAll('[data-open-proj]').forEach((btn) => {
  btn.addEventListener('click', () => openSplitProject(Number(btn.dataset.openProj), btn));
});

if (projGrid) {
  projCatTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activeCat = tab.getAttribute('data-cat') || 'all';
      projCatTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      renderProjectsGrid();
    });
  });

  projLocFilter?.addEventListener('change', renderProjectsGrid);
  projScopeFilter?.addEventListener('change', renderProjectsGrid);

  splitCloseBtn?.addEventListener('click', closeSplitProject);
  splitImgPrev?.addEventListener('click', () => setSplitImage(activeImgIdx - 1));
  splitImgNext?.addEventListener('click', () => setSplitImage(activeImgIdx + 1));
  splitProjPrev?.addEventListener('click', () => renderSplitProject(activeProjIdx - 1));
  splitProjNext?.addEventListener('click', () => renderSplitProject(activeProjIdx + 1));

  window.addEventListener('keydown', (e) => {
    if (!splitOverlay || splitOverlay.hidden) return;
    if (e.key === 'Escape') closeSplitProject();
    if (e.key === 'ArrowLeft') setSplitImage(activeImgIdx - 1);
    if (e.key === 'ArrowRight') setSplitImage(activeImgIdx + 1);
  });

  renderProjectsGrid();
}


// 3b. Continuous Flowing Studio Gallery (Shared Image Library, Separate Presentation)
const GALLERY_ITEMS = [
  { src: '/images/projects/royal-homes-1.webp', cat: 'architecture', layout: 'is-wide', caption: 'Royal Homes · Greater Noida' },
  { src: '/images/projects/vaibhav-tomar-2.jpg', cat: 'interiors', layout: 'is-tall', caption: 'Double-Height Living Room' },
  { src: '/images/projects/ashiyana-2.webp', cat: 'details', layout: 'is-half', caption: 'Cantilever & Cladding Detail' },
  { src: '/images/projects/gurudwara-1.webp', cat: 'architecture', layout: 'is-half', caption: 'Spiritual Space · Sanctuary' },
  { src: '/images/projects/a08-1.webp', cat: 'architecture', layout: 'is-full', caption: 'A - 08 · Horizontal Slab Study' },
  { src: '/images/gallery/interior-01.webp', cat: 'interiors', layout: 'is-tall', caption: '' },
  { src: '/images/projects/vansikha-1.jpg', cat: 'architecture', layout: 'is-wide', caption: 'Vansikha Hotel · Raj Nagar Ext.' },
  { video: '/videos/projects/hotel-site-progress.mp4', poster: '/images/projects/hotel-site-poster.webp', cat: 'architecture', layout: 'is-full', caption: 'Vansikha Hotel · Site Film' },
  { src: '/images/gallery/interior-04.webp', cat: 'interiors', layout: 'is-half', caption: '' },
  { src: '/images/projects/royal-homes-4.webp', cat: 'details', layout: 'is-half', caption: 'Facade Rhythm · Row Housing' },
  { src: '/images/projects/vaibhav-tomar-3.jpg', cat: 'interiors', layout: 'is-wide', caption: 'Island Kitchen Articulation' },
  { src: '/images/gallery/interior-07.webp', cat: 'details', layout: 'is-tall', caption: '' },
  { src: '/images/projects/taiyab-1.webp', cat: 'architecture', layout: 'is-full', caption: 'Dr. Taiyab Residence · Greater Noida' },
  { src: '/images/gallery/interior-10.webp', cat: 'interiors', layout: 'is-half', caption: '' },
  { src: '/images/projects/tyagi-1.webp', cat: 'details', layout: 'is-half', caption: 'Tyagi Residence · Screen Detail' },
  { src: '/images/gallery/interior-14.webp', cat: 'interiors', layout: 'is-wide', caption: '' },
  { src: '/images/gallery/interior-18.webp', cat: 'details', layout: 'is-tall', caption: '' },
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
            ${
              it.video
                ? `<video class="db-gal-video" src="${it.video}" poster="${it.poster}" muted loop playsinline preload="metadata" ${prefersReducedMotion ? 'controls' : 'autoplay'} aria-label="${it.caption}"></video>`
                : `<img src="${it.src}" alt="${it.caption || 'Diametric Builds exhibition photograph'}" loading="lazy" />`
            }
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

// 5. Plot Enquiry Form Handler — saves on the server and emails the team (api/enquiry.php)
const enquiryForm = document.getElementById('enquiry-form');
const formStatus = document.getElementById('form-status');
if (enquiryForm) {
  const started = enquiryForm.querySelector('input[name="started"]');
  if (started) started.value = String(Date.now());
  const startBy = enquiryForm.querySelector('input[name="start_by"]');
  if (startBy) { const t = new Date(); startBy.min = new Date(t.getTime() - t.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
  enquiryForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = enquiryForm.querySelector('button[type="submit"]');
    const fd = new FormData(enquiryForm);
    fd.set('page', window.location.pathname);
    // seconds on the page, measured on the visitor's own clock so a wrong clock never loses an enquiry
    fd.set('elapsed', String(Math.max(0, Date.now() - Number(started?.value || 0))));
    const name = String(fd.get('name') || '').trim();
    const setStatus = (msg, state) => {
      if (!formStatus) return;
      formStatus.textContent = msg;
      formStatus.dataset.state = state;
    };
    if (btn) { btn.disabled = true; btn.dataset.label = btn.dataset.label || btn.innerHTML; btn.textContent = 'Sending…'; }
    setStatus('', 'sending');
    try {
      const res = await fetch('/api/enquiry.php', { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setStatus(`Thank you, ${name}. We have your request and will call you shortly.`, 'ok');
        enquiryForm.reset();
        if (started) started.value = String(Date.now());
      } else if (data.error === 'phone') {
        setStatus('Please check the phone number and try again.', 'error');
      } else if (data.error === 'rate') {
        setStatus('We have already received your requests. Our team will call you shortly.', 'ok');
      } else {
        throw new Error(data.error || String(res.status));
      }
    } catch (err) {
      setStatus('Sorry, that did not go through. Please call +91 92668 22566 or email support@diametricbuilds.com.', 'error');
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = btn.dataset.label; }
    }
  });
}

// 6. Preloader-to-Hero Entrance (700ms opacity fade while first hero render is already visible underneath)
function runHeroEntrance() {
  if (!heroStage || prefersReducedMotion) return;
  const master = gsap.timeline();
  master
    .from('.db-reveal-item', { yPercent: 105, opacity: 0, duration: 1.0, stagger: 0.12, ease: 'power3.out' })
    .from('#hero-hairline', { scaleX: 0, duration: 0.85, ease: 'power3.out' }, '-=0.65')
    .from('#hero-tag', { y: 14, opacity: 0, duration: 0.8, ease: 'power3.out' }, '-=0.6')
    .from([mediaSwitcher, scrollCue], { opacity: 0, y: 12, duration: 0.75, stagger: 0.08, ease: 'power2.out' }, '-=0.55');
}

function startPreloaderToHero() {
  if (!preloader) {
    document.body.classList.remove('db-hero-awaiting');
    return;
  }

  const firstHeroImg = heroSlides[0];
  let finished = false;

  const dismissPreloader = () => {
    if (finished) return;
    finished = true;

    if (preloaderBar && !prefersReducedMotion) {
      gsap.to(preloaderBar, {
        scaleX: 1,
        duration: 0.55,
        ease: 'power2.out',
        onComplete: () => {
          preloader.classList.add('is-hidden');
          window.setTimeout(() => {
            preloader.style.display = 'none';
          }, 720);
          runHeroEntrance();
        },
      });
    } else {
      preloader.classList.add('is-hidden');
      preloader.style.display = 'none';
      runHeroEntrance();
    }
  };

  if (firstHeroImg && firstHeroImg.complete) {
    window.setTimeout(dismissPreloader, 120);
  } else {
    firstHeroImg?.addEventListener('load', dismissPreloader, { once: true });
    window.setTimeout(dismissPreloader, 800);
  }
}

startPreloaderToHero();

// 6b. What We Do Full-Bleed Stage Crossfade Switcher
const wwdSlides = Array.from(document.querySelectorAll('#wwd-bg-container .db-wwd-slide'));
const wwdTicks = Array.from(document.querySelectorAll('#wwd-switcher .db-tick-btn'));
const wwdCards = Array.from(document.querySelectorAll('#what-we-do .db-wwd-item[data-wwd-target]'));

function setWwdSlide(index) {
  if (wwdSlides.length === 0) return;
  const target = ((index % wwdSlides.length) + wwdSlides.length) % wwdSlides.length;
  wwdSlides.forEach((slide, i) => slide.classList.toggle('is-active', i === target));
  wwdTicks.forEach((btn, i) => {
    const active = i === target;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

wwdTicks.forEach((btn) => {
  btn.addEventListener('click', () => {
    const idx = Number(btn.getAttribute('data-wwd-index'));
    if (!Number.isNaN(idx)) setWwdSlide(idx);
  });
});

wwdCards.forEach((card) => {
  card.addEventListener('pointerenter', () => {
    const idx = Number(card.getAttribute('data-wwd-target'));
    if (!Number.isNaN(idx)) setWwdSlide(idx);
  });
});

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
    .querySelectorAll('.db-home-section, .db-editorial-section, .db-exhibition-fullscreen, .db-gallery-section, .db-packages-section, .db-inquiry-sticky')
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
  const footerGlass = document.querySelector('.db-footer-glass, .db-foot-b');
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

  // Continuous scroll-linked atmospheric glide across full-bleed stages
  document.querySelectorAll('.db-stage-section:not(.db-inquiry-sticky)').forEach((sec) => {
    const bg = sec.querySelector('.db-stage-bg');
    if (!bg) return;
    gsap.fromTo(
      bg,
      { yPercent: -5 },
      {
        yPercent: 5,
        ease: 'none',
        scrollTrigger: {
          trigger: sec,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.7,
        },
      },
    );
  });

  ScrollTrigger.refresh();

  // Subtle 3D perspective tilt on architectural frames
  const isTouch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  if (!isTouch) {
    document.querySelectorAll('.db-3d-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `translate3d(0, -6px, 18px) rotateX(${(-ny * 4).toFixed(2)}deg) rotateY(${(nx * 4.5).toFixed(2)}deg)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }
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

// Header tucks away after the first section and returns when the pointer
// reaches the top of the window (on touch screens: when scrolling back up).
(function autoHideHeader() {
  if (!topbar) return;
  // Pages with a hero tuck the bar once the hero has gone; the rest after 60% of a screen.
  const firstSection = heroStage || document.querySelector('.db-proj-hero, .pr-hero, .gl-intro');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  let pointerNearTop = false;
  let hideTimer = null;
  let lastY = window.scrollY;
  let scrollShown = false;

  const pastFirstSection = () => {
    const barH = topbar.offsetHeight;
    if (firstSection) {
      const r = firstSection.getBoundingClientRect();
      return r.bottom < barH;
    }
    return window.scrollY > window.innerHeight * 0.6;
  };

  function apply() {
    const keepOpen =
      !pastFirstSection() ||
      (finePointer.matches && pointerNearTop) ||
      (finePointer.matches && topbar.matches(':hover')) ||
      topbar.contains(document.activeElement) ||
      (navDrawer && !navDrawer.hidden) ||
      (!finePointer.matches && scrollShown);
    topbar.classList.toggle('is-tucked', !keepOpen);
    document.body.classList.toggle('db-bar-tucked', !keepOpen);
  }

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (Math.abs(y - lastY) > 8) {
      scrollShown = y < lastY; // scrolling up shows it on touch screens
      lastY = y;
    }
    apply();
  }, { passive: true });

  document.addEventListener('mousemove', (e) => {
    if (!finePointer.matches) return; // taps on touch screens also fire mousemove
    const near = e.clientY < Math.max(96, topbar.offsetHeight + 24);
    if (near) {
      clearTimeout(hideTimer);
      if (!pointerNearTop) { pointerNearTop = true; apply(); }
    } else if (pointerNearTop && !(finePointer.matches && topbar.matches(':hover'))) {
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => { pointerNearTop = false; apply(); }, 500);
    }
  }, { passive: true });
  document.addEventListener('mouseleave', () => { pointerNearTop = false; apply(); });
  topbar.addEventListener('focusin', apply);
  topbar.addEventListener('focusout', () => setTimeout(apply, 0));
  menuToggle?.addEventListener('click', () => setTimeout(apply, 0));
  drawerClose?.addEventListener('click', () => setTimeout(apply, 0));
  window.addEventListener('resize', apply, { passive: true });
  apply();
})();


// tab-title-nudge: a quiet line in the tab while the visitor is away.
(function tabTitleNudge() {
  const original = document.title;
  const away = 'Your hotel is still on the drawing board';
  let t = null;
  document.addEventListener('visibilitychange', () => {
    clearTimeout(t);
    if (document.hidden) t = setTimeout(() => { document.title = away; }, 1500);
    else document.title = original;
  });
})();

// FAQ page: give Google the questions and answers as structured data (kept in step with the page).
(function faqSchema() {
  const items = Array.from(document.querySelectorAll('.db-faq-item'));
  if (!items.length) return;
  const data = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((it) => ({
      '@type': 'Question',
      name: it.querySelector('.db-faq-q')?.textContent.trim() || '',
      acceptedAnswer: { '@type': 'Answer', text: it.querySelector('.db-faq-a')?.textContent.replace(/\s+/g, ' ').trim() || '' },
    })).filter((q) => q.name && q.acceptedAnswer.text),
  };
  const el = document.createElement('script');
  el.type = 'application/ld+json';
  el.textContent = JSON.stringify(data);
  document.head.appendChild(el);
})();
