import React, { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Sparkles, Trophy, X } from 'lucide-react';
import { playChessSound } from '@/lib/games/chessSound';
import { EASE_LUXURY } from '@/utils/motion';

interface FireworkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  shape: 'dot' | 'ribbon';
  angle: number;
  spin: number;
}

export interface VictoryCelebrationProps {
  open: boolean;
  eyebrow: string;
  title: string;
  subtitle?: string;
  pointsDelta?: number;
  multiplier?: number;
  isDraw?: boolean;
  soundMuted?: boolean;
  onRematch: () => void;
  onDismiss?: () => void;
  secondaryAction?: React.ReactNode;
}

const PALETTE = ['#DFC8A6', '#FAF3E6', '#E5C694', '#B98D61', '#C73D4D'] as const;

/**
 * 120fps delta-time normalized Fireworks / Confetti Celebration Overlay:
 * - Zero canvas shadow blur, capped DPR, auto-stops rAF cleanly after 3.5s (0 idle burn).
 * - Respects prefers-reduced-motion and plays a brief synthesized victory chord.
 */
export const VictoryCelebration: React.FC<VictoryCelebrationProps> = ({
  open,
  eyebrow,
  title,
  subtitle,
  pointsDelta = 0,
  multiplier = 1,
  isDraw = false,
  soundMuted = false,
  onRematch,
  onDismiss,
  secondaryAction,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const soundPlayedRef = useRef(false);

  useEffect(() => {
    if (!open) {
      soundPlayedRef.current = false;
      return;
    }
    if (!soundPlayedRef.current) {
      soundPlayedRef.current = true;
      playChessSound(isDraw ? 'gameover' : 'victory', soundMuted);
    }
  }, [isDraw, open, soundMuted]);

  useEffect(() => {
    if (!open || prefersReducedMotion || isDraw) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    };
    resize();

    const particles: FireworkParticle[] = [];
    const spawnBurst = (normX: number, normY: number, count: number) => {
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      const ox = w * normX;
      const oy = h * normY;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const speed = 95 + Math.random() * 210;
        const maxLife = 1.15 + Math.random() * 0.85;
        particles.push({
          x: ox,
          y: oy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 60,
          size: 2 + Math.random() * 3.2,
          life: maxLife,
          maxLife,
          color: PALETTE[i % PALETTE.length],
          shape: i % 3 === 0 ? 'ribbon' : 'dot',
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 8,
        });
      }
    };

    const burstCount = isMobile ? 22 : 34;
    let burst2Done = false;
    let burst3Done = false;
    spawnBurst(0.5, 0.34, burstCount);

    let rafId = 0;
    const startedAt = performance.now();
    let prev = startedAt;

    const tick = (now: number) => {
      const elapsed = (now - startedAt) / 1000;
      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;

      if (!burst2Done && elapsed >= 0.45) {
        burst2Done = true;
        spawnBurst(0.26, 0.42, Math.round(burstCount * 0.8));
      }
      if (!burst3Done && elapsed >= 0.95) {
        burst3Done = true;
        spawnBurst(0.74, 0.4, Math.round(burstCount * 0.8));
      }

      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const drag = Math.exp(-1.55 * dt);
      let alive = 0;

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        alive += 1;
        p.vx *= drag;
        p.vy = p.vy * drag + 210 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.angle += p.spin * dt;

        const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;

        if (p.shape === 'ribbon') {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.fillRect(-p.size * 1.4, -p.size * 0.45, p.size * 2.8, p.size * 0.9);
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (0.45 + alpha * 0.55), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      ctx.restore();

      if (elapsed < 3.5 && (alive > 0 || !burst3Done)) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        rafId = 0;
      }
    };

    rafId = window.requestAnimationFrame(tick);
    window.addEventListener('resize', resize);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [isDraw, open, prefersReducedMotion]);

  if (!open) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="absolute inset-0 z-40 flex items-center justify-center rounded-2xl bg-[#160F0C]/84 p-4 sm:p-5 overflow-hidden"
    >
      {!prefersReducedMotion && !isDraw && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full z-0"
        />
      )}

      <motion.div
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: prefersReducedMotion ? 0.12 : 0.32, ease: EASE_LUXURY }}
        className="relative z-10 rounded-2xl border border-champagne/45 bg-obsidian/95 p-5 sm:p-6 text-center space-y-4 max-w-sm w-full shadow-[0_24px_60px_rgba(8,5,4,0.72)]"
      >
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Tutup banner kemenangan"
            className="absolute top-3 right-3 size-8 rounded-full border border-champagne/20 text-taupe hover:text-ivory hover:border-champagne/50 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        )}

        <div className="mx-auto size-12 rounded-full bg-champagne/14 border border-champagne/45 flex items-center justify-center text-champagne">
          <Trophy className="size-5" aria-hidden="true" />
        </div>

        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-[10px] tracking-[0.2em] uppercase text-champagne">
            <span>{eyebrow}</span>
            {pointsDelta > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-champagne/18 border border-champagne/40 text-ivory font-medium tabular-nums">
                <Sparkles className="size-2.5 text-champagne" aria-hidden="true" />
                +{pointsDelta} POIN{multiplier > 1 ? ` · ×${multiplier}` : ''}
              </span>
            )}
          </div>
          <h4 className="font-serif text-2xl sm:text-3xl font-light text-ivory leading-tight">
            {title}
          </h4>
          {subtitle && (
            <p className="font-sans text-xs sm:text-[13px] text-taupe leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          <button
            type="button"
            onClick={onRematch}
            className="min-h-[42px] px-5 py-2 rounded-full bg-champagne text-obsidian font-mono text-[11px] tracking-[0.16em] uppercase font-medium hover:bg-ivory cursor-pointer transition-colors"
          >
            Tanding Ulang
          </button>
          {secondaryAction}
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              className="min-h-[42px] px-4 py-2 rounded-full border border-champagne/30 text-champagne font-mono text-[11px] tracking-[0.14em] uppercase hover:border-champagne hover:text-ivory cursor-pointer transition-colors"
            >
              Tutup
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};
