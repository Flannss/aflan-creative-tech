import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, Copy, Play, Repeat } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { copyTextSafely } from '@/utils/clipboard';

interface MotionPreset {
  id: string;
  label: string;
  note: string;
  stiffness: number;
  damping: number;
  mass: number;
}

const MOTION_PRESETS: readonly MotionPreset[] = [
  {
    id: 'editorial-silk',
    label: 'Editorial Silk',
    note: 'Tenang, halus, nol pantulan berlebih — pas buat halaman editorial.',
    stiffness: 220,
    damping: 28,
    mass: 0.75,
  },
  {
    id: 'snappy-spring',
    label: 'Snappy Spring',
    note: 'Cepat dan responsif dengan sedikit lentingan taktil buat tombol & tab.',
    stiffness: 380,
    damping: 24,
    mass: 0.65,
  },
  {
    id: 'velvet-glide',
    label: 'Velvet Glide',
    note: 'Meluncur lebih lambat dan berat untuk transisi panel besar.',
    stiffness: 140,
    damping: 22,
    mass: 0.9,
  },
] as const;

interface CurveMetrics {
  pathD: string;
  settlingMs: number;
  dampingRatio: number;
  overshootPct: number;
}

/**
 * Exact numerical RK2 integration of a damped harmonic spring (`m*x'' + c*x' + k*(x - 1) = 0`)
 * across t = [0, 1.2s] to plot a mathematically faithful SVG curve.
 */
