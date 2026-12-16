# Diametric Builds — Master Villa (2.5D Parallax Website)

A lightweight HTML5 / CSS3 / GSAP + ScrollTrigger **2.5D layered architectural experience** faithfully preserving the *Diametric Builds — Master Villa* coastal pavilion visual identity without Three.js, WebGL, or Blender runtime dependencies.

## Architecture Overview

- **Stack:** Vite `5.4.11`, ES Modules (`src/main.js`, `src/waterEngine.js`), `gsap` `3.12.5` (`ScrollTrigger`), native CSS3 perspective transforms, and HTML5 2D Canvas. Zero WebGL / Three.js / Blender runtime libraries.
- **2.5D Depth Layer Stack (`public/layers/` — `1672 × 941` WebP):**
  1. `layer-05-background.webp` (`depth: 0.16`) — Coastal sky gradient and inpainted distant horizon trees.
  2. `layer-04-interior.webp` (`depth: 0.38`) — Illuminated lounge interior, woven pendant luminaires, and central courtyard atrium tree.
  3. `layer-03-architecture.webp` (`depth: 0.62`) — Continuous travertine ribbon canopy, curved west drum, slender bronze mullions, vertical timber louvers, right bifurcated arch, and stepped travertine walkways.
  4. `layer-02-water.webp` + `layer-02-water-mask.png` (`depth: 0.78`) — Foreground reflecting pool paired with an `836 × 471` HTML5 2D Canvas wave-displacement shimmer engine (`waterEngine.js`, auto-paused when offscreen or under `prefers-reduced-motion`).
  5. `layer-01b-boulders.webp` (`depth: 1.12`) — Foreground coastal boulders and shoreline grasses.
  6. `layer-01a-canopy.webp` (`depth: 1.32`) — Overhanging upper-left backlit foliage canopy with isolated gentle wind sway.
- **Original Authoritative References Preserved:** `DIAMETRIC 3D/References/` remains completely intact.

## Running Locally

```powershell
npm install
npm run dev      # http://127.0.0.1:5173/
npm run build    # Production bundle -> dist/
npm run preview  # Serves dist/ at http://127.0.0.1:5173/
```
