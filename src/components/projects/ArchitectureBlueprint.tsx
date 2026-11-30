import React, { useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import type { BlueprintStage } from '@/data/projects';

interface ArchitectureBlueprintProps {
  projectTitle: string;
  stages: ReadonlyArray<BlueprintStage>;
  stack: string[];
}

/**
 * Editorial HTML/CSS System Architecture & Workflow Blueprint:
 * - Renders sequential engineering pipeline stages (`01` -> `04`) with interactive step inspection,
 *   responsive horizontal desktop flow / vertical mobile progression, and zero decorative clutter.
 */
export const ArchitectureBlueprint: React.FC<ArchitectureBlueprintProps> = ({
  projectTitle,
  stages,
  stack,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);

  if (stages.length === 0) return null;

  const activeStage = stages[activeIndex] ?? stages[0];

  return (
    <div className="rounded-2xl border border-bronze/22 bg-offwhite/90 p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-espresso/12">
        <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-cognac font-medium">
          SYSTEM FLOW BLUEPRINT · {projectTitle}
        </span>
        <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-bronze tabular-nums">
          TAHAP {String(activeIndex + 1).padStart(2, '0')} / {String(stages.length).padStart(2, '0')}
        </span>
      </div>

      {/* Connected Interactive Pipeline Nodes */}
      <div
        role="group"
        aria-label={`Diagram alur arsitektur ${projectTitle}`}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5"
      >
        {stages.map((stage, idx) => {
          const isActive = idx === activeIndex;
          const hasNext = idx < stages.length - 1;
          return (
            <div key={stage.step} className="relative flex flex-col">
              <button
                type="button"
                onClick={() => setActiveIndex(idx)}
                onMouseEnter={() => setActiveIndex(idx)}
                aria-pressed={isActive}
                className={`group flex-1 text-left min-h-[44px] p-4 rounded-xl border transition-all duration-200 flex flex-col justify-between gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-cognac ${
                  isActive
                    ? 'bg-espresso text-ivory border-espresso shadow-[0_12px_28px_rgba(33,24,20,0.16)]'
                    : 'bg-ivory text-espresso border-bronze/20 hover:border-cognac/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-[10px] tracking-[0.2em] uppercase tabular-nums ${
                      isActive ? 'text-champagne' : 'text-cognac'
                    }`}
                  >
                    {stage.step}
                  </span>
                  {hasNext && (
                    <ArrowRight
                      className={`hidden ${idx % 2 === 0 ? 'sm:block' : ''} lg:block size-3.5 transition-transform duration-300 ${
                        isActive ? 'text-champagne translate-x-0.5' : 'text-bronze/60'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                </div>

                <span
                  className={`font-serif text-[1.05rem] sm:text-lg leading-snug font-light ${
                    isActive ? 'text-ivory' : 'text-espresso'
                  }`}
                >
                  {stage.stage}
                </span>
              </button>

              {hasNext && (
                <div
                  aria-hidden="true"
                  className="flex sm:hidden justify-center py-1 text-bronze/65"
                >
                  <ArrowDown className="size-3.5" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Active Node Architectural Detail Strip */}
      <div className="rounded-xl border border-bronze/18 bg-ivory p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-cognac">
            {activeStage.step} · {activeStage.stage}
          </p>
          <p className="font-sans text-xs sm:text-sm text-espresso/85 leading-relaxed">
            {activeStage.detail}
          </p>
        </div>

        <span className="shrink-0 font-mono text-[10px] tracking-[0.14em] uppercase text-bronze/90 border-t sm:border-t-0 sm:border-l border-bronze/18 pt-2 sm:pt-0 sm:pl-4">
          {stack[Math.min(activeIndex, stack.length - 1)] ?? stack[0]}
        </span>
      </div>
    </div>
  );
};
