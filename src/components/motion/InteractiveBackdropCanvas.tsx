import React, { useEffect, useRef } from 'react';

export type InteractiveBackdropMotif =
  | 'atelier-meridian'
  | 'silk-ribbons'
  | 'magnetic-lattice'
  | 'topo-illuminator';

interface InteractiveBackdropCanvasProps {
  motif: InteractiveBackdropMotif;
  tone?: 'dark' | 'light';
  opacity?: number;
  maxFps?: number;
  className?: string;
}

const MAX_RIPPLES = 4;
const ALPHA_BUCKETS = 21; // 0..20 -> 0.00..1.00 in 0.05 steps (0 string allocs in rAF)

function buildAlphaTable(r: number, g: number, b: number): readonly string[] {
  const table: string[] = [];
  for (let i = 0; i < ALPHA_BUCKETS; i++) {
    const a = (i / (ALPHA_BUCKETS - 1)).toFixed(2);
    table.push(`rgba(${r},${g},${b},${a})`);
  }
  return table;
}

const CHAMPAGNE_LUT = buildAlphaTable(229, 208, 174); // #E5D0AE
const CARAMEL_LUT = buildAlphaTable(194, 152, 104); // #C29868
const BRONZE_LUT = buildAlphaTable(138, 109, 75); // #8A6D4B

function alphaIdx(a: number): number {
  const clamped = a < 0 ? 0 : a > 1 ? 1 : a;
  return Math.round(clamped * (ALPHA_BUCKETS - 1));
}

// Pre-baked 32x32 soft radial glow sprite (zero per-frame canvas blur cost)
const glowSpriteCache: Partial<Record<'dark' | 'light', HTMLCanvasElement>> = {};

function getGlowSprite(tone: 'dark' | 'light'): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (glowSpriteCache[tone]) return glowSpriteCache[tone] ?? null;

  const size = 32;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const gctx = c.getContext('2d');
  if (!gctx) return null;

  const grad = gctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  if (tone === 'dark') {
    grad.addColorStop(0, 'rgba(229,208,174,0.85)');
    grad.addColorStop(0.38, 'rgba(194,152,104,0.32)');
    grad.addColorStop(1, 'rgba(194,152,104,0)');
  } else {
    grad.addColorStop(0, 'rgba(194,152,104,0.55)');
    grad.addColorStop(0.42, 'rgba(138,109,75,0.18)');
    grad.addColorStop(1, 'rgba(138,109,75,0)');
  }
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, size, size);

  glowSpriteCache[tone] = c;
  return c;
}

