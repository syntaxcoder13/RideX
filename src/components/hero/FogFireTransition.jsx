import React, { useEffect, useRef } from 'react';

/**
 * Deterministic Multi-Octave fBm Turbulent Smoke Sprite Generator.
 * Pre-bakes authentic organic smoky cloud sprites once at mount (168x168
 * offscreen canvases) so rendering runs smoothly at 60fps with zero blur lag.
 */
function createNoiseGrid(size, seed) {
  const grid = new Float32Array(size * size);
  let s = (seed * 16807) % 2147483647;
  for (let i = 0; i < grid.length; i++) {
    s = (s * 48271) % 2147483647;
    grid[i] = (s - 1) / 2147483646;
  }
  return grid;
}

function sampleSmooth(grid, size, x, y) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const x0 = ((xi % size) + size) % size;
  const y0 = ((yi % size) + size) % size;
  const x1 = (x0 + 1) % size;
  const y1 = (y0 + 1) % size;
  const a = grid[y0 * size + x0];
  const b = grid[y0 * size + x1];
  const c = grid[y1 * size + x0];
  const d = grid[y1 * size + x1];
  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
}

function bakeSmokeSprite(seed, rgb) {
  const dim = 168;
  const canvas = document.createElement('canvas');
  canvas.width = dim;
  canvas.height = dim;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(dim, dim);
  const data = img.data;

  const g1 = createNoiseGrid(12, seed + 1);
  const g2 = createNoiseGrid(20, seed + 17);
  const g3 = createNoiseGrid(32, seed + 53);

  const half = dim / 2;
  for (let y = 0; y < dim; y++) {
    for (let x = 0; x < dim; x++) {
      const dx = (x - half) / half;
      const dy = (y - half) / half;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist >= 1.0) continue;

      const radial = Math.pow(1 - dist, 1.9);
      const n1 = sampleSmooth(g1, 12, (x / dim) * 4.2, (y / dim) * 4.2);
      const n2 = sampleSmooth(g2, 20, (x / dim) * 8.5, (y / dim) * 8.5);
      const n3 = sampleSmooth(g3, 32, (x / dim) * 15.0, (y / dim) * 15.0);
      const fbm = n1 * 0.56 + n2 * 0.3 + n3 * 0.14;

      const cloud = Math.max(0, Math.min(1, (fbm - 0.18) * 1.48)) * radial;
      const idx = (y * dim + x) * 4;
      data[idx] = rgb[0];
      data[idx + 1] = rgb[1];
      data[idx + 2] = rgb[2];
      data[idx + 3] = Math.round(cloud * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/**
 * Localized, Low-Lying Under-Tire Smoke Trail.
 *
 * All smoke puffs stay compact and strictly anchored RIGHT UNDER and JUST
 * BEHIND the spinning front & rear tires—rising only to lower-skirt height,
 * traveling completely off-screen left WITH the bus, and never covering the
 * headline, bus windows, or full viewport.
 */
export const FogFireTransition = React.forwardRef(function FogFireTransition(
  { smokeStateRef, busScrollRef, busIntroRef },
  ref
) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return undefined;

    const isMobile = window.innerWidth < 768;

    const palettes = [
      [212, 216, 222],
      [176, 180, 188],
      [136, 140, 148],
      [98, 102, 110],
      [194, 197, 202],
      [76, 80, 88],
    ];
    const sprites = palettes.map((rgb, i) => bakeSmokeSprite(11 + i * 37, rgb));

    // 100% localized tire-contact smoke puffs (no full-screen upper fog!)
    const totalPuffs = isMobile ? 36 : 64;
    const puffs = Array.from({ length: totalPuffs }, (_, i) => {
      const r1 = Math.sin(i * 127.1 + 31.7) * 43758.5453;
      const a = r1 - Math.floor(r1);
      const r2 = Math.sin(i * 269.5 + 18.3) * 43758.5453;
      const b = r2 - Math.floor(r2);
      const r3 = Math.sin(i * 419.2 + 94.1) * 43758.5453;
      const c = r3 - Math.floor(r3);
      const r4 = Math.sin(i * 93.7 + 7.9) * 43758.5453;
      const d = r4 - Math.floor(r4);

      return {
        spriteIdx: i % sprites.length,
        wheel: i % 2 === 0 ? 'front' : 'rear',
        // Cycles staggered smoothly while bus rolls left (0.07 -> 0.72)
        birth: 0.07 + (i / totalPuffs) * 0.56,
        lifeSpan: 0.2 + a * 0.16,
        // Compact trail strictly behind the spinning tire (in bus-width units)
        trailLag: 0.02 + a * 0.22,
        // Stays low along the road / wheel arch line (in bus-height units)
        liftHeight: 0.06 + b * 0.24,
        // Realistic compact cloud sizing relative to bus width (NOT screen width!)
        baseSize: 0.055 + c * 0.035,
        growSize: 0.09 + d * 0.085,
        rotStart: a * Math.PI * 2,
        rotSpeed: (b - 0.5) * 2.4,
        maxAlpha: 0.3 + c * 0.24,
        swayPhase: d * Math.PI * 2,
      };
    });

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    let rafId = null;
    let time = 0;

    const render = () => {
      rafId = requestAnimationFrame(render);
      const progress = smokeStateRef?.current?.progress ?? 0;

      if (progress <= 0.07 || progress >= 0.94) {
        ctx.clearRect(0, 0, width, height);
        return;
      }

      const introRect = busIntroRef?.current?.getBoundingClientRect();
      if (!introRect || introRect.width <= 0) {
        ctx.clearRect(0, 0, width, height);
        return;
      }

      // Exact live tire-to-road contact points moving with the bus
      const busW = introRect.width;
      const busH = introRect.height;
      const frontTireX = introRect.left + busW * 0.25;
      const rearTireX = introRect.left + busW * 0.757;
      const tireBottomY = introRect.top + busH * 0.945;

      // Stop drawing once the entire bus + short trail leaves the left edge
      if (rearTireX < -busW * 0.45) {
        ctx.clearRect(0, 0, width, height);
        return;
      }

      time += 0.012;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < puffs.length; i++) {
        const p = puffs[i];
        // Repeating puff lifecycle tied tightly to scroll progress while driving
        const elapsed = progress - p.birth;
        if (elapsed <= 0) continue;

        const cycleAge = (elapsed % p.lifeSpan) / p.lifeSpan;
        const ease = 1 - Math.pow(1 - cycleAge, 2.0);

        const size = (p.baseSize + ease * p.growSize) * busW;
        const swayX = Math.sin(time * 1.1 + p.swayPhase) * 6;
        const swayY = Math.cos(time * 0.85 + p.swayPhase) * 3;

        // Strictly anchored behind its own tire & travels LEFT with the bus
        const originX = p.wheel === 'front' ? frontTireX : rearTireX;
        const px = originX + ease * busW * p.trailLag + swayX;
        // Stays low near tire bottom / lower wheel arch only!
        const py = tireBottomY - ease * busH * p.liftHeight + swayY;

        // Smooth birth & dissipation envelope so smoke never freezes abruptly
        const fadeIn = Math.min(1, cycleAge * 5.0);
        const fadeOut = Math.pow(1 - cycleAge, 1.35);
        const driveEnvelope =
          Math.min(1, (progress - 0.07) * 14) *
          Math.max(0, Math.min(1, (0.88 - progress) * 5));
        const alpha = fadeIn * fadeOut * driveEnvelope * p.maxAlpha;

        if (alpha <= 0.008) continue;

        // Draw slightly squashed horizontally like realistic ground-hugging tire smoke
        ctx.save();
        ctx.globalAlpha = Math.min(0.62, alpha);
        ctx.translate(px, py);
        ctx.rotate(p.rotStart + ease * p.rotSpeed);
        ctx.scale(1.25, 0.72);
        ctx.drawImage(sprites[p.spriteIdx], -size / 2, -size / 2, size, size);
        ctx.restore();
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [smokeStateRef, busScrollRef, busIntroRef]);

  return (
    <div ref={ref} className="rx-smoke-stage" aria-hidden="true">
      <canvas ref={canvasRef} className="rx-smoke-canvas" />
    </div>
  );
});
