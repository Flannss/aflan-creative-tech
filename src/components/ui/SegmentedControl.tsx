import type React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { SPRING_NAV_PILL } from '@/utils/motion';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  badge?: string | number;
}

interface SegmentedControlProps<T extends string> {
  options: ReadonlyArray<SegmentedOption<T>>;
  value: T;
  onChange: (nextValue: T) => void;
  layoutId: string;
  ariaLabel: string;
  variant?: 'hairline' | 'pill';
  surface?: 'dark' | 'light';
  size?: 'sm' | 'md';
  roleMode?: 'tablist' | 'group';
  className?: string;
}

/**
 * Quiet editorial navigation tabs (`variant="hairline"`, default for page filters)
 * or compact liquid-glass selector (`variant="pill"` for focused workbench switchers).
 * Maintains `relative isolate`, zero negative z-index, `>= 44px` touch targets,
 * and unclipped horizontal scrolling across Mobile, Tablet, and Desktop.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  ariaLabel,
  variant = 'hairline',
  surface = 'dark',
  size = 'md',
  roleMode = 'tablist',
  className = '',
}: SegmentedControlProps<T>) {
  const prefersReducedMotion = useReducedMotion();
  const isLight = surface === 'light';

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (options.length <= 1) return;
    const currentIndex = options.findIndex((o) => o.value === value);
    if (currentIndex < 0) return;

    let nextIndex: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % options.length;
    } else if (e.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + options.length) % options.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = options.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      onChange(options[nextIndex].value);
      const buttons = e.currentTarget.querySelectorAll<HTMLButtonElement>('button');
      const targetBtn = buttons[nextIndex];
      targetBtn?.focus();
      targetBtn?.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        inline: 'nearest',
        block: 'nearest',
      });
    }
  };

  if (variant === 'hairline') {
    const gapClass = size === 'sm' ? 'gap-4 sm:gap-5' : 'gap-5 sm:gap-7';
    const textClass =
      size === 'sm'
        ? 'min-h-[44px] py-2 px-0.5 text-[10px] sm:text-[11px] tracking-[0.14em]'
        : 'min-h-[44px] py-2.5 px-0.5 text-[11px] sm:text-xs tracking-[0.14em]';

    return (
      <div
        className={`w-full max-w-full min-w-0 overflow-x-auto scrollbar-hide snap-x snap-mandatory scroll-px-2 ${className}`}
      >
        <div
          role={roleMode}
          aria-label={ariaLabel}
          onKeyDown={handleKeyDown}
          className={`relative isolate inline-flex flex-nowrap items-center ${gapClass} min-w-full pr-4 sm:pr-0 border-b whitespace-nowrap ${
            isLight ? 'border-[#8E6B4B]/20' : 'border-[#DFC8A6]/15'
          }`}
        >
          {options.map((option) => {
            const active = option.value === value;
            const tabProps =
              roleMode === 'tablist'
                ? {
                    role: 'tab' as const,
                    'aria-selected': active,
                    tabIndex: active ? 0 : -1,
                  }
                : { 'aria-pressed': active };

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onChange(option.value)}
                {...tabProps}
                className={`relative z-10 isolate snap-start shrink-0 inline-flex items-center gap-1.5 font-mono uppercase whitespace-nowrap transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-champagne ${textClass} ${
                  isLight
                    ? active
                      ? 'text-[#211814] font-medium'
                      : 'text-[#6E4F3A]/85 hover:text-[#211814]'
                    : active
                      ? 'text-[#F6F1E9] font-medium'
                      : 'text-[#C2AA91]/80 hover:text-[#F6F1E9]'
                }`}
              >
                <span className="relative z-10 whitespace-nowrap">{option.label}</span>
                {option.badge !== undefined && (
                  <span
                    className={`relative z-10 text-[10px] tabular-nums whitespace-nowrap ${
                      isLight
                        ? active
                          ? 'text-[#6E4F3A]'
                          : 'text-[#8E6B4B]/80'
                        : active
                          ? 'text-[#DFC8A6]'
                          : 'text-[#C2AA91]/70'
                    }`}
                  >
                    ({option.badge})
                  </span>
                )}
                {active && (
                  <motion.span
                    layoutId={layoutId}
                    aria-hidden="true"
                    transition={prefersReducedMotion ? { duration: 0 } : SPRING_NAV_PILL}
                    className={`pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[2px] ${
                      isLight
                        ? 'bg-[#211814]'
                        : 'bg-[#DFC8A6] shadow-[0_0_10px_rgba(223,200,166,0.45)]'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const padClass =
    size === 'sm'
      ? 'min-h-[40px] sm:min-h-[38px] px-3 sm:px-4 py-1.5 sm:py-2 text-[10px] tracking-[0.11em] sm:tracking-[0.14em]'
      : 'min-h-[44px] px-3 sm:px-4.5 py-2 text-[10px] sm:text-[11px] tracking-[0.1em] sm:tracking-[0.14em]';

  return (
    <div
      className={`w-full max-w-full min-w-0 overflow-x-auto scrollbar-hide snap-x snap-mandatory scroll-px-4 py-6 -my-6 px-3 -mx-3 sm:px-3.5 sm:-mx-3.5 ${className}`}
    >
      <div
        role={roleMode}
        aria-label={ariaLabel}
        onKeyDown={handleKeyDown}
        className={`relative isolate inline-flex flex-nowrap items-center gap-1 sm:gap-1.5 p-1 sm:p-1.5 rounded-full w-max whitespace-nowrap border ${
          isLight
            ? 'bg-[#FAF7F1] border-[#8A6D4B]/24'
            : 'bg-[#33241C] border-[#DFC8A6]/20'
        }`}
      >
        {options.map((option) => {
          const active = option.value === value;
          const tabProps =
            roleMode === 'tablist'
              ? {
                  role: 'tab' as const,
                  'aria-selected': active,
                  tabIndex: active ? 0 : -1,
                }
              : { 'aria-pressed': active };

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              {...tabProps}
                className={`relative z-10 isolate snap-start shrink-0 inline-flex items-center gap-1.5 rounded-full font-mono uppercase whitespace-nowrap transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-champagne ${padClass} ${
                  isLight
                    ? active
                      ? 'text-[#F6F1E9] font-medium'
                      : 'text-[#4A3728] hover:text-[#211814]'
                    : active
                      ? 'text-[#211814] font-medium'
                      : 'text-[#F6F1E9]/88 hover:text-[#DFC8A6]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={layoutId}
                    aria-hidden="true"
                    transition={prefersReducedMotion ? { duration: 0 } : SPRING_NAV_PILL}
                    className={`pointer-events-none absolute inset-0 z-0 rounded-full ${
                      isLight
                        ? 'bg-[#211814] shadow-[inset_0_1px_0_rgba(223,200,166,0.22),0_4px_12px_rgba(33,24,20,0.18)]'
                        : 'bg-[#DFC8A6] shadow-[inset_0_1px_0_rgba(246,241,233,0.30),0_4px_12px_rgba(10,7,5,0.24)]'
                    }`}
                  />
                )}
              <span className="relative z-10 whitespace-nowrap">{option.label}</span>
              {option.badge !== undefined && (
                <span
                  className={`relative z-10 text-[10px] tabular-nums whitespace-nowrap ${
                    isLight
                      ? active
                        ? 'text-[#DFC8A6]/90'
                        : 'text-[#6E4F3A]'
                      : active
                        ? 'text-[#211814]/80'
                        : 'text-[#DFC8A6]/90'
                  }`}
                >
                  ({option.badge})
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
