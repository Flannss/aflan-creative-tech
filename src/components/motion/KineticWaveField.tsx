import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

interface KineticWaveFieldProps {
  active?: boolean;
  className?: string;
}

/**
 * Pure CSS/SVG Architectural Meridian Arc Overlay (0 JS Frames Per Second):
 * - Crisp vector lines at every Retina/120Hz DPR.
 * - Barely-perceptible CSS GPU rotation (`64s linear infinite`) on outer arc ring,
 *   automatically paused via `IntersectionObserver` when scrolled offscreen or under reduced-motion.
 */
export const KineticWaveField: React.FC<KineticWaveFieldProps> = ({
  active = true,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [inView, setInView] = useState(true);
  const [tabHidden, setTabHidden] = useState(
    () => typeof document !== 'undefined' && document.hidden,
  );

  useEffect(() => {
    const el = containerRef.current;
    const observer =
      el && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => setInView(Boolean(entry?.isIntersecting)),
            { threshold: 0.01 },
          )
        : null;
    if (el && observer) observer.observe(el);

    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const shouldRotate = active && inView && !tabHidden && !prefersReducedMotion;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        className="w-full h-full opacity-90"
      >
        <path
          d="M-40 650 Q 720 430 1480 250"
          stroke="rgba(223, 200, 166, 0.11)"
          strokeWidth="0.9"
        />
        <path
          d="M-40 270 Q 720 490 1480 680"
          stroke="rgba(185, 141, 97, 0.08)"
          strokeWidth="0.85"
          strokeDasharray="4 9"
        />

        <g
          style={{
            transformOrigin: '720px 486px',
            animationPlayState: shouldRotate ? 'running' : 'paused',
          }}
          className="aflan-ring-cw"
        >
          <path
            d="M 380 486 A 340 340 0 0 1 920 212"
            stroke="rgba(223, 200, 166, 0.13)"
            strokeWidth="0.95"
          />
          <circle
            cx="720"
            cy="486"
            r="410"
            stroke="rgba(223, 200, 166, 0.06)"
            strokeWidth="0.8"
            strokeDasharray="24 180"
          />
        </g>
        <g
          style={{
            transformOrigin: '720px 486px',
            animationPlayState: shouldRotate ? 'running' : 'paused',
          }}
          className="aflan-ring-ccw"
        >
          <path
            d="M 1165 486 A 445 445 0 0 1 560 900"
            stroke="rgba(185, 141, 97, 0.11)"
            strokeWidth="0.85"
            strokeDasharray="4 10"
          />
        </g>
      </svg>
    </div>
  );
};