function solveSpringCurve(stiffness: number, damping: number, mass: number): CurveMetrics {
  const steps = 96;
  const totalTime = 1.2;
  const dt = totalTime / steps;

  let x = 0;
  let v = 0;
  let maxVal = 0;
  let settlingIdx = steps;

  const points: Array<{ t: number; y: number }> = [{ t: 0, y: 0 }];

  for (let i = 1; i <= steps; i++) {
    const a1 = (-stiffness * (x - 1) - damping * v) / mass;
    const xMid = x + v * (dt * 0.5);
    const vMid = v + a1 * (dt * 0.5);
    const a2 = (-stiffness * (xMid - 1) - damping * vMid) / mass;

    x += vMid * dt;
    v += a2 * dt;

    if (x > maxVal) maxVal = x;
    points.push({ t: i * dt, y: x });
  }

  for (let i = steps; i >= 0; i--) {
    if (Math.abs(points[i].y - 1) > 0.015) {
      settlingIdx = Math.min(steps, i + 1);
      break;
    }
  }

  const width = 440;
  const height = 160;
  const padX = 16;
  const padTop = 26;
  const padBottom = 18;
  const usableW = width - padX * 2;
  const usableH = height - padTop - padBottom;

  const toSvg = (t: number, y: number) => {
    const sx = padX + (t / totalTime) * usableW;
    // Map y in [0, 1.35] so overshoots remain inside the SVG frame cleanly
    const clampedY = Math.max(-0.1, Math.min(1.38, y));
    const sy = padTop + usableH - (clampedY / 1.35) * usableH;
    return `${sx.toFixed(1)},${sy.toFixed(1)}`;
  };

  const pathD = points
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${toSvg(pt.t, pt.y)}`)
    .join(' ');

  const dampingRatio = damping / (2 * Math.sqrt(stiffness * mass));
  const overshootPct = Math.max(0, Math.round((maxVal - 1) * 100));
  const settlingMs = Math.round((settlingIdx / steps) * totalTime * 1000);

  return { pathD, settlingMs, dampingRatio, overshootPct };
}

export const MotionPhysicsExhibit: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const { showToast } = useToast();

  const [stiffness, setStiffness] = useState<number>(220);
  const [damping, setDamping] = useState<number>(28);
  const [mass, setMass] = useState<number>(0.75);
  const [toggled, setToggled] = useState<boolean>(false);
  const [autoLoop, setAutoLoop] = useState<boolean>(false);
  const [snippetFormat, setSnippetFormat] = useState<'framer' | 'css'>('framer');
  const [copied, setCopied] = useState<boolean>(false);

  const metrics = useMemo(
    () => solveSpringCurve(stiffness, damping, mass),
    [stiffness, damping, mass],
  );

  useEffect(() => {
    if (!autoLoop || prefersReducedMotion) return;
    const id = window.setInterval(() => {
      if (!document.hidden) {
        setToggled((prev) => !prev);
      }
    }, Math.max(1050, metrics.settlingMs + 420));
    return () => window.clearInterval(id);
  }, [autoLoop, metrics.settlingMs, prefersReducedMotion]);

  const activePresetId =
    MOTION_PRESETS.find(
      (p) => p.stiffness === stiffness && p.damping === damping && p.mass === mass,
    )?.id ?? null;

  const snippetText = useMemo(() => {
    if (snippetFormat === 'framer') {
      return `transition={{ type: 'spring', stiffness: ${stiffness}, damping: ${damping}, mass: ${mass} }}`;
    }
    const durationSec = (Math.max(220, metrics.settlingMs) / 1000).toFixed(2);
    const bezier =
      metrics.dampingRatio < 0.85
        ? 'cubic-bezier(0.34, 1.32, 0.44, 1)'
        : 'cubic-bezier(0.22, 1, 0.36, 1)';
    return `transition: transform ${durationSec}s ${bezier};`;
  }, [damping, mass, metrics.dampingRatio, metrics.settlingMs, snippetFormat, stiffness]);

  const handleCopySnippet = async () => {
    const ok = await copyTextSafely(snippetText);
    if (ok) {
      setCopied(true);
      showToast('Konfigurasi Tersalin', snippetText);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  // Baseline y=1.0 coordinate inside 440x160 SVG (matching solveSpringCurve)
  const targetLineY = 26 + (160 - 26 - 18) - (1 / 1.35) * (160 - 26 - 18);

  return (
    <div className="space-y-6">
      {/* Preset Row + Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {MOTION_PRESETS.map((preset) => {
            const isSelected = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setStiffness(preset.stiffness);
                  setDamping(preset.damping);
                  setMass(preset.mass);
                  setToggled((prev) => !prev);
                }}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-full border font-mono text-[10.5px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#DFC8A6] text-[#211814] border-[#DFC8A6] font-medium'
                    : 'bg-[#211814]/70 text-[#EAE0D0]/82 border-[#DFC8A6]/20 hover:border-[#DFC8A6]/50 hover:text-[#DFC8A6]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setToggled((prev) => !prev)}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-full bg-[#DFC8A6] text-[#211814] font-mono text-[10.5px] tracking-[0.14em] uppercase font-medium hover:bg-[#F6F1E9] transition-colors cursor-pointer"
          >
            <Play className="size-3.5" aria-hidden="true" />
            <span>Uji Gerak</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoLoop((prev) => !prev)}
            aria-pressed={autoLoop}
            className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full border font-mono text-[10.5px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
              autoLoop
                ? 'bg-[#B08960]/25 border-[#DFC8A6]/60 text-[#DFC8A6]'
                : 'bg-[#211814]/65 border-[#DFC8A6]/20 text-[#EAE0D0]/75 hover:border-[#DFC8A6]/45'
            }`}
          >
            <Repeat className="size-3.5" aria-hidden="true" />
            <span>Auto Loop</span>
          </button>
        </div>
      </div>

      {/* Main Split Workbench: Live Preview + Real Spring Curve SVG */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left 7 Cols: Interactive Preview Track + Sliders */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-5 rounded-xl bg-[#211814] border border-[#DFC8A6]/18 p-5">
          {/* Interactive Track 1: Gliding Champagne Pill */}
          <div className="space-y-4">
            <div className="flex items-center justify-between text-[10px] font-mono tracking-[0.18em] uppercase text-[#C2AA91]">
              <span>PRATINJAU GERAK LANGSUNG</span>
              <span className="tabular-nums text-[#DFC8A6]">
                SETTLE ~{metrics.settlingMs} MS · ζ {metrics.dampingRatio.toFixed(2)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setToggled((prev) => !prev)}
              aria-label="Klik lintasan untuk menguji gerak pegas"
              className="relative w-full h-16 rounded-full bg-[#2A1F1A] border border-[#DFC8A6]/18 p-2 flex items-center cursor-pointer overflow-hidden text-left"
            >
              <div
                className={`w-full flex ${toggled ? 'justify-end' : 'justify-start'}`}
              >
                <motion.div
                  layout
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { type: 'spring', stiffness, damping, mass }
                  }
                  className="h-12 px-5 rounded-full bg-linear-to-r from-[#DFC8A6] to-[#B08960] text-[#211814] font-mono text-[11px] tracking-[0.16em] uppercase font-medium flex items-center gap-2 shrink-0 shadow-sm"
                >
                  <span>{toggled ? 'Tujuan B' : 'Posisi A'}</span>
                </motion.div>
              </div>
            </button>

            {/* Interactive Track 2: Micro Card Lift & Scale */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <motion.div
                animate={
                  prefersReducedMotion
                    ? undefined
                    : toggled
                      ? { y: -5, scale: 1.02 }
                      : { y: 0, scale: 1 }
                }
                transition={{ type: 'spring', stiffness, damping, mass }}
                className="rounded-xl bg-[#2A1F1A] border border-[#DFC8A6]/22 p-3.5 space-y-1"
              >
                <span className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#DFC8A6]">
                  KARTU UI
                </span>
                <p className="font-sans text-xs text-[#EAE0D0]/82">
                  Skala &amp; elevasi mengikuti rasio redaman aktif.
                </p>
              </motion.div>

              <motion.div
                animate={
                  prefersReducedMotion
                    ? undefined
                    : toggled
                      ? { rotate: 6, scale: 1.03 }
                      : { rotate: 0, scale: 1 }
                }
                transition={{ type: 'spring', stiffness, damping, mass }}
                className="rounded-xl bg-[#2A1F1A] border border-[#DFC8A6]/22 p-3.5 space-y-1"
              >
                <span className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#DFC8A6]">
                  OVERSHOOT
                </span>
                <p className="font-mono text-sm text-[#F6F1E9] tabular-nums">
                  +{metrics.overshootPct}%{' '}
                  <span className="font-sans text-xs text-[#C2AA91]">
                    {metrics.overshootPct === 0 ? '(tanpa pantulan)' : '(lentingan halus)'}
                  </span>
                </p>
              </motion.div>
            </div>
          </div>

          {/* Real Stiffness & Damping Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#DFC8A6]/14">
            <label className="space-y-1.5 block">
              <div className="flex justify-between font-mono text-[10.5px] tracking-[0.14em] uppercase">
                <span className="text-[#EAE0D0]/80">Stiffness (Kekakuan)</span>
                <span className="text-[#DFC8A6] tabular-nums">{stiffness}</span>
              </div>
              <input
                type="range"
                min={80}
                max={520}
                step={10}
                value={stiffness}
                onChange={(e) => setStiffness(Number(e.target.value))}
                className="w-full accent-[#DFC8A6] cursor-pointer"
              />
            </label>

            <label className="space-y-1.5 block">
              <div className="flex justify-between font-mono text-[10.5px] tracking-[0.14em] uppercase">
                <span className="text-[#EAE0D0]/80">Damping (Redaman)</span>
                <span className="text-[#DFC8A6] tabular-nums">{damping}</span>
              </div>
              <input
                type="range"
                min={10}
                max={48}
                step={1}
                value={damping}
                onChange={(e) => setDamping(Number(e.target.value))}
                className="w-full accent-[#DFC8A6] cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Right 5 Cols: Live SVG Spring Curve + Copyable Snippet */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4 rounded-xl bg-[#211814] border border-[#DFC8A6]/18 p-5">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] uppercase text-[#C2AA91]">
              <span>GRAFIK RESPON PEGAS</span>
              <span>0 → 1.2 DETIK</span>
            </div>

            <div className="rounded-lg bg-[#18110E] border border-[#DFC8A6]/14 p-2 overflow-hidden">
              <svg
                viewBox="0 0 440 160"
                className="w-full h-[160px]"
                role="img"
                aria-label="Kurva respon pegas berdasarkan stiffness dan damping"
              >
                {/* Target y=1.0 reference line */}
                <line
                  x1="16"
                  y1={targetLineY}
                  x2="424"
                  y2={targetLineY}
                  stroke="rgba(223,200,166,0.28)"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                {/* Baseline y=0 */}
                <line
                  x1="16"
                  y1="142"
                  x2="424"
                  y2="142"
                  stroke="rgba(223,200,166,0.14)"
                  strokeWidth="1"
                />
                <text
                  x="420"
                  y={targetLineY - 5}
                  textAnchor="end"
                  fill="rgba(223,200,166,0.58)"
                  fontSize="9"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  TARGET 1.0
                </text>
                <path
                  d={metrics.pathD}
                  fill="none"
                  stroke="#DFC8A6"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          {/* Copyable Config Snippet */}
          <div className="space-y-2.5 pt-2 border-t border-[#DFC8A6]/14">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex rounded-full bg-[#2A1F1A] border border-[#DFC8A6]/16 p-0.5 font-mono text-[9.5px] uppercase tracking-[0.14em]">
                <button
                  type="button"
                  onClick={() => setSnippetFormat('framer')}
                  className={`px-2.5 py-1 rounded-full cursor-pointer transition-colors ${
                    snippetFormat === 'framer'
                      ? 'bg-[#DFC8A6] text-[#211814] font-medium'
                      : 'text-[#C2AA91] hover:text-[#F6F1E9]'
                  }`}
                >
                  Framer
                </button>
                <button
                  type="button"
                  onClick={() => setSnippetFormat('css')}
                  className={`px-2.5 py-1 rounded-full cursor-pointer transition-colors ${
                    snippetFormat === 'css'
                      ? 'bg-[#DFC8A6] text-[#211814] font-medium'
                      : 'text-[#C2AA91] hover:text-[#F6F1E9]'
                  }`}
                >
                  CSS
                </button>
              </div>

              <button
                type="button"
                onClick={() => void handleCopySnippet()}
                className="inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-full border border-[#DFC8A6]/32 text-[#DFC8A6] hover:bg-[#DFC8A6] hover:text-[#211814] font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer"
              >
                {copied ? (
                  <Check className="size-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="size-3.5" aria-hidden="true" />
                )}
                <span>{copied ? 'Tersalin' : 'Salin Konfigurasi'}</span>
              </button>
            </div>

            <pre className="rounded-lg bg-[#18110E] border border-[#DFC8A6]/12 px-3 py-2.5 font-mono text-[11px] text-[#DFC8A6]/92 overflow-x-auto">
              <code>{snippetText}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
