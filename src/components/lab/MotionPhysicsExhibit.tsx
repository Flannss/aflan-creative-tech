import React, { useEffect, useMemo, useRef, useState } from 'react';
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
    id: 'silky-editorial',
    label: 'Silky Editorial',
    note: 'Tenang, halus, nol pantulan berlebih — pas buat halaman editorial.',
    stiffness: 220,
    damping: 28,
    mass: 0.75,
  },
  {
    id: 'snappy-ui',
    label: 'Snappy UI',
    note: 'Cepat dan responsif buat tombol, tab, dan menu dropdown harian.',
    stiffness: 380,
    damping: 28,
    mass: 0.65,
  },
  {
    id: 'bouncy-micro',
    label: 'Bouncy Micro',
    note: 'Lentingan taktil ringan buat badge, toggle, atau pop-up mini.',
    stiffness: 420,
    damping: 16,
    mass: 0.7,
  },
] as const;

type DemoElement = 'pill' | 'card' | 'modal';

interface CurveMetrics {
  pathD: string;
  settlingMs: number;
  dampingRatio: number;
  overshootPct: number;
}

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

/**
 * Module 04 — Studio Kurva & Spring:
 * Live Side-by-Side Comparison Track (`Linear` vs `Ease-Out` vs `Custom Spring`) across
 * realistic UI elements (Pill, Card, Modal) + RK2 spring curve graph + 1-click Framer/CSS copy.
 */