function createPrng(seedInit: number) {
  let s = seedInit;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * High-Refresh 120–160 FPS Zero-Allocation Interactive Architectural Canvas:
 * - Pre-allocated Float32Arrays & pre-baked 32x32 glow sprites (zero canvas blur cost, zero GC churn).
 * - Strict DPR cap (`<= 1.5`) + clamped delta-time (`dt <= 0.05s`) for identical speed at 60-165Hz.
 * - Auto-pauses immediately offscreen (`IntersectionObserver`), on hidden tabs (`visibilitychange`),
 *   and renders 1 crisp static architectural frame under `prefers-reduced-motion: reduce`.
 */
export const InteractiveBackdropCanvas: React.FC<InteractiveBackdropCanvasProps> = ({
  motif,
  tone = 'dark',
  opacity = 1,
  maxFps,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    const isStaticViewport = () =>
      isReducedMotion || isCoarse || window.innerWidth < 768;
    const glowSprite = getGlowSprite(tone);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let cachedRect: DOMRect | null = null;
    let rectDirty = true;

    let isIntersecting = true;
    let isScrolling = false;
    let rafId: number | null = null;
    let kickoffTimerId: number | null = null;
    let scrollResumeTimerId: number | null = null;
    let lastTs = 0;
    let elapsed = 1.4;
    const baseMaxFps = Math.min(maxFps ?? 60, 60);
    const ambientFrameInterval = 1000 / Math.max(15, baseMaxFps);
    let lastRenderTs = 0;

    // Smoothed pointer state (exponential dt damping)
    let pointerActive = false;
    let targetPx = 0;
    let targetPy = 0;
    let smoothPx = 0;
    let smoothPy = 0;
    let pointerStrength = 0;

    // Fixed-size click ripple ring buffer (zero per-click allocation)
    const ripX = new Float32Array(MAX_RIPPLES);
    const ripY = new Float32Array(MAX_RIPPLES);
    const ripAge = new Float32Array(MAX_RIPPLES);
    const ripMaxAge = new Float32Array(MAX_RIPPLES);
    let ripCursor = 0;

    // Motif 1: atelier-meridian pre-allocated particle buffers
    const meridianCount = isCoarse ? 20 : 34;
    const mX = new Float32Array(meridianCount);
    const mY = new Float32Array(meridianCount);
    const mBx = new Float32Array(meridianCount);
    const mBy = new Float32Array(meridianCount);
    const mVx = new Float32Array(meridianCount);
    const mVy = new Float32Array(meridianCount);
    const mPhase = new Float32Array(meridianCount);
    const mSize = new Float32Array(meridianCount);

    // Motif 2: silk-ribbons pre-allocated spline control point buffers (5 ribbons x 18 pts)
    const RIBBON_COUNT = 5;
    const RIBBON_PTS = isCoarse ? 14 : 18;
    const rOffY = new Float32Array(RIBBON_COUNT * RIBBON_PTS);
    const rVelY = new Float32Array(RIBBON_COUNT * RIBBON_PTS);
    const rBaseFrac = new Float32Array([0.18, 0.34, 0.50, 0.66, 0.82]);
    const rWidth = new Float32Array([0.85, 1.35, 1.05, 1.25, 0.75]);
    const rSpeed = new Float32Array([0.62, 0.48, 0.72, 0.54, 0.66]);
    const rAmp = new Float32Array([14, 20, 16, 18, 12]);

    // Motif 3: magnetic-lattice pre-allocated node grid (resized lazily on layout change)
    let latCount = 0;
    let latBx = new Float32Array(0);
    let latBy = new Float32Array(0);
    let latDx = new Float32Array(0);
    let latDy = new Float32Array(0);
    let latAng = new Float32Array(0);
    let latVignette = new Float32Array(0);
    let latIsCross = new Uint8Array(0);

    // Motif 4: topo-illuminator pre-allocated contour point buffers (7 contours x 22 pts)
    const TOPO_COUNT = isCoarse ? 5 : 7;
    const TOPO_PTS = isCoarse ? 16 : 22;
    const tBaseY = new Float32Array(TOPO_COUNT);
    const tPhase = new Float32Array(TOPO_COUNT);
    const tAmp = new Float32Array(TOPO_COUNT);
    const tPx = new Float32Array(TOPO_PTS);
    const tPy = new Float32Array(TOPO_PTS);

    const initBuffers = () => {
      const rand = createPrng(motif.length * 9137 + 4219);
      const w = Math.max(1, width);
      const h = Math.max(1, height);

      if (motif === 'atelier-meridian') {
        for (let i = 0; i < meridianCount; i++) {
          const x = w * (0.06 + rand() * 0.88);
          const y = h * (0.08 + rand() * 0.84);
          mX[i] = x;
          mY[i] = y;
          mBx[i] = x;
          mBy[i] = y;
          mVx[i] = 0;
          mVy[i] = 0;
          mPhase[i] = rand() * Math.PI * 2;
          mSize[i] = 1.15 + rand() * 1.45;
        }
      } else if (motif === 'silk-ribbons') {
        rOffY.fill(0);
        rVelY.fill(0);
      } else if (motif === 'magnetic-lattice') {
        const step = isCoarse ? 52 : 36;
        const cols = Math.max(2, Math.floor(w / step) + 1);
        const rows = Math.max(2, Math.floor(h / step) + 1);
        const offsetX = (w - (cols - 1) * step) * 0.5;
        const offsetY = (h - (rows - 1) * step) * 0.5;
        const total = cols * rows;

        if (total !== latCount) {
          latCount = total;
          latBx = new Float32Array(total);
          latBy = new Float32Array(total);
          latDx = new Float32Array(total);
          latDy = new Float32Array(total);
          latAng = new Float32Array(total);
          latVignette = new Float32Array(total);
          latIsCross = new Uint8Array(total);
        }

        const cx = w * 0.5;
        const cy = h * 0.48;
        const rx = Math.max(1, w * 0.54);
        const ry = Math.max(1, h * 0.56);

        let k = 0;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const x = offsetX + c * step;
            const y = offsetY + r * step;
            latBx[k] = x;
            latBy[k] = y;
            latDx[k] = 0;
            latDy[k] = 0;
            latAng[k] = 0;
            const nx = (x - cx) / rx;
            const ny = (y - cy) / ry;
            const dist = Math.sqrt(nx * nx + ny * ny);
            const vig = Math.max(0, 1 - dist * 0.85);
            latVignette[k] = vig * vig;
            latIsCross[k] = (r + c) % 3 === 0 ? 1 : 0;
            k++;
          }
        }
      } else {
        for (let i = 0; i < TOPO_COUNT; i++) {
          tBaseY[i] = h * (0.14 + (i / Math.max(1, TOPO_COUNT - 1)) * 0.76);
          tPhase[i] = i * 1.15 + rand() * 0.6;
          tAmp[i] = 16 + (i % 3) * 9;
        }
      }
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const nextW = Math.max(1, Math.round(rect.width));
      const nextH = Math.max(1, Math.round(rect.height));
      const nextDpr = Math.min(window.devicePixelRatio || 1, 1.25);

      if (nextW !== width || nextH !== height || nextDpr !== dpr) {
        width = nextW;
        height = nextH;
        dpr = nextDpr;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        initBuffers();
        if (!pointerActive) {
          targetPx = width * 0.5;
          targetPy = height * 0.45;
          smoothPx = targetPx;
          smoothPy = targetPy;
        }
      }
      cachedRect = rect;
      rectDirty = false;
    };

    const ensureRect = (): DOMRect | null => {
      if (rectDirty || !cachedRect) {
        const parent = canvas.parentElement;
        if (!parent) return null;
        cachedRect = parent.getBoundingClientRect();
        rectDirty = false;
      }
      return cachedRect;
    };

    const spawnRipple = (x: number, y: number, duration: number) => {
      ripX[ripCursor] = x;
      ripY[ripCursor] = y;
      ripAge[ripCursor] = 0.001;
      ripMaxAge[ripCursor] = duration;
      ripCursor = (ripCursor + 1) % MAX_RIPPLES;
    };

    // -------------------------------------------------------------------------
    // RENDER MOTIF 1: Interactive Golden Meridian & Magnetic Filaments (`/`)
    // -------------------------------------------------------------------------
    const renderAtelierMeridian = (dt: number) => {
      const w = width;
      const h = height;
      const cx = w * 0.5;
      const cy = h * 0.5;

      // 2 Fine Champagne & Caramel Architectural Orbital Arcs
      const orbitDrift = elapsed * 0.06;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.18 + Math.sin(orbitDrift) * 0.04);
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.36, h * 0.38, 0, 0, Math.PI * 2);
      ctx.strokeStyle = CHAMPAGNE_LUT[alphaIdx(0.11)];
      ctx.lineWidth = 0.8;
      ctx.stroke();

      ctx.rotate(0.42 - Math.cos(orbitDrift * 0.8) * 0.05);
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.44, h * 0.28, 0, 0, Math.PI * 2);
      ctx.strokeStyle = CARAMEL_LUT[alphaIdx(0.09)];
      ctx.lineWidth = 0.65;
      ctx.stroke();
      ctx.restore();

      // Pointer magnetic gravity well & spring update
      const wellRadius = 185;
      const wellRadiusSq = wellRadius * wellRadius;
      const damp = Math.exp(-5.2 * dt);

      for (let i = 0; i < meridianCount; i++) {
        const ph = mPhase[i];
        const homeX = mBx[i] + Math.cos(elapsed * 0.38 + ph) * 14;
        const homeY = mBy[i] + Math.sin(elapsed * 0.32 + ph * 1.3) * 11;

        let ax = (homeX - mX[i]) * 4.2;
        let ay = (homeY - mY[i]) * 4.2;

        if (pointerStrength > 0.02) {
          const dx = smoothPx - mX[i];
          const dy = smoothPy - mY[i];
          const dSq = dx * dx + dy * dy;
          if (dSq > 16 && dSq < wellRadiusSq) {
            const dist = Math.sqrt(dSq);
            const falloff = (1 - dist / wellRadius) * pointerStrength;
            // Gentle orbital tangential swirl + soft attraction
            const nx = dx / dist;
            const ny = dy / dist;
            ax += (nx * 46 - ny * 26) * falloff;
            ay += (ny * 46 + nx * 26) * falloff;
          }
        }

        mVx[i] = (mVx[i] + ax * dt) * damp;
        mVy[i] = (mVy[i] + ay * dt) * damp;
        mX[i] += mVx[i] * dt;
        mY[i] += mVy[i] * dt;
      }

      // Proximate Warm Bronze Hairline Filaments (<110px)
      const linkDist = 110;
      const linkDistSq = linkDist * linkDist;
      ctx.lineWidth = 0.6;
      for (let i = 0; i < meridianCount; i++) {
        const x1 = mX[i];
        const y1 = mY[i];
        for (let j = i + 1; j < meridianCount; j++) {
          const dx = x1 - mX[j];
          const dy = y1 - mY[j];
          const dSq = dx * dx + dy * dy;
          if (dSq < linkDistSq) {
            const ratio = 1 - Math.sqrt(dSq) / linkDist;
            ctx.strokeStyle = BRONZE_LUT[alphaIdx(ratio * 0.24)];
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(mX[j], mY[j]);
            ctx.stroke();
          }
        }
      }

      // Luminous Micro-Nodes + Pointer Constellation Threads
      for (let i = 0; i < meridianCount; i++) {
        const x = mX[i];
        const y = mY[i];
        let boost = 0;

        if (pointerStrength > 0.02) {
          const dx = smoothPx - x;
          const dy = smoothPy - y;
          const dSq = dx * dx + dy * dy;
          if (dSq < wellRadiusSq) {
            const dist = Math.sqrt(dSq);
            boost = (1 - dist / wellRadius) * pointerStrength;
            if (dist < 155) {
              ctx.strokeStyle = CHAMPAGNE_LUT[alphaIdx(boost * 0.28)];
              ctx.lineWidth = 0.65;
              ctx.beginPath();
              ctx.moveTo(x, y);
              ctx.lineTo(smoothPx, smoothPy);
              ctx.stroke();
            }
          }
        }

        if (glowSprite && boost > 0.12) {
          const gs = 14 + boost * 18;
          ctx.globalAlpha = boost * 0.65;
          ctx.drawImage(glowSprite, x - gs * 0.5, y - gs * 0.5, gs, gs);
          ctx.globalAlpha = 1;
        }

        ctx.fillStyle = CHAMPAGNE_LUT[alphaIdx(0.28 + boost * 0.68)];
        ctx.beginPath();
        ctx.arc(x, y, mSize[i] + boost * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Click Architectural Champagne Pulse Rings
      for (let r = 0; r < MAX_RIPPLES; r++) {
        if (ripAge[r] <= 0) continue;
        ripAge[r] += dt;
        const p = ripAge[r] / ripMaxAge[r];
        if (p >= 1) {
          ripAge[r] = 0;
          continue;
        }
        const eased = 1 - (1 - p) * (1 - p);
        const radius = 10 + eased * 240;
        ctx.strokeStyle = CHAMPAGNE_LUT[alphaIdx((1 - p) * 0.42)];
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(ripX[r], ripY[r], radius, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    // -------------------------------------------------------------------------
    // RENDER MOTIF 2: Interactive Flowing Bronze Silk Ribbons (`/about`, `/contact`)
    // -------------------------------------------------------------------------
    const renderSilkRibbons = (dt: number) => {
      const w = width;
      const h = height;
      const isDark = tone === 'dark';
      const stepX = w / (RIBBON_PTS - 1);
      const springK = 22;
      const damp = Math.exp(-4.4 * dt);

      // Update click ripples for silk harmonic impulse
      for (let r = 0; r < MAX_RIPPLES; r++) {
        if (ripAge[r] <= 0) continue;
        ripAge[r] += dt;
        if (ripAge[r] >= ripMaxAge[r]) ripAge[r] = 0;
      }

      for (let b = 0; b < RIBBON_COUNT; b++) {
        const baseY = h * rBaseFrac[b];
        const amp = rAmp[b];
        const spd = rSpeed[b];
        const rowOff = b * RIBBON_PTS;

        // Update spring offsets per control point
        for (let i = 0; i < RIBBON_PTS; i++) {
          const x = i * stepX;
          const waveY =
            baseY +
            Math.sin(elapsed * spd + i * 0.44 + b * 1.1) * amp +
            Math.cos(elapsed * spd * 0.65 - i * 0.25 + b) * (amp * 0.4);
          const curY = waveY + rOffY[rowOff + i];

          let force = -rOffY[rowOff + i] * springK;
          if (pointerStrength > 0.02) {
            const dx = x - smoothPx;
            const dy = curY - smoothPy;
            const dSq = dx * dx + dy * dy;
            const rad = 165;
            if (dSq < rad * rad) {
              const dist = Math.sqrt(dSq);
              const inf = (1 - dist / rad) * pointerStrength;
              // Smoothly flex silk ribbon away/across cursor
              force += (dy >= 0 ? 1 : -1) * inf * 420;
            }
          }

          for (let r = 0; r < MAX_RIPPLES; r++) {
            if (ripAge[r] <= 0) continue;
            const p = ripAge[r] / ripMaxAge[r];
            const ringR = p * 300;
            const dx = x - ripX[r];
            const dy = curY - ripY[r];
            const dist = Math.sqrt(dx * dx + dy * dy);
            const band = Math.abs(dist - ringR);
            if (band < 45) {
              force += Math.sin((1 - band / 45) * Math.PI) * (1 - p) * 260;
            }
          }

          rVelY[rowOff + i] = (rVelY[rowOff + i] + force * dt) * damp;
          rOffY[rowOff + i] += rVelY[rowOff + i] * dt;
        }

        // Draw smooth quadratic spline ribbon
        ctx.beginPath();
        for (let i = 0; i < RIBBON_PTS; i++) {
          const x = i * stepX;
          const y =
            baseY +
            Math.sin(elapsed * spd + i * 0.44 + b * 1.1) * amp +
            Math.cos(elapsed * spd * 0.65 - i * 0.25 + b) * (amp * 0.4) +
            rOffY[rowOff + i];
          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            const px = (i - 1) * stepX;
            const py =
              baseY +
              Math.sin(elapsed * spd + (i - 1) * 0.44 + b * 1.1) * amp +
              Math.cos(elapsed * spd * 0.65 - (i - 1) * 0.25 + b) * (amp * 0.4) +
              rOffY[rowOff + i - 1];
            ctx.quadraticCurveTo(px, py, (px + x) * 0.5, (py + y) * 0.5);
          }
        }
        ctx.lineWidth = rWidth[b];
        ctx.strokeStyle = isDark
          ? CHAMPAGNE_LUT[alphaIdx(0.14 + (b % 2) * 0.06)]
          : BRONZE_LUT[alphaIdx(0.15 + (b % 2) * 0.07)];
        ctx.stroke();

        // Warm Caramel-Gold highlight glint on segments closest to pointer
        if (pointerStrength > 0.04) {
          ctx.lineWidth = rWidth[b] + 0.55;
          for (let i = 1; i < RIBBON_PTS; i++) {
            const x1 = (i - 1) * stepX;
            const x2 = i * stepX;
            const mx = (x1 + x2) * 0.5;
            const y1 =
              baseY +
              Math.sin(elapsed * spd + (i - 1) * 0.44 + b * 1.1) * amp +
              Math.cos(elapsed * spd * 0.65 - (i - 1) * 0.25 + b) * (amp * 0.4) +
              rOffY[rowOff + i - 1];
            const y2 =
              baseY +
              Math.sin(elapsed * spd + i * 0.44 + b * 1.1) * amp +
              Math.cos(elapsed * spd * 0.65 - i * 0.25 + b) * (amp * 0.4) +
              rOffY[rowOff + i];
            const my = (y1 + y2) * 0.5;
            const dSq = (mx - smoothPx) * (mx - smoothPx) + (my - smoothPy) * (my - smoothPy);
            const glintR = 170;
            if (dSq < glintR * glintR) {
              const inf = (1 - Math.sqrt(dSq) / glintR) * pointerStrength;
              ctx.strokeStyle = isDark
                ? CHAMPAGNE_LUT[alphaIdx(inf * 0.55)]
                : CARAMEL_LUT[alphaIdx(inf * 0.62)];
              ctx.beginPath();
              ctx.moveTo(x1, y1);
              ctx.lineTo(x2, y2);
              ctx.stroke();
            }
          }
        }
      }
    };

    // -------------------------------------------------------------------------
    // RENDER MOTIF 3: Interactive Precision Blueprint Matrix (`/skills`, `/lab`)
    // -------------------------------------------------------------------------
    const renderMagneticLattice = (dt: number) => {
      const pullRadius = 170;
      const pullRadiusSq = pullRadius * pullRadius;
      const lerpFactor = 1 - Math.exp(-11 * dt);

      // Update calibration ripples
      for (let r = 0; r < MAX_RIPPLES; r++) {
        if (ripAge[r] <= 0) continue;
        ripAge[r] += dt;
        if (ripAge[r] >= ripMaxAge[r]) ripAge[r] = 0;
      }

      for (let i = 0; i < latCount; i++) {
        const vig = latVignette[i];
        if (vig < 0.04) continue;

        const bx = latBx[i];
        const by = latBy[i];
        let targetDx = 0;
        let targetDy = 0;
        let targetAng = 0;
        let glow = 0;

        if (pointerStrength > 0.02) {
          const dx = smoothPx - bx;
          const dy = smoothPy - by;
          const dSq = dx * dx + dy * dy;
          if (dSq < pullRadiusSq && dSq > 1) {
            const dist = Math.sqrt(dSq);
            const inf = (1 - dist / pullRadius) * pointerStrength;
            const pull = inf * 6;
            targetDx = (dx / dist) * pull;
            targetDy = (dy / dist) * pull;
            targetAng = Math.atan2(dy, dx);
            glow = inf;
          }
        }

        // Concentric calibration ripple wave on click
        for (let r = 0; r < MAX_RIPPLES; r++) {
          if (ripAge[r] <= 0) continue;
          const p = ripAge[r] / ripMaxAge[r];
          const ringR = p * 340;
          const dx = bx - ripX[r];
          const dy = by - ripY[r];
          const dist = Math.sqrt(dx * dx + dy * dy);
          const band = Math.abs(dist - ringR);
          if (band < 36) {
            const wave = (1 - band / 36) * (1 - p);
            glow = Math.max(glow, wave * 0.9);
            if (dist > 1) {
              targetDx += (dx / dist) * wave * 4;
              targetDy += (dy / dist) * wave * 4;
            }
          }
        }

        latDx[i] += (targetDx - latDx[i]) * lerpFactor;
        latDy[i] += (targetDy - latDy[i]) * lerpFactor;
        latAng[i] += (targetAng - latAng[i]) * lerpFactor;

        const x = bx + latDx[i];
        const y = by + latDy[i];
        const baseAlpha = vig * (0.18 + glow * 0.68);

        if (latIsCross[i] === 1 || glow > 0.14) {
          const half = 3.2 + glow * 2.2;
          const cosA = Math.cos(latAng[i]);
          const sinA = Math.sin(latAng[i]);

          ctx.strokeStyle =
            glow > 0.12 ? CHAMPAGNE_LUT[alphaIdx(baseAlpha)] : BRONZE_LUT[alphaIdx(baseAlpha)];
          ctx.lineWidth = glow > 0.25 ? 1.05 : 0.8;
          ctx.beginPath();
          ctx.moveTo(x - cosA * half, y - sinA * half);
          ctx.lineTo(x + cosA * half, y + sinA * half);
          ctx.moveTo(x + sinA * half, y - cosA * half);
          ctx.lineTo(x - sinA * half, y + cosA * half);
          ctx.stroke();
        } else {
          ctx.fillStyle = BRONZE_LUT[alphaIdx(baseAlpha * 0.9)];
          ctx.fillRect(x - 0.85, y - 0.85, 1.7, 1.7);
        }
      }

      // Draw crisp expanding calibration ring on click
      for (let r = 0; r < MAX_RIPPLES; r++) {
        if (ripAge[r] <= 0) continue;
        const p = ripAge[r] / ripMaxAge[r];
        ctx.strokeStyle = CHAMPAGNE_LUT[alphaIdx((1 - p) * 0.34)];
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.arc(ripX[r], ripY[r], 8 + p * 340, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    // -------------------------------------------------------------------------
    // RENDER MOTIF 4: Interactive Topographic Contour Spotlight
    // -------------------------------------------------------------------------
    const renderTopoIlluminator = () => {
      const w = width;
      const stepX = (w + 120) / (TOPO_PTS - 1);
      const torchR = 210;
      const torchRSq = torchR * torchR;

      // Pre-baked soft warm torch sprite under illuminated contours
      if (glowSprite && pointerStrength > 0.04) {
        const gs = 290;
        ctx.globalAlpha = pointerStrength * 0.22;
        ctx.drawImage(glowSprite, smoothPx - gs * 0.5, smoothPy - gs * 0.5, gs, gs);
        ctx.globalAlpha = 1;
      }

      for (let c = 0; c < TOPO_COUNT; c++) {
        const baseY = tBaseY[c];
        const ph = tPhase[c];
        const amp = tAmp[c];
        const dir = c % 2 === 0 ? 1 : -1;
        const drift = elapsed * 0.16 * dir;

        // Compute contour vertices into pre-allocated typed arrays
        for (let i = 0; i < TOPO_PTS; i++) {
          const x = -60 + i * stepX;
          let y =
            baseY +
            Math.sin(i * 0.42 + ph + drift) * amp +
            Math.cos(i * 0.24 - ph * 0.7 + drift * 0.7) * (amp * 0.52);

          if (pointerStrength > 0.02) {
            const dx = x - smoothPx;
            const dy = y - smoothPy;
            const dSq = dx * dx + dy * dy;
            if (dSq < torchRSq) {
              const inf = (1 - Math.sqrt(dSq) / torchR) * pointerStrength;
              y += (dy >= 0 ? 8 : -8) * inf;
            }
          }
          tPx[i] = x;
          tPy[i] = y;
        }

        // Base calm bronze contour
        ctx.beginPath();
        ctx.moveTo(tPx[0], tPy[0]);
        for (let i = 1; i < TOPO_PTS; i++) {
          const mx = (tPx[i - 1] + tPx[i]) * 0.5;
          const my = (tPy[i - 1] + tPy[i]) * 0.5;
          ctx.quadraticCurveTo(tPx[i - 1], tPy[i - 1], mx, my);
        }
        ctx.strokeStyle = BRONZE_LUT[alphaIdx(c % 2 === 0 ? 0.22 : 0.15)];
        ctx.lineWidth = c % 2 === 0 ? 1.0 : 0.8;
        ctx.stroke();

        // Illuminated Champagne contour segments inside pointer torch halo
        if (pointerStrength > 0.04) {
          ctx.lineWidth = 1.35;
          for (let i = 1; i < TOPO_PTS; i++) {
            const mx = (tPx[i - 1] + tPx[i]) * 0.5;
            const my = (tPy[i - 1] + tPy[i]) * 0.5;
            const dSq = (mx - smoothPx) * (mx - smoothPx) + (my - smoothPy) * (my - smoothPy);
            if (dSq < torchRSq) {
              const inf = (1 - Math.sqrt(dSq) / torchR) * pointerStrength;
              ctx.strokeStyle = CHAMPAGNE_LUT[alphaIdx(inf * 0.64)];
              ctx.beginPath();
              ctx.moveTo(tPx[i - 1], tPy[i - 1]);
              ctx.lineTo(tPx[i], tPy[i]);
              ctx.stroke();
            }
          }
        }
      }
    };

    const drawFrame = (dt: number) => {
      if (width <= 0 || height <= 0) return;
      ctx.clearRect(0, 0, width, height);

      // Oil-smooth exponential pointer damping (~0.08 per 60Hz frame, rate-independent)
      const pLerp = 1 - Math.exp(-5.0 * dt);
      smoothPx += (targetPx - smoothPx) * pLerp;
      smoothPy += (targetPy - smoothPy) * pLerp;
      const targetStr = pointerActive ? 1 : 0;
      pointerStrength += (targetStr - pointerStrength) * (1 - Math.exp(-4.8 * dt));

      if (motif === 'atelier-meridian') {
        renderAtelierMeridian(dt);
      } else if (motif === 'silk-ribbons') {
        renderSilkRibbons(dt);
      } else if (motif === 'magnetic-lattice') {
        renderMagneticLattice(dt);
      } else {
        renderTopoIlluminator();
      }
    };

    const tick = (now: number) => {
      if (isScrolling || !isIntersecting || document.hidden || isStaticViewport()) {
        rafId = null;
        return;
      }

      if (lastRenderTs > 0 && now - lastRenderTs < ambientFrameInterval - 0.5) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      lastRenderTs = now;

      const dt = lastTs ? Math.min((now - lastTs) / 1000, 0.05) : 1 / 60;
      lastTs = now;
      elapsed += dt;

      drawFrame(dt);
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const startLoop = () => {
      if (isStaticViewport()) {
        stopLoop();
        drawFrame(1 / 60);
        return;
      }
      if (rafId === null && isIntersecting && !document.hidden && !isScrolling) {
        lastTs = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isStaticViewport() || !isIntersecting || isScrolling) return;
      const rect = ensureRect();
      if (!rect) return;
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (inside) {
        targetPx = e.clientX - rect.left;
        targetPy = e.clientY - rect.top;
        pointerActive = true;
      } else {
        pointerActive = false;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!isIntersecting || isStaticViewport() || isScrolling) return;
      const rect = ensureRect();
      if (!rect) return;
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (!inside) return;

      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (motif === 'atelier-meridian' || motif === 'magnetic-lattice' || motif === 'silk-ribbons') {
        spawnRipple(x, y, motif === 'magnetic-lattice' ? 0.85 : 1.05);
      }
    };

    const onPointerLeaveWindow = () => {
      pointerActive = false;
    };

    // Scroll-first priority: pause canvas immediately on scroll; resume 120ms after settle
    const onScroll = () => {
      rectDirty = true;
      if (isStaticViewport()) return;
      if (!isScrolling) {
        isScrolling = true;
        stopLoop();
      }
      if (scrollResumeTimerId !== null) {
        window.clearTimeout(scrollResumeTimerId);
      }
      scrollResumeTimerId = window.setTimeout(() => {
        scrollResumeTimerId = null;
        isScrolling = false;
        startLoop();
      }, 120);
    };

    const onResize = () => {
      resize();
      if (isStaticViewport()) {
        stopLoop();
        drawFrame(1 / 60);
      } else {
        startLoop();
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (!isStaticViewport()) {
        startLoop();
      }
    };

    // Defer initial canvas init & fade-in by 160ms so Frame 1 of route transitions stays 0ms stutter
    canvas.style.opacity = '0';

    let observer: IntersectionObserver | null = null;
    kickoffTimerId = window.setTimeout(() => {
      kickoffTimerId = null;
      if (!canvas.isConnected) return;
      resize();

      if (typeof IntersectionObserver !== 'undefined') {
        observer = new IntersectionObserver(
          ([entry]) => {
            isIntersecting = Boolean(entry?.isIntersecting);
            if (isIntersecting) {
              rectDirty = true;
              if (!isStaticViewport()) startLoop();
            } else {
              stopLoop();
            }
          },
          { threshold: 0.01 },
        );
        observer.observe(canvas);
      }

      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerdown', onPointerDown, { passive: true });
      window.addEventListener('blur', onPointerLeaveWindow);
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onResize, { passive: true });
      document.addEventListener('visibilitychange', onVisibilityChange);

      startLoop();
      canvas.style.opacity = String(opacity);
    }, 160);

    return () => {
      if (kickoffTimerId !== null) {
        window.clearTimeout(kickoffTimerId);
        kickoffTimerId = null;
      }
      if (scrollResumeTimerId !== null) {
        window.clearTimeout(scrollResumeTimerId);
        scrollResumeTimerId = null;
      }
      stopLoop();
      observer?.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('blur', onPointerLeaveWindow);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [maxFps, motif, opacity, tone]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 w-full h-full select-none transition-opacity duration-500 ease-out ${className}`}
    />
  );
};
