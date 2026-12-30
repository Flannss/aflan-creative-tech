import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';

interface VelocityMarqueeBridgeProps {
  active?: boolean;
}

const PRIMARY_ITEMS = [
  'FRONTEND ENGINEERING',
  'UI/UX SYSTEMS',
  'SOFTWARE QA AUDIT',
  'FLUTTER & FIREBASE',
  'SATU RUANG CREATIVE',
  'ASIS BUILDER',
] as const;

const SECONDARY_ITEMS = [
  'UNIVERSITAS AMIKOM PURWOKERTO',
  'TI24A',
  'PT PUSKOMEDIA INDONESIA KREATIF',
  'CCNA CISCO',
  'JPMBA 2026',
] as const;

function wrapPercent(min: number, max: number, v: number): number {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
}

/**
 * Dual-Track Scroll-Velocity Marquee Bridge (`Hero` #211814 -> `Selected Works` #2A1F1A):
 * - Zero empty scroll void (`py-6 sm:py-8`).
 * - `dt`-clamped `useAnimationFrame` paired with `useScroll` + `useVelocity` + `useSpring`
 *   so fast scrolling smoothly accelerates and gently reverses marquee drift at 120 FPS.
 * - Auto-pauses when offscreen (`IntersectionObserver`), tab hidden, or `prefers-reduced-motion`.
 */
export const VelocityMarqueeBridge: React.FC<VelocityMarqueeBridgeProps> = ({
  active = true,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [isInView, setIsInView] = useState(true);
  const [isTabHidden, setIsTabHidden] = useState(
    () => typeof document !== 'undefined' && document.hidden,
  );

  useEffect(() => {
    const el = sectionRef.current;
    const observer =
      el && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => setIsInView(Boolean(entry?.isIntersecting)),
            { threshold: 0.01 },
          )
        : null;

    if (el && observer) observer.observe(el);

    const onVisibility = () => setIsTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 380,
    mass: 0.4,
  });
  const velocityFactor = useTransform(smoothVelocity, [-2400, 0, 2400], [-3.8, 0, 3.8], {
    clamp: true,
  });

  const baseXTop = useMotionValue(0);
  const baseXBottom = useMotionValue(-25);
  const directionRef = useRef<number>(1);

  const running = active && isInView && !isTabHidden && !prefersReducedMotion;

  useAnimationFrame((_, delta) => {
    if (!running) return;
    // Clamp dt for 60Hz / 120Hz / 144Hz frame-rate independence
    const dt = Math.min(delta, 50) / 1000;
    const vFactor = velocityFactor.get();

    if (vFactor < -0.15) {
      directionRef.current = -1;
    } else if (vFactor > 0.15) {
      directionRef.current = 1;
    }

    const baseCruise = 2.6; // % per second
    const boost = Math.abs(vFactor) * 3.1;
    const stepTop = directionRef.current * (baseCruise + boost) * dt;
    const stepBottom = -directionRef.current * (baseCruise * 0.82 + boost * 0.88) * dt;

    baseXTop.set(wrapPercent(-50, 0, baseXTop.get() - stepTop));
    baseXBottom.set(wrapPercent(-50, 0, baseXBottom.get() - stepBottom));
  });

  const topTransform = useTransform(baseXTop, (v) => `translate3d(${v}%, 0, 0)`);
  const bottomTransform = useTransform(baseXBottom, (v) => `translate3d(${v}%, 0, 0)`);

  return (
    <section
      ref={sectionRef}
      aria-label="Ringkasan disiplin dan afiliasi Aflan"
      style={{ contain: 'layout paint' }}
      className="micro-guilloche-dark relative w-full bg-linear-to-b from-[#241914] via-[#2A1D16] to-[#302119] py-6 sm:py-8 border-y border-[#E5D0AE]/14 overflow-x-clip select-none"
    >
      <div className="space-y-3 sm:space-y-3.5 overflow-hidden">
        {/* Track 1: Primary Editorial Serif (Pure GPU translate3d + Velocity Boost) */}
        <div className="overflow-hidden">
          <motion.div
            style={{ transform: prefersReducedMotion ? 'translate3d(0%, 0, 0)' : topTransform }}
            className="flex w-max items-center will-change-transform"
          >
            {[0, 1].map((dupIdx) => (
              <div
                key={`primary-${dupIdx}`}
                aria-hidden={dupIdx === 1}
                className="flex items-center shrink-0 gap-6 sm:gap-9 pr-6 sm:pr-9"
              >
                {PRIMARY_ITEMS.map((item, idx) => (
                  <React.Fragment key={`${dupIdx}-${item}`}>
                    <span
                      className={`font-serif text-xl sm:text-2xl lg:text-[1.85rem] tracking-[0.06em] uppercase whitespace-nowrap leading-none ${
                        idx % 2 === 1
                          ? 'italic font-light text-[#DFC8A6]'
                          : 'font-light text-[#F6F1E9]/92'
                      }`}
                    >
                      {item}
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-[11px] text-[#B08960] shrink-0"
                    >
                      ·
                    </span>
                  </React.Fragment>
                ))}
              </div>
            ))}
          </motion.div>
        </div>

        {/* Track 2: Counter-Direction Subtle Monospace (Pure GPU translate3d) */}
        <div className="overflow-hidden">
          <motion.div
            style={{ transform: prefersReducedMotion ? 'translate3d(0%, 0, 0)' : bottomTransform }}
            className="flex w-max items-center will-change-transform"
          >
            {[0, 1].map((dupIdx) => (
              <div
                key={`secondary-${dupIdx}`}
                aria-hidden={dupIdx === 1}
                className="flex items-center shrink-0 gap-5 sm:gap-8 pr-5 sm:pr-8"
              >
                {SECONDARY_ITEMS.map((item) => (
                  <React.Fragment key={`${dupIdx}-${item}`}>
                    <span className="font-mono text-[10px] sm:text-[11px] tracking-[0.24em] uppercase text-[#C2AA91]/85 whitespace-nowrap">
                      {item}
                    </span>
                    <span
                      aria-hidden="true"
                      className="size-1 rounded-full bg-[#8A6D4B] shrink-0"
                    />
                  </React.Fragment>
                ))}
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};
