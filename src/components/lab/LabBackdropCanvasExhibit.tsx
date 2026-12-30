import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Cpu, Sparkles } from 'lucide-react';

type CanvasMotif = 'meridian' | 'silk' | 'lattice' | 'topo';

const MOTIF_OPTIONS: ReadonlyArray<{
  id: CanvasMotif;
  label: string;
  desc: string;
}> = [
  {
    id: 'meridian',
    label: 'Golden Meridian',
    desc: 'Busur meridian tipis bernuansa kuningan hangat yang merespons posisi pointer dan riak klik.',
  },
  {
    id: 'silk',
    label: 'Silk Ribbons',
    desc: 'Pita sinus Champagne berlapis yang melentur halus mengikuti arah gerak kursor.',
  },
  {
    id: 'lattice',
    label: 'Magnetic Lattice',
    desc: 'Kisi titik presisi bergaya papan gambar yang tertarik secara magnetis mendekati kursor.',
  },
  {
    id: 'topo',
    label: 'Topo Illuminator',
    desc: 'Garis kontur topografi tipis yang berpendar lebih terang di sekitar area pointer.',
  },
] as const;

interface RippleSlot {
  active: boolean;
  x: number;
  y: number;
  r: number;
  alpha: number;
}

export const LabBackdropCanvasExhibit: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [motif, setMotif] = useState<CanvasMotif>('meridian');
  const [density, setDensity] = useState<'calm' | 'dynamic'>('calm');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const motifRef = useRef<CanvasMotif>(motif);
  const densityRef = useRef<'calm' | 'dynamic'>(density);

  useEffect(() => {
    motifRef.current = motif;
  }, [motif]);

  useEffect(() => {
    densityRef.current = density;
  }, [density]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId: number | null = null;
    let isInView = true;
    let pointerX = -999;
    let pointerY = -999;
    let pointerActive = false;
    let t = 0;

    // Pre-allocated ripple pool (zero GC allocation in animation loop)
    const ripples: RippleSlot[] = Array.from({ length: 6 }, () => ({
      active: false,
      x: 0,
      y: 0,
      r: 0,
      alpha: 0,
    }));
    let rippleCursor = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(240, Math.floor(rect.width));
      height = Math.max(220, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      // Base warm espresso tone
      ctx.fillStyle = '#1B120E';
      ctx.fillRect(0, 0, width, height);

      const cx = pointerActive ? pointerX : width * 0.52;
      const cy = pointerActive ? pointerY : height * 0.5;
      const activeMotif = motifRef.current;
      const isDynamic = densityRef.current === 'dynamic';

      if (activeMotif === 'meridian') {
        const ringCount = isDynamic ? 8 : 5;
        for (let i = 0; i < ringCount; i++) {
          const baseR = 42 + i * (isDynamic ? 36 : 48);
          const offsetX = (cx - width * 0.5) * (0.04 + i * (isDynamic ? 0.02 : 0.013));
          const offsetY = (cy - height * 0.5) * (0.04 + i * (isDynamic ? 0.02 : 0.013));
          ctx.beginPath();
          ctx.strokeStyle = i % 2 === 0 ? 'rgba(229,208,174,0.22)' : 'rgba(194,152,104,0.16)';
          ctx.lineWidth = i === 1 ? 1.2 : 0.85;
          ctx.arc(width * 0.5 + offsetX, height * 0.5 + offsetY, baseR, t * 0.15 + i, t * 0.15 + i + Math.PI * 1.45);
          ctx.stroke();
        }
        // Meridian crosshairs
        ctx.strokeStyle = 'rgba(229,208,174,0.12)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(cx, 12);
        ctx.lineTo(cx, height - 12);
        ctx.moveTo(12, cy);
        ctx.lineTo(width - 12, cy);
        ctx.stroke();
      } else if (activeMotif === 'silk') {
        const lines = isDynamic ? 10 : 6;
        for (let l = 0; l < lines; l++) {
          const baseY = height * (0.16 + (l / (lines - 1)) * 0.68);
          ctx.beginPath();
          ctx.strokeStyle = l === Math.floor(lines / 2) ? 'rgba(229,208,174,0.42)' : 'rgba(194,152,104,0.20)';
          ctx.lineWidth = l === Math.floor(lines / 2) ? 1.35 : 0.9;
          for (let x = 0; x <= width; x += 14) {
            const dx = x - cx;
            const dy = baseY - cy;
            const distSq = dx * dx + dy * dy;
            const pull = Math.exp(-distSq / 18000) * (cy - baseY) * (isDynamic ? 0.42 : 0.3);
            const wave = Math.sin(x * 0.011 + t * 1.1 + l * 0.55) * ((isDynamic ? 13 : 9) + l * 1.4);
            const y = baseY + wave + pull;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      } else if (activeMotif === 'lattice') {
        const gap = isDynamic ? 24 : 32;
        for (let x = 18; x < width - 10; x += gap) {
          for (let y = 18; y < height - 10; y += gap) {
            const dx = cx - x;
            const dy = cy - y;
            const dist = Math.hypot(dx, dy);
            const influence = Math.max(0, 1 - dist / (isDynamic ? 165 : 135));
            const px = x + dx * influence * (isDynamic ? 0.28 : 0.2);
            const py = y + dy * influence * (isDynamic ? 0.28 : 0.2);
            const radius = 1.2 + influence * (isDynamic ? 2.4 : 1.9);
            ctx.fillStyle =
              influence > 0.25
                ? `rgba(229,208,174,${(0.32 + influence * 0.62).toFixed(2)})`
                : 'rgba(194,152,104,0.28)';
            ctx.beginPath();
            ctx.arc(px, py, radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else {
        // Topo Illuminator
        const contours = isDynamic ? 12 : 8;
        for (let c = 0; c < contours; c++) {
          const yBase = height * (0.1 + (c / (contours - 1)) * 0.8);
          ctx.beginPath();
          const proximity = Math.max(0, 1 - Math.abs(cy - yBase) / 115);
          ctx.strokeStyle = `rgba(229,208,174,${(0.12 + proximity * 0.44).toFixed(2)})`;
          ctx.lineWidth = 0.8 + proximity * 0.9;
          for (let x = 0; x <= width; x += 12) {
            const ridge =
              Math.sin(x * 0.014 + c * 0.8 + t * 0.55) * (isDynamic ? 17 : 12) +
              Math.cos(x * 0.007 - c * 0.4) * 9;
            const nearCursor = Math.exp(-((x - cx) * (x - cx)) / 14000) * proximity * -15;
            const y = yBase + ridge + nearCursor;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }

      // Pointer halo & click ripples (zero shadowBlur)
      if (pointerActive) {
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(229,208,174,0.55)';
        ctx.lineWidth = 1;
        ctx.arc(cx, cy, 12, 0, Math.PI * 2);
        ctx.stroke();
      }

      for (let i = 0; i < ripples.length; i++) {
        const rp = ripples[i];
        if (!rp.active) continue;
        rp.r += 2.6;
        rp.alpha *= 0.95;
        if (rp.alpha < 0.03) {
          rp.active = false;
          continue;
        }
        ctx.beginPath();
        ctx.strokeStyle = `rgba(229,208,174,${rp.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.1;
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    const tick = () => {
      rafId = null;
      if (!isInView || document.hidden) return;
      t += densityRef.current === 'dynamic' ? 0.024 : 0.013;
      drawFrame();
      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (prefersReducedMotion) {
        drawFrame();
        return;
      }
      if (rafId === null && isInView && !document.hidden) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      pointerActive = true;
      if (prefersReducedMotion) drawFrame();
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const slot = ripples[rippleCursor];
      slot.active = true;
      slot.x = e.clientX - rect.left;
      slot.y = e.clientY - rect.top;
      slot.r = 6;
      slot.alpha = 0.72;
      rippleCursor = (rippleCursor + 1) % ripples.length;
      if (prefersReducedMotion) drawFrame();
    };

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };

    const io = new IntersectionObserver(
      (entries) => {
        isInView = Boolean(entries[0]?.isIntersecting);
        if (isInView) startLoop();
        else stopLoop();
      },
      { threshold: 0.05 },
    );

    resize();
    io.observe(container);
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave, { passive: true });
    canvas.addEventListener('pointerdown', onPointerDown, { passive: true });
    startLoop();

    return () => {
      stopLoop();
      io.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointerdown', onPointerDown);
    };
  }, [prefersReducedMotion]);

  const activeMotifInfo =
    MOTIF_OPTIONS.find((m) => m.id === motif) ?? MOTIF_OPTIONS[0];

  return (
    <div className="space-y-5">
      {/* Motif Selector Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Pilih motif kanvas latar interaktif"
          className="flex flex-wrap items-center gap-1.5"
        >
          {MOTIF_OPTIONS.map((opt) => {
            const active = opt.id === motif;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMotif(opt.id)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-full font-mono text-[10px] tracking-[0.13em] uppercase transition-colors cursor-pointer border ${
                  active
                    ? 'bg-[#E5D0AE] text-[#241914] border-[#E5D0AE] font-medium'
                    : 'bg-[#241914] text-[#EFE6D8]/80 border-[#E5D0AE]/22 hover:border-[#E5D0AE]/50'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label="Kepadatan animasi kanvas"
            className="inline-flex items-center gap-1 rounded-full bg-[#1B120E] border border-[#E5D0AE]/22 p-0.5"
          >
            {(
              [
                { id: 'calm', label: 'Hening' },
                { id: 'dynamic', label: 'Dinamis' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDensity(opt.id)}
                aria-pressed={density === opt.id}
                className={`min-h-[34px] px-3 py-1 rounded-full font-mono text-[9.5px] tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                  density === opt.id
                    ? 'bg-[#E5D0AE] text-[#241914] font-medium'
                    : 'text-[#C4AB90] hover:text-[#FAF6F0]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.15em] uppercase text-[#C4AB90]">
            <Sparkles className="size-3 text-[#E5D0AE]" aria-hidden="true" />
            <span>GERAKKAN ATAU KLIK</span>
          </span>
        </div>
      </div>

      {/* Contained Real HTML5 Canvas Stage */}
      <div className="rounded-2xl overflow-hidden border border-[#E5D0AE]/24 bg-[#1B120E]">
        <div className="bezel-window-bar">
          <span className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#E5D0AE]">
            MOTIF · {activeMotifInfo.label}
          </span>
          <span className="font-mono text-[9px] tracking-[0.14em] uppercase text-[#C4AB90]">
            HTML5 2D · DPR ≤ 1,25
          </span>
        </div>

        <div
          ref={containerRef}
          data-cursor-label="Riak ✦"
          className="relative w-full h-[250px] sm:h-[300px] touch-none select-none cursor-crosshair"
        >
          <canvas
            ref={canvasRef}
            aria-label={`Simulasi kanvas latar interaktif ${activeMotifInfo.label}`}
            className="block w-full h-full"
          />
        </div>
      </div>

      {/* Bottom Spec Chips + Description */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <p className="font-sans text-xs sm:text-sm text-[#EFE6D8]/82 max-w-[60ch] leading-relaxed">
          {activeMotifInfo.desc}
        </p>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {['DPR ≤ 1,25', 'Pause Offscreen', 'Statis di Sentuh', 'Zero Allocation'].map(
            (chip) => (
              <span
                key={chip}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#241914] border border-[#E5D0AE]/20 font-mono text-[9px] tracking-[0.12em] uppercase text-[#E5D0AE]"
              >
                <Cpu className="size-2.5 text-[#C29868]" aria-hidden="true" />
                <span>{chip}</span>
              </span>
            ),
          )}
        </div>
      </div>
    </div>
  );
};
