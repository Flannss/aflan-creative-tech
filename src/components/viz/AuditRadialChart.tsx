import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { RollingNumber } from '@/components/motion/RollingNumber';
import { EASE_LUXURY } from '@/utils/motion';

export type AuditSegmentId = 'all' | 'verified' | 'documented';

interface AuditRadialChartProps {
  variant?: 'full' | 'compact';
  className?: string;
}

const TOTAL_COMPONENTS = 1950;
const VERIFIED_COUNT = 769;
const DOCUMENTED_COUNT = 1181;
const VERIFIED_RATIO = VERIFIED_COUNT / TOTAL_COMPONENTS; // 0.394358...
const DOCUMENTED_RATIO = DOCUMENTED_COUNT / TOTAL_COMPONENTS; // 0.605641...

const CENTER = 110;
const RING_RADIUS = 74;
const CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const GAP_ARC = 6;
const VERIFIED_ARC = Math.max(0, CIRCUMFERENCE * VERIFIED_RATIO - GAP_ARC);
const DOCUMENTED_ARC = Math.max(0, CIRCUMFERENCE * DOCUMENTED_RATIO - GAP_ARC);
const DOCUMENTED_ROTATE_DEG = VERIFIED_RATIO * 360;

// Precomputed 60 watch-dial degree ticks (zero per-render math allocation)
const DIAL_TICKS = Array.from({ length: 60 }, (_, idx) => {
  const angleRad = ((idx * 6 - 90) * Math.PI) / 180;
  const isMajor = idx % 5 === 0;
  const rInner = isMajor ? 90 : 94;
  const rOuter = 99;
  return {
    idx,
    isMajor,
    x1: Number((CENTER + Math.cos(angleRad) * rInner).toFixed(2)),
    y1: Number((CENTER + Math.sin(angleRad) * rInner).toFixed(2)),
    x2: Number((CENTER + Math.cos(angleRad) * rOuter).toFixed(2)),
    y2: Number((CENTER + Math.sin(angleRad) * rOuter).toFixed(2)),
  };
});

interface SegmentReadout {
  value: string;
  sub: string;
  caption: string;
}

const READOUTS: Record<AuditSegmentId, SegmentReadout> = {
  all: {
    value: '1.950',
    sub: 'TOTAL AUDIT',
    caption: 'Komponen ASIS Builder dievaluasi',
  },
  verified: {
    value: '769',
    sub: '39,4% LOLOS',
    caption: 'Lolos standar produksi & responsif',
  },
  documented: {
    value: '1.181',
    sub: '60,6% CATATAN',
    caption: 'Temuan perbaikan + bukti visual',
  },
};

/**
 * Interactive Watch-Dial QA Telemetry Ring for PT Puskomedia ASIS Builder:
 * - 100% real verified internship audit numbers (1.950 total -> 769 lolos / 1.181 catatan).
 * - Pure lightweight SVG with 60 horology ticks and GPU stroke-dashoffset draw-in (`once: true`).
 * - Supports hover & tap inspection with fixed-height readout (zero layout shift).
 */
