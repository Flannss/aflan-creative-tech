import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { SkillDomain } from '@/data/skills';
import { EASE_LUXURY } from '@/utils/motion';

interface SkillDomainRadarProps {
  domains: readonly SkillDomain[];
  selectedDomain: string;
  onSelectDomain: (domainId: string) => void;
  className?: string;
}

const SHORT_SECTOR_LABELS: Record<string, string> = {
  'web-development': 'Web',
  'mobile-development': 'Mobile',
  'software-testing-qa': 'QA',
  'ui-ux-design': 'UI/UX',
  'network-security-tools': 'Jaringan',
  'ai-augmented-dev': 'AI',
};

const CX = 150;
const CY = 150;
const INNER_R = 44;
const MAX_OUTER_R = 110;
const LABEL_R = 128;

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function buildAnnularWedgePath(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startDeg: number,
  endDeg: number,
): string {
  const p1 = polarToCartesian(cx, cy, outerR, startDeg);
  const p2 = polarToCartesian(cx, cy, outerR, endDeg);
  const p3 = polarToCartesian(cx, cy, innerR, endDeg);
  const p4 = polarToCartesian(cx, cy, innerR, startDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;

  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${outerR.toFixed(2)} ${outerR.toFixed(2)} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${innerR.toFixed(2)} ${innerR.toFixed(2)} 0 ${largeArc} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

/**
 * Interactive 6-Domain Polar Coverage Wheel (`/skills`):
 * - Driven strictly by real verified documented skill counts from `src/data/skills.ts`
 *   (ZERO fabricated self-rated percentages!).
 * - Hovering previews a sector; clicking synchronizes live with the active domain filter tab.
 */
export const SkillDomainRadar: React.FC<SkillDomainRadarProps> = ({
  domains,
  selectedDomain,
  onSelectDomain,
  className = '',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const { sectors, totalSkills } = useMemo(() => {
    const count = Math.max(1, domains.length);
    const maxItems = Math.max(1, ...domains.map((d) => d.items.length));
    const total = domains.reduce((sum, d) => sum + d.items.length, 0);
    const stepDeg = 360 / count;
    const padDeg = 3.2;

    const built = domains.map((domain, idx) => {
      const startDeg = idx * stepDeg + padDeg;
      const endDeg = (idx + 1) * stepDeg - padDeg;
      const midDeg = (startDeg + endDeg) * 0.5;
      const ratio = domain.items.length / maxItems;
      const outerR = INNER_R + 28 + ratio * (MAX_OUTER_R - INNER_R - 28);
      const labelPos = polarToCartesian(CX, CY, LABEL_R, midDeg);
      const axisEnd = polarToCartesian(CX, CY, MAX_OUTER_R + 6, idx * stepDeg);
      return {
        domain,
        shortLabel: SHORT_SECTOR_LABELS[domain.id] ?? domain.title,
        count: domain.items.length,
        path: buildAnnularWedgePath(CX, CY, INNER_R, outerR, startDeg, endDeg),
        fullRingPath: buildAnnularWedgePath(CX, CY, INNER_R, MAX_OUTER_R, startDeg, endDeg),
        labelX: labelPos.x,
        labelY: labelPos.y,
        axisX: axisEnd.x,
        axisY: axisEnd.y,
      };
    });

    return { sectors: built, totalSkills: total };
  }, [domains]);

  const focusedId = hoveredId ?? (selectedDomain !== 'all' ? selectedDomain : null);
  const focusedSector = sectors.find((s) => s.domain.id === focusedId) ?? null;

  const handleSectorClick = (domainId: string) => {
    onSelectDomain(selectedDomain === domainId ? 'all' : domainId);
  };

  return (
    <div
      data-cursor-tone="dark"
      className={`surface-inset-well rounded-2xl p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center ${className}`}
    >
      {/* Polar Horology Wheel SVG */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.36, ease: EASE_LUXURY }}
        className="lg:col-span-5 relative w-full max-w-[230px] mx-auto aspect-square"
      >
        <svg
          viewBox="0 0 300 300"
          role="img"
          aria-label={`Diagram polar 6 bidang keahlian terdokumentasi: total ${totalSkills} keahlian nyata`}
          className="w-full h-full overflow-visible select-none"
        >
          {/* Concentric Calibration Rings */}
          {[68, 89, 110].map((r) => (
            <circle
              key={r}
              cx={CX}
              cy={CY}
              r={r}
              fill="none"
              stroke="#E5D0AE"
              strokeOpacity="0.11"
              strokeWidth="0.8"
              strokeDasharray={r === 110 ? undefined : '2 4'}
            />
          ))}

          {/* 6 Radial Divider Hairlines */}
          {sectors.map((s) => (
            <line
              key={`axis-${s.domain.id}`}
              x1={CX}
              y1={CY}
              x2={s.axisX.toFixed(2)}
              y2={s.axisY.toFixed(2)}
              stroke="#E5D0AE"
              strokeOpacity="0.14"
              strokeWidth="0.75"
            />
          ))}

          {/* Interactive Data Wedges */}
          {sectors.map((sector) => {
            const isSelected = selectedDomain === sector.domain.id;
            const isHovered = hoveredId === sector.domain.id;
            const isEmphasized = isSelected || isHovered;
            const isDimmed = focusedId !== null && !isEmphasized;

            return (
              <g key={sector.domain.id}>
                {/* Subtle full-capacity sector backdrop */}
                <path
                  d={sector.fullRingPath}
                  fill="#2A1D16"
                  fillOpacity={isEmphasized ? 0.85 : 0.45}
                  className="pointer-events-none transition-opacity duration-200"
                />

                {/* Real Verified Count Proportional Wedge */}
                <path
                  d={sector.path}
                  fill={isEmphasized ? '#E5D0AE' : '#C29868'}
                  fillOpacity={isEmphasized ? 0.92 : isDimmed ? 0.24 : 0.48}
                  stroke={isEmphasized ? '#FAF6F0' : '#E5D0AE'}
                  strokeOpacity={isEmphasized ? 0.85 : 0.35}
                  strokeWidth={isEmphasized ? 1.25 : 0.85}
                  onMouseEnter={() => setHoveredId(sector.domain.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => handleSectorClick(sector.domain.id)}
                  role="button"
                  tabIndex={0}
                  aria-label={`${sector.domain.title}: ${sector.count} keahlian terdokumentasi`}
                  aria-pressed={isSelected}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSectorClick(sector.domain.id);
                    }
                  }}
                  className="cursor-pointer transition-all duration-250 focus-visible:outline-none"
                />

                {/* Perimeter Short Domain Label */}
                <text
                  x={sector.labelX.toFixed(1)}
                  y={sector.labelY.toFixed(1)}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={isEmphasized ? '#E5D0AE' : '#C4AB90'}
                  fontSize="9.5"
                  fontFamily="IBM Plex Mono, monospace"
                  letterSpacing="0.12em"
                  className="pointer-events-none uppercase transition-colors duration-200"
                >
                  {sector.shortLabel}
                </text>
              </g>
            );
          })}

          {/* Recessed Center Hub Disc */}
          <circle
            cx={CX}
            cy={CY}
            r={INNER_R - 2}
            fill="#1B120E"
            stroke="#E5D0AE"
            strokeOpacity="0.28"
            strokeWidth="1"
          />
        </svg>

        {/* Center Readout Overlay */}
        <button
          type="button"
          onClick={() => onSelectDomain('all')}
          aria-label="Tampilkan semua 6 bidang keahlian"
          className="absolute inset-0 m-auto size-[76px] rounded-full flex flex-col items-center justify-center text-center px-1 cursor-pointer"
        >
          <span className="font-serif text-2xl font-light text-[#FAF6F0] leading-none tabular-nums">
            {focusedSector ? focusedSector.count : totalSkills}
          </span>
          <span className="mt-1 font-mono text-[8px] tracking-[0.15em] uppercase text-[#E5D0AE] leading-tight truncate max-w-[68px]">
            {focusedSector ? focusedSector.shortLabel : 'TOTAL'}
          </span>
        </button>
      </motion.div>

      {/* Right Column: Live Synchronized Domain Ledger */}
      <div className="lg:col-span-7 space-y-3.5 min-w-0">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="space-y-0.5 min-w-0">
            <p className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#E5D0AE]/85">
              SEBARAN 6 BIDANG · DATA TERDOKUMENTASI
            </p>
            <h2 className="font-serif text-lg sm:text-xl font-light text-[#FAF6F0] truncate">
              {focusedSector
                ? `${focusedSector.domain.title} (${focusedSector.count} Keahlian)`
                : `Semua Bidang (${totalSkills} Keahlian Terdokumentasi)`}
            </h2>
          </div>

          {selectedDomain !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectDomain('all')}
              className="min-h-[36px] px-3.5 py-1 rounded-full border border-[#E5D0AE]/40 bg-[#241914] font-mono text-[9.5px] tracking-[0.15em] uppercase text-[#E5D0AE] hover:border-[#E5D0AE] hover:bg-[#E5D0AE] hover:text-[#241914] transition-colors cursor-pointer shrink-0"
            >
              Semua Bidang · Reset
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {sectors.map((sector) => {
            const isSelected = selectedDomain === sector.domain.id;
            const isHovered = hoveredId === sector.domain.id;
            return (
              <button
                key={`legend-${sector.domain.id}`}
                type="button"
                onMouseEnter={() => setHoveredId(sector.domain.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => handleSectorClick(sector.domain.id)}
                aria-pressed={isSelected}
                className={`text-left rounded-xl border px-3 py-2.5 min-h-[54px] transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#E5D0AE] text-[#241914] border-[#E5D0AE]'
                    : isHovered
                      ? 'bg-[#302119] text-[#FAF6F0] border-[#E5D0AE]/45'
                      : 'bg-[#241914]/90 text-[#EFE6D8] border-[#E5D0AE]/14 hover:border-[#E5D0AE]/32'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[9.5px] tracking-[0.14em] uppercase">
                  <span className={isSelected ? 'text-[#241914]/75 font-medium' : 'text-[#C4AB90]'}>
                    {sector.domain.index}
                  </span>
                  <span className={`tabular-nums font-medium ${isSelected ? 'text-[#241914]' : 'text-[#E5D0AE]'}`}>
                    {sector.count} item
                  </span>
                </div>
                <span className="mt-1 block font-serif text-sm sm:text-[15px] leading-snug font-medium truncate">
                  {sector.shortLabel}
                </span>
              </button>
            );
          })}
        </div>

        <p className="font-sans text-xs text-[#C4AB90]/85 leading-relaxed">
          Skala sektor dihitung langsung dari jumlah keahlian yang tercatat di portofolio—bukan persentase klaim subjektif. Klik sektor mana saja untuk menyaring daftar di bawah.
        </p>
      </div>
    </div>
  );
};