export const MotionPhysicsExhibit: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const { showToast } = useToast();

  const [stiffness, setStiffness] = useState<number>(220);
  const [damping, setDamping] = useState<number>(28);
  const [mass, setMass] = useState<number>(0.75);
  const [demoElement, setDemoElement] = useState<DemoElement>('pill');
  const [toggled, setToggled] = useState<boolean>(false);
  const [autoLoop, setAutoLoop] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<'framer' | 'css' | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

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
    }, Math.max(1080, metrics.settlingMs + 440));
    return () => window.clearInterval(id);
  }, [autoLoop, metrics.settlingMs, prefersReducedMotion]);

  const activePresetId =
    MOTION_PRESETS.find(
      (p) => p.stiffness === stiffness && p.damping === damping && p.mass === mass,
    )?.id ?? null;

  const durationSec = (Math.max(240, metrics.settlingMs) / 1000).toFixed(2);
  const framerSnippet = `transition={{ type: 'spring', stiffness: ${stiffness}, damping: ${damping}, mass: ${mass} }}`;
  const cssBezier =
    metrics.dampingRatio < 0.85
      ? 'cubic-bezier(0.34, 1.32, 0.44, 1)'
      : 'cubic-bezier(0.22, 1, 0.36, 1)';
  const cssSnippet = `transition: transform ${durationSec}s ${cssBezier}, opacity ${durationSec}s ease;`;

  const handleCopy = async (kind: 'framer' | 'css') => {
    const text = kind === 'framer' ? framerSnippet : cssSnippet;
    const ok = await copyTextSafely(text);
    if (ok) {
      setCopiedKey(kind);
      showToast(
        kind === 'framer' ? 'Framer Motion Tersalin' : 'CSS Transition Tersalin',
        text,
      );
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedKey(null), 1800);
    }
  };

  const targetLineY = 26 + (160 - 26 - 18) - (1 / 1.35) * (160 - 26 - 18);

  const comparisonTracks: ReadonlyArray<{
    id: string;
    label: string;
    tag: string;
    highlight?: boolean;
    transition: Record<string, unknown>;
  }> = [
    {
      id: 'linear',
      label: 'Linear',
      tag: `${durationSec}s linear`,
      transition: prefersReducedMotion
        ? { duration: 0 }
        : { duration: Number(durationSec), ease: 'linear' },
    },
    {
      id: 'ease-out',
      label: 'Ease-Out',
      tag: `${durationSec}s cubic`,
      transition: prefersReducedMotion
        ? { duration: 0 }
        : { duration: Number(durationSec), ease: [0.22, 1, 0.36, 1] },
    },
    {
      id: 'spring',
      label: 'Custom Spring',
      tag: `k=${stiffness} c=${damping}`,
      highlight: true,
      transition: prefersReducedMotion
        ? { duration: 0 }
        : { type: 'spring', stiffness, damping, mass },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Presets + UI Element Switcher + Trigger */}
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
                className={`min-h-[38px] px-3.5 py-1.5 rounded-full border font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#E5D0AE] text-[#241914] border-[#E5D0AE] font-medium'
                    : 'bg-[#241914]/75 text-[#EFE6D8]/82 border-[#E5D0AE]/20 hover:border-[#E5D0AE]/50 hover:text-[#E5D0AE]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Pilih elemen UI uji"
            className="inline-flex items-center gap-0.5 rounded-full bg-[#241914] border border-[#4B3529] p-1"
          >
            {(
              [
                { id: 'pill', label: 'Pill' },
                { id: 'card', label: 'Card' },
                { id: 'modal', label: 'Modal' },
              ] as const
            ).map((el) => (
              <button
                key={el.id}
                type="button"
                onClick={() => setDemoElement(el.id)}
                aria-pressed={demoElement === el.id}
                className={`min-h-[32px] px-3 py-1 rounded-full font-mono text-[9.5px] tracking-[0.13em] uppercase transition-colors cursor-pointer ${
                  demoElement === el.id
                    ? 'bg-[#E5D0AE] text-[#241914] font-medium'
                    : 'text-[#C4AB90] hover:text-[#FAF6F0]'
                }`}
              >
                {el.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setToggled((prev) => !prev)}
            className="btn-atelier-primary inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-full bg-[#E5D0AE] text-[#241914] font-mono text-[10px] tracking-[0.14em] uppercase font-medium hover:bg-[#FAF6F0] transition-colors cursor-pointer"
          >
            <Play className="size-3.5" aria-hidden="true" />
            <span>Uji Bersamaan</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoLoop((prev) => !prev)}
            aria-pressed={autoLoop}
            className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full border font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
              autoLoop
                ? 'bg-[#C29868]/25 border-[#E5D0AE]/60 text-[#E5D0AE]'
                : 'bg-[#241914]/65 border-[#E5D0AE]/20 text-[#EFE6D8]/75 hover:border-[#E5D0AE]/45'
            }`}
          >
            <Repeat className="size-3.5" aria-hidden="true" />
            <span>Loop</span>
          </button>
        </div>
      </div>

      {/* Main Split Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left 7 Cols: Side-by-Side 3-Curve Comparison Track + Sliders */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-5 rounded-xl bg-[#241914] border border-[#E5D0AE]/18 p-5">
          <div className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono tracking-[0.16em] uppercase text-[#C4AB90]">
              <span>PERBANDINGAN LANGSUNG · LINEAR VS EASE-OUT VS SPRING</span>
              <span className="tabular-nums text-[#E5D0AE]">
                SETTLE ~{metrics.settlingMs} MS · ζ {metrics.dampingRatio.toFixed(2)}
              </span>
            </div>

            {demoElement === 'pill' ? (
              <div className="space-y-2.5">
                {comparisonTracks.map((track) => (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => setToggled((prev) => !prev)}
                    className={`w-full rounded-xl border p-2.5 text-left transition-colors cursor-pointer ${
                      track.highlight
                        ? 'bg-[#302119] border-[#E5D0AE]/42'
                        : 'bg-[#1B120E]/90 border-[#4B3529]'
                    }`}
                  >
                    <div className="flex items-center justify-between px-1 pb-2 font-mono text-[9.5px] tracking-[0.14em] uppercase">
                      <span className={track.highlight ? 'text-[#E5D0AE] font-medium' : 'text-[#C4AB90]'}>
                        {track.label}
                      </span>
                      <span className="text-[#C4AB90]/80 tabular-nums">{track.tag}</span>
                    </div>
                    <div className="w-full h-9 rounded-full bg-[#241914] border border-[#4B3529] p-1 flex items-center overflow-hidden">
                      <div className={`w-full flex ${toggled ? 'justify-end' : 'justify-start'}`}>
                        <motion.div
                          layout
                          transition={track.transition}
                          className={`h-7 px-3.5 rounded-full font-mono text-[9.5px] tracking-[0.14em] uppercase flex items-center shrink-0 ${
                            track.highlight
                              ? 'bg-linear-to-r from-[#E5D0AE] to-[#C29868] text-[#241914] font-medium'
                              : 'bg-[#4B3529] text-[#FAF6F0]'
                          }`}
                        >
                          {toggled ? 'B' : 'A'}
                        </motion.div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                {comparisonTracks.map((track) => (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => setToggled((prev) => !prev)}
                    className={`rounded-xl border p-3.5 text-left flex flex-col justify-between gap-4 min-h-[158px] cursor-pointer ${
                      track.highlight
                        ? 'bg-[#302119] border-[#E5D0AE]/45'
                        : 'bg-[#1B120E]/90 border-[#4B3529]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 font-mono text-[9.5px] tracking-[0.13em] uppercase">
                      <span className={track.highlight ? 'text-[#E5D0AE] font-medium' : 'text-[#C4AB90]'}>
                        {track.label}
                      </span>
                    </div>

                    <div className="flex items-center justify-center py-2">
                      {demoElement === 'card' ? (
                        <motion.div
                          animate={
                            prefersReducedMotion
                              ? undefined
                              : toggled
                                ? { y: -12, scale: 1.05 }
                                : { y: 4, scale: 0.96 }
                          }
                          transition={track.transition}
                          className={`w-full rounded-lg border px-3 py-3 text-center ${
                            track.highlight
                              ? 'bg-[#E5D0AE] text-[#241914] border-[#E5D0AE]'
                              : 'bg-[#302119] text-[#FAF6F0] border-[#4B3529]'
                          }`}
                        >
                          <span className="font-mono text-[9px] tracking-[0.16em] uppercase font-medium">
                            {toggled ? 'Card Aktif' : 'Card Diam'}
                          </span>
                        </motion.div>
                      ) : (
                        <motion.div
                          animate={
                            prefersReducedMotion
                              ? undefined
                              : toggled
                                ? { scale: 1, opacity: 1, y: 0 }
                                : { scale: 0.84, opacity: 0.55, y: 12 }
                          }
                          transition={track.transition}
                          className={`w-full rounded-xl border p-3 space-y-1.5 ${
                            track.highlight
                              ? 'bg-[#FAF6F0] text-[#241914] border-[#E5D0AE]'
                              : 'bg-[#302119] text-[#FAF6F0] border-[#4B3529]'
                          }`}
                        >
                          <span className="block h-1.5 w-10 rounded-full bg-current opacity-60" />
                          <span className="block h-1.5 w-full rounded-full bg-current opacity-25" />
                          <span className="block font-mono text-[8.5px] tracking-[0.14em] uppercase pt-1">
                            {toggled ? 'Modal Terbuka' : 'Siap Muncul'}
                          </span>
                        </motion.div>
                      )}
                    </div>

                    <span className="font-mono text-[9px] text-[#C4AB90]/80 tabular-nums">
                      {track.tag}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sliders: Stiffness, Damping, Mass */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-[#E5D0AE]/14">
            <label className="space-y-1.5 block">
              <div className="flex justify-between font-mono text-[10px] tracking-[0.13em] uppercase">
                <span className="text-[#EFE6D8]/80">Stiffness</span>
                <span className="text-[#E5D0AE] tabular-nums">{stiffness}</span>
              </div>
              <input
                type="range"
                min={80}
                max={520}
                step={10}
                value={stiffness}
                onChange={(e) => setStiffness(Number(e.target.value))}
                className="w-full accent-[#E5D0AE] cursor-pointer"
              />
            </label>

            <label className="space-y-1.5 block">
              <div className="flex justify-between font-mono text-[10px] tracking-[0.13em] uppercase">
                <span className="text-[#EFE6D8]/80">Damping</span>
                <span className="text-[#E5D0AE] tabular-nums">{damping}</span>
              </div>
              <input
                type="range"
                min={10}
                max={48}
                step={1}
                value={damping}
                onChange={(e) => setDamping(Number(e.target.value))}
                className="w-full accent-[#E5D0AE] cursor-pointer"
              />
            </label>

            <label className="space-y-1.5 block">
              <div className="flex justify-between font-mono text-[10px] tracking-[0.13em] uppercase">
                <span className="text-[#EFE6D8]/80">Mass</span>
                <span className="text-[#E5D0AE] tabular-nums">{mass.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.4}
                max={1.4}
                step={0.05}
                value={mass}
                onChange={(e) => setMass(Number(e.target.value))}
                className="w-full accent-[#E5D0AE] cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Right 5 Cols: Real RK2 Spring Curve + Dual 1-Click Copy Actions */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4 rounded-xl bg-[#241914] border border-[#E5D0AE]/18 p-5">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] uppercase text-[#C4AB90]">
              <span>GRAFIK RESPON PEGAS</span>
              <span className="tabular-nums text-[#E5D0AE]">+{metrics.overshootPct}% OVERSHOOT</span>
            </div>

            <div className="rounded-lg bg-[#1B120E] border border-[#E5D0AE]/14 p-2 overflow-hidden">
              <svg
                viewBox="0 0 440 160"
                className="w-full h-[156px]"
                role="img"
                aria-label="Kurva respon pegas berdasarkan stiffness, damping, dan mass"
              >
                <line
                  x1="16"
                  y1={targetLineY}
                  x2="424"
                  y2={targetLineY}
                  stroke="rgba(229,208,174,0.28)"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <line
                  x1="16"
                  y1="142"
                  x2="424"
                  y2="142"
                  stroke="rgba(229,208,174,0.14)"
                  strokeWidth="1"
                />
                {/* Reference Linear Line */}
                <line
                  x1="16"
                  y1="142"
                  x2="260"
                  y2={targetLineY}
                  stroke="rgba(196,171,144,0.28)"
                  strokeWidth="1"
                  strokeDasharray="2 4"
                />
                <text
                  x="420"
                  y={targetLineY - 5}
                  textAnchor="end"
                  fill="rgba(229,208,174,0.58)"
                  fontSize="9"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  TARGET 1.0
                </text>
                <path
                  d={metrics.pathD}
                  fill="none"
                  stroke="#E5D0AE"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          {/* 1-Click Framer Motion & CSS Copy */}
          <div className="space-y-3 pt-2 border-t border-[#E5D0AE]/14">
            <pre className="rounded-lg bg-[#1B120E] border border-[#E5D0AE]/12 px-3 py-2.5 font-mono text-[10.5px] text-[#E5D0AE]/92 overflow-x-auto leading-relaxed">
              <code>{framerSnippet}</code>
            </pre>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => void handleCopy('framer')}
                className="btn-atelier-primary inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#E5D0AE] text-[#241914] hover:bg-[#FAF6F0] font-mono text-[10px] tracking-[0.13em] uppercase font-medium transition-colors cursor-pointer"
              >
                {copiedKey === 'framer' ? (
                  <Check className="size-3.5 stroke-[2.4]" aria-hidden="true" />
                ) : (
                  <Copy className="size-3.5" aria-hidden="true" />
                )}
                <span>{copiedKey === 'framer' ? 'Tersalin' : 'Salin Framer Motion'}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleCopy('css')}
                className="btn-atelier-ghost inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full border border-[#E5D0AE]/35 bg-[#302119] text-[#E5D0AE] hover:border-[#E5D0AE] hover:text-[#FAF6F0] font-mono text-[10px] tracking-[0.13em] uppercase transition-colors cursor-pointer"
              >
                {copiedKey === 'css' ? (
                  <Check className="size-3.5 stroke-[2.4]" aria-hidden="true" />
                ) : (
                  <Copy className="size-3.5" aria-hidden="true" />
                )}
                <span>{copiedKey === 'css' ? 'Tersalin' : 'Salin CSS'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