export const AuditRadialChart: React.FC<AuditRadialChartProps> = ({
  variant = 'full',
  className = '',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [selected, setSelected] = useState<AuditSegmentId>('all');
  const readout = READOUTS[selected];

  const toggleSegment = (seg: Exclude<AuditSegmentId, 'all'>) => {
    setSelected((prev) => (prev === seg ? 'all' : seg));
  };

  const isCompact = variant === 'compact';

  return (
    <div
      data-cursor-tone="dark"
      className={`surface-inset-well rounded-2xl text-[#FAF6F0] ${
        isCompact
          ? 'p-4 flex flex-col sm:flex-row items-center gap-4'
          : 'p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center'
      } ${className}`}
    >
      {/* Watch-Dial Radial Ring SVG */}
      <div
        className={`relative shrink-0 flex items-center justify-center ${
          isCompact ? 'w-[136px] h-[136px]' : 'md:col-span-5 w-full max-w-[188px] mx-auto aspect-square'
        }`}
      >
        <svg
          viewBox="0 0 220 220"
          role="img"
          aria-label="Diagram radial audit 1.950 komponen ASIS Builder: 769 lolos standar produksi (39,4%) dan 1.181 catatan perbaikan (60,6%)"
          className="w-full h-full overflow-visible select-none"
        >
          {/* 60 Subtle Horology Degree Ticks */}
          <g aria-hidden="true">
            {DIAL_TICKS.map((tick) => (
              <line
                key={tick.idx}
                x1={tick.x1}
                y1={tick.y1}
                x2={tick.x2}
                y2={tick.y2}
                stroke={tick.isMajor ? '#E5D0AE' : '#8A6D4B'}
                strokeOpacity={tick.isMajor ? 0.42 : 0.22}
                strokeWidth={tick.isMajor ? 1.1 : 0.75}
                strokeLinecap="round"
              />
            ))}
          </g>

          {/* Subtle Recessed Base Track */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={RING_RADIUS}
            fill="none"
            stroke="#3A281F"
            strokeWidth={isCompact ? 12 : 13}
          />
          <circle
            cx={CENTER}
            cy={CENTER}
            r={RING_RADIUS - 13}
            fill="none"
            stroke="#E5D0AE"
            strokeOpacity="0.12"
            strokeWidth="0.75"
            strokeDasharray="2 4"
          />

          {/* Segment 1: 769 Lolos Standar (39,4% — Brushed Champagne #E5D0AE) */}
          <g transform={`rotate(-90 ${CENTER} ${CENTER})`}>
            <motion.circle
              cx={CENTER}
              cy={CENTER}
              r={RING_RADIUS}
              fill="none"
              stroke="#E5D0AE"
              strokeWidth={selected === 'verified' ? 15 : isCompact ? 12 : 13}
              strokeLinecap="round"
              strokeDasharray={`${VERIFIED_ARC} ${CIRCUMFERENCE}`}
              initial={
                prefersReducedMotion
                  ? false
                  : { strokeDashoffset: VERIFIED_ARC }
              }
              whileInView={{ strokeDashoffset: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.85, ease: EASE_LUXURY }}
              opacity={selected === 'documented' ? 0.34 : 1}
              onMouseEnter={() => setSelected('verified')}
              onMouseLeave={() => setSelected('all')}
              onClick={() => toggleSegment('verified')}
              className="cursor-pointer transition-[opacity,stroke-width] duration-200"
            />
          </g>

          {/* Segment 2: 1.181 Catatan Perbaikan (60,6% — Warm Caramel #C29868) */}
          <g transform={`rotate(${(-90 + DOCUMENTED_ROTATE_DEG).toFixed(2)} ${CENTER} ${CENTER})`}>
            <motion.circle
              cx={CENTER}
              cy={CENTER}
              r={RING_RADIUS}
              fill="none"
              stroke={selected === 'documented' ? '#D6A672' : '#C29868'}
              strokeWidth={selected === 'documented' ? 15 : isCompact ? 12 : 13}
              strokeLinecap="round"
              strokeDasharray={`${DOCUMENTED_ARC} ${CIRCUMFERENCE}`}
              initial={
                prefersReducedMotion
                  ? false
                  : { strokeDashoffset: DOCUMENTED_ARC }
              }
              whileInView={{ strokeDashoffset: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.95, delay: 0.14, ease: EASE_LUXURY }}
              opacity={selected === 'verified' ? 0.34 : 0.92}
              onMouseEnter={() => setSelected('documented')}
              onMouseLeave={() => setSelected('all')}
              onClick={() => toggleSegment('documented')}
              className="cursor-pointer transition-[opacity,stroke-width] duration-200"
            />
          </g>
        </svg>

        {/* Center Tabular Readout (Fixed Slot — Zero Layout Shift) */}
        <button
          type="button"
          onClick={() => setSelected('all')}
          aria-label="Reset tampilan ke total 1.950 komponen audit"
          className="absolute inset-0 m-auto size-[110px] rounded-full flex flex-col items-center justify-center text-center px-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E5D0AE]"
        >
          <span
            className={`font-serif font-light text-[#FAF6F0] leading-none tabular-nums ${
              isCompact ? 'text-2xl' : 'text-[2.05rem]'
            }`}
          >
            <RollingNumber value={readout.value} />
          </span>
          <span
            className={`mt-1.5 font-mono uppercase tracking-[0.16em] leading-none tabular-nums ${
              isCompact ? 'text-[8.5px]' : 'text-[9.5px]'
            } ${
              selected === 'documented' ? 'text-[#C29868]' : 'text-[#E5D0AE]'
            }`}
          >
            {readout.sub}
          </span>
        </button>
      </div>

      {/* Interactive Telemetry Legend & Breakdown */}
      <div className={isCompact ? 'flex-1 min-w-0 space-y-2.5 w-full' : 'md:col-span-7 space-y-4 min-w-0'}>
        <div className="space-y-1">
          <p className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#E5D0AE]/85">
            BUKTI LANGSUNG · AUDIT ASIS BUILDER
          </p>
          {!isCompact && (
            <h4 className="font-serif text-xl sm:text-2xl font-light text-[#FAF6F0] leading-snug">
              Sebaran 1.950 Komponen Terverifikasi
            </h4>
          )}
          <p className="font-sans text-xs text-[#EFE6D8]/75 min-h-[1.25rem]">
            {readout.caption}
          </p>
        </div>

        <div className={`grid gap-2 ${isCompact ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'}`}>
          <button
            type="button"
            onMouseEnter={() => setSelected('verified')}
            onMouseLeave={() => setSelected('all')}
            onClick={() => toggleSegment('verified')}
            aria-pressed={selected === 'verified'}
            className={`text-left rounded-xl border px-3.5 py-2.5 transition-colors cursor-pointer ${
              selected === 'verified'
                ? 'bg-[#302119] border-[#E5D0AE]/65'
                : 'bg-[#241914]/90 border-[#E5D0AE]/14 hover:border-[#E5D0AE]/35'
            }`}
          >
            <div className="flex items-center justify-between gap-2 font-mono text-[9.5px] tracking-[0.14em] uppercase">
              <span className="inline-flex items-center gap-1.5 text-[#E5D0AE]">
                <span aria-hidden="true" className="size-2 rounded-full bg-[#E5D0AE]" />
                <span>Lolos Standar</span>
              </span>
              <span className="text-[#FAF6F0]/80 tabular-nums">39,4%</span>
            </div>
            <p className="mt-1 font-serif text-xl sm:text-2xl font-light text-[#FAF6F0] tabular-nums leading-none">
              769
            </p>
          </button>

          <button
            type="button"
            onMouseEnter={() => setSelected('documented')}
            onMouseLeave={() => setSelected('all')}
            onClick={() => toggleSegment('documented')}
            aria-pressed={selected === 'documented'}
            className={`text-left rounded-xl border px-3.5 py-2.5 transition-colors cursor-pointer ${
              selected === 'documented'
                ? 'bg-[#302119] border-[#C29868]/75'
                : 'bg-[#241914]/90 border-[#E5D0AE]/14 hover:border-[#C29868]/45'
            }`}
          >
            <div className="flex items-center justify-between gap-2 font-mono text-[9.5px] tracking-[0.14em] uppercase">
              <span className="inline-flex items-center gap-1.5 text-[#C29868]">
                <span aria-hidden="true" className="size-2 rounded-full bg-[#C29868]" />
                <span>Catatan QA</span>
              </span>
              <span className="text-[#FAF6F0]/80 tabular-nums">60,6%</span>
            </div>
            <p className="mt-1 font-serif text-xl sm:text-2xl font-light text-[#FAF6F0] tabular-nums leading-none">
              1.181
            </p>
          </button>
        </div>

        {!isCompact && (
          <p className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#C4AB90]/75">
            ARAHKAN ATAU KETUK BUSUR UNTUK INSPEKSI · PT PUSKOMEDIA (NDA)
          </p>
        )}
      </div>
    </div>
  );
};
