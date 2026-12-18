import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Download, RotateCcw } from 'lucide-react';
import { useToast } from '@/hooks/useToast';

type FlowMode = 'attract' | 'repel' | 'vortex';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
}

const COLORS = ['#DFC8A6', '#B08960', '#F6F1E9', '#C2AA91'] as const;

const MODE_LABELS: ReadonlyArray<{ id: FlowMode; label: string }> = [
  { id: 'attract', label: 'Tarik' },
  { id: 'repel', label: 'Tolak' },
  { id: 'vortex', label: 'Pusaran' },
];

/**
 * Exhibit 01 — Silk Flow Field (`<canvas>` 120 FPS Interactive Art):
 * - Clamped `dt`, DPR capped (`<= 1.25` desktop / `1.1` touch), auto-pauses when offscreen.
 * - Exports user artwork directly as PNG via `canvas.toDataURL()`.
 */
export const SilkFlowFieldExhibit: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { showToast } = useToast();

  const [mode, setMode] = useState<FlowMode>('attract');
  const modeRef = useRef<FlowMode>('attract');
  const particlesRef = useRef<Particle[]>([]);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const inViewRef = useRef(true);
  const sizeRef = useRef<{ w: number; h: number }>({ w: 800, h: 450 });

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  const seedParticles = useCallback((w: number, h: number) => {
    const isCoarse =
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: coarse)').matches;
    const count = isCoarse ? 68 : 112;
    const next: Particle[] = [];
    for (let i = 0; i < count; i += 1) {
      next.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 40,
        vy: (Math.random() - 0.5) * 40,
        size: 1.15 + Math.random() * 1.45,
        color: COLORS[i % COLORS.length],
      });
    }
    particlesRef.current = next;
  }, []);

  const resetCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const { w, h } = sizeRef.current;
    if (ctx) {
      ctx.fillStyle = '#211814';
      ctx.fillRect(0, 0, w, h);
    }
    seedParticles(w, h);
  }, [seedParticles]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    const maxDpr = isCoarse ? 1.1 : 1.25;

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const w = Math.max(280, Math.round(rect.width));
      const h = Math.max(280, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sizeRef.current = { w, h };
      ctx.fillStyle = '#211814';
      ctx.fillRect(0, 0, w, h);
      seedParticles(w, h);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              inViewRef.current = Boolean(entry?.isIntersecting);
            },
            { threshold: 0.05 },
          )
        : null;
    io?.observe(host);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    // Render one calm static composition if reduced motion is preferred
    if (prefersReducedMotion) {
      for (let step = 0; step < 26; step += 1) {
        for (const p of particlesRef.current) {
          const angle = Math.sin(p.x * 0.008) * Math.cos(p.y * 0.008) * Math.PI * 2;
          const nx = p.x + Math.cos(angle) * 6;
          const ny = p.y + Math.sin(angle) * 6;
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = 0.25;
          ctx.lineWidth = p.size;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(nx, ny);
          ctx.stroke();
          p.x = nx;
          p.y = ny;
        }
        ctx.globalAlpha = 1;
      }
      return () => {
        ro.disconnect();
        io?.disconnect();
      };
    }

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (!inViewRef.current || document.hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      const { w, h } = sizeRef.current;
      // Soft espresso veil preserves flowing golden silk trails
      ctx.fillStyle = 'rgba(33, 24, 20, 0.075)';
      ctx.fillRect(0, 0, w, h);

      const ptr = pointerRef.current;
      const activeMode = modeRef.current;
      const damping = Math.exp(-2.4 * dt);

      ctx.lineCap = 'round';
      for (const p of particlesRef.current) {
        const prevX = p.x;
        const prevY = p.y;

        // Smooth ambient harmonic curl field
        const fieldAngle =
          Math.sin(p.x * 0.006 + elapsed * 0.45) * 1.8 +
          Math.cos(p.y * 0.006 - elapsed * 0.35) * 1.8;
        p.vx += Math.cos(fieldAngle) * 115 * dt;
        p.vy += Math.sin(fieldAngle) * 115 * dt;

        // Pointer / touch interactive force
        if (ptr.active) {
          const dx = ptr.x - p.x;
          const dy = ptr.y - p.y;
          const distSq = dx * dx + dy * dy;
          const radius = 210;
          if (distSq > 4 && distSq < radius * radius) {
            const dist = Math.sqrt(distSq);
            const strength = (1 - dist / radius) * 760 * dt;
            const ux = dx / dist;
            const uy = dy / dist;
            if (activeMode === 'attract') {
              p.vx += ux * strength;
              p.vy += uy * strength;
            } else if (activeMode === 'repel') {
              p.vx -= ux * strength * 1.15;
              p.vy -= uy * strength * 1.15;
            } else {
              // Vortex tangential swirl + mild inward pull
              p.vx += (-uy * 1.15 + ux * 0.25) * strength;
              p.vy += (ux * 1.15 + uy * 0.25) * strength;
            }
          }
        }

        p.vx *= damping;
        p.vy *= damping;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        // Wrap softly around edges without streak lines across canvas
        let wrapped = false;
        if (p.x < 0) {
          p.x += w;
          wrapped = true;
        } else if (p.x > w) {
          p.x -= w;
          wrapped = true;
        }
        if (p.y < 0) {
          p.y += h;
          wrapped = true;
        } else if (p.y > h) {
          p.y -= h;
          wrapped = true;
        }

        if (!wrapped) {
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = 0.72;
          ctx.lineWidth = p.size;
          ctx.beginPath();
          ctx.moveTo(prevX, prevY);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io?.disconnect();
    };
  }, [prefersReducedMotion, seedParticles]);

  const updatePointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    };
  };

  const handleExportPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = url;
      link.download = 'aflan-silk-flow.png';
      link.click();
      showToast('Karya Tersimpan', 'aflan-silk-flow.png');
    } catch {
      showToast('Gagal Ekspor', 'Browser membatasi ekspor kanvas.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 rounded-full bg-[#211814] border border-[#453227] p-1">
          {MODE_LABELS.map((item) => {
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id)}
                aria-pressed={active}
                className={`min-h-[38px] px-4 py-1.5 rounded-full font-mono text-[10.5px] tracking-[0.15em] uppercase transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#DFC8A6] text-[#211814] font-medium'
                    : 'text-[#EAE0D0]/78 hover:text-[#DFC8A6]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={resetCanvas}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full border border-[#453227] bg-[#211814] text-[#EAE0D0] hover:border-[#B08960] hover:text-[#DFC8A6] font-mono text-[10px] tracking-[0.15em] uppercase transition-colors cursor-pointer"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={handleExportPng}
            data-cursor-label="PNG"
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full bg-[#DFC8A6] text-[#211814] hover:bg-[#F6F1E9] font-mono text-[10px] tracking-[0.15em] uppercase font-medium transition-colors cursor-pointer"
          >
            <Download className="size-3.5" aria-hidden="true" />
            <span>Simpan PNG</span>
          </button>
        </div>
      </div>

      <div
        ref={hostRef}
        className="relative w-full h-[360px] sm:h-[440px] lg:h-[490px] rounded-2xl overflow-hidden border border-[#453227] bg-[#211814] shadow-[0_24px_60px_rgba(10,6,4,0.45)] touch-none"
      >
        <canvas
          ref={canvasRef}
          onPointerMove={updatePointer}
          onPointerDown={updatePointer}
          onPointerUp={() => {
            pointerRef.current.active = false;
          }}
          onPointerLeave={() => {
            pointerRef.current.active = false;
          }}
          aria-label="Kanvas interaktif Silk Flow Field"
          className="block w-full h-full cursor-crosshair"
        />
        <span className="pointer-events-none absolute bottom-3 left-4 font-mono text-[10px] tracking-[0.18em] uppercase text-[#DFC8A6]/65">
          Gerakkan kursor atau seret jari di kanvas
        </span>
      </div>
    </div>
  );
};
