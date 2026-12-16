/**
 * Lightweight Photorealistic 2D Canvas Water Ripple Engine
 * Uses half-resolution scanline wave displacement over the aligned photographic pool pixels
 * (layer-02-water.webp masked strictly by layer-02-water-mask.png). Zero WebGL required.
 */
export function initWaterEngine({ canvas, staticFallback, heroStage, reducedMotion }) {
  if (!canvas || reducedMotion) {
    if (canvas) canvas.style.display = 'none';
    return () => {};
  }

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return () => {};

  const workW = 836;
  const workH = 471;
  canvas.width = workW;
  canvas.height = workH;

  let srcPixels = null;
  let maskAlpha = null;
  let outImg = ctx.createImageData(workW, workH);
  let rafId = 0;
  let active = true;
  let inView = true;
  let startTime = performance.now();
  let lastFrameTime = 0;

  const waterImg = new Image();
  const maskImg = new Image();
  let loadedCount = 0;

  function onAssetLoad() {
    loadedCount += 1;
    if (loadedCount < 2) return;

    const off = document.createElement('canvas');
    off.width = workW;
    off.height = workH;
    const octx = off.getContext('2d', { willReadFrequently: true });
    if (!octx) return;

    octx.drawImage(waterImg, 0, 0, workW, workH);
    srcPixels = new Uint8ClampedArray(octx.getImageData(0, 0, workW, workH).data);

    octx.clearRect(0, 0, workW, workH);
    octx.drawImage(maskImg, 0, 0, workW, workH);
    const mData = octx.getImageData(0, 0, workW, workH).data;
    maskAlpha = new Uint8Array(workW * workH);
    for (let i = 0; i < workW * workH; i += 1) {
      maskAlpha[i] = mData[i * 4];
    }

    // Hide duplicate static layer once live canvas buffer is primed
    if (staticFallback) staticFallback.style.opacity = '0';
    rafId = requestAnimationFrame(tick);
  }

  waterImg.onload = onAssetLoad;
  maskImg.onload = onAssetLoad;
  waterImg.src = '/layers/layer-02-water.webp';
  maskImg.src = '/layers/layer-02-water-mask.png';

  const poolTopY = Math.floor(workH * 0.72);
  const poolRows = workH - poolTopY;

  function tick(now) {
    if (!active) return;
    rafId = requestAnimationFrame(tick);
    if (!inView || !srcPixels || !maskAlpha) return;

    // Gentle ~30fps cap keeps main thread completely free for buttery GSAP scroll
    if (now - lastFrameTime < 30) return;
    lastFrameTime = now;

    const t = (now - startTime) * 0.001;
    const dst = outImg.data;
    dst.set(srcPixels);

    for (let y = poolTopY; y < workH; y += 1) {
      const depthNorm = (y - poolTopY) / Math.max(1, poolRows);
      // Perspective-scaled gentle multi-frequency wave offset (0.35 px horizon -> ~1.9 px foreground)
      const amp = 0.35 + Math.pow(depthNorm, 1.35) * 1.55;
      const waveA = Math.sin(y * 0.34 - t * 1.55);
      const waveB = Math.sin(y * 0.61 + t * 1.08);
      const rowOffset = (waveA * 0.65 + waveB * 0.35) * amp;

      // Subtle breathing vertical & specular brightness variation across ripples
      const shimmer = 1.0 + (Math.cos(y * 0.42 - t * 1.75) * 0.022 * (0.4 + depthNorm));
      const rowStart = y * workW;

      for (let x = 220; x < workW; x += 1) {
        const m = maskAlpha[rowStart + x];
        if (m < 14) continue;

        const localRipple = Math.sin(x * 0.032 + y * 0.25 + t * 1.15) * 0.45 * amp;
        const sx = Math.max(0, Math.min(workW - 1, Math.round(x + rowOffset + localRipple)));
        const srcIdx = (rowStart + sx) * 4;
        const dstIdx = (rowStart + x) * 4;

        dst[dstIdx] = Math.min(255, srcPixels[srcIdx] * shimmer);
        dst[dstIdx + 1] = Math.min(255, srcPixels[srcIdx + 1] * shimmer);
        dst[dstIdx + 2] = Math.min(255, srcPixels[srcIdx + 2] * shimmer);
        dst[dstIdx + 3] = m;
      }
    }

    ctx.putImageData(outImg, 0, 0);
  }

  let io = null;
  if (heroStage && typeof IntersectionObserver !== 'undefined') {
    io = new IntersectionObserver(
      (entries) => {
        if (entries[0]) inView = entries[0].isIntersecting;
      },
      { threshold: 0.02 },
    );
    io.observe(heroStage);
  }

  return () => {
    active = false;
    if (rafId) cancelAnimationFrame(rafId);
    io?.disconnect();
  };
}
