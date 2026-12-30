import React, { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

export type ScrollScrubMode =
  | 'expand-clip'
  | 'tilt-flatten'
  | 'headline-spread'
  | 'parallax-media';

interface ScrollScrubStageProps {
  children: React.ReactNode;
  mode: ScrollScrubMode;
  className?: string;
}

const SCRUB_SPRING = {
  stiffness: 140,
  damping: 24,
  mass: 0.25,
} as const;

const ExpandClipStage: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 95%', 'center 55%'],
  });
  const smooth = useSpring(scrollYProgress, SCRUB_SPRING);
  const clipPath = useTransform(
    smooth,
    [0, 1],
    ['inset(6% 5% 6% 5% round 16px)', 'inset(0% 0% 0% 0% round 14px)'],
  );
  const scale = useTransform(smooth, [0, 1], [0.95, 1]);
  const opacity = useTransform(smooth, [0, 0.42], [0.88, 1]);

  return (
    <div ref={ref} className={className}>
      <motion.div
        style={{ clipPath, scale, opacity }}
        className="w-full h-full will-change-[transform,clip-path,opacity]"
      >
        {children}
      </motion.div>
    </div>
  );
};

const TiltFlattenStage: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 96%', 'center 64%'],
  });
  const smooth = useSpring(scrollYProgress, SCRUB_SPRING);
  const rotateX = useTransform(smooth, [0, 1], [10, 0]);
  const y = useTransform(smooth, [0, 1], [24, 0]);
  const opacity = useTransform(smooth, [0, 0.45], [0.84, 1]);

  return (
    <div ref={ref} className={className}>
      <motion.div
        style={{
          rotateX,
          y,
          opacity,
          transformPerspective: 920,
          transformOrigin: 'center bottom',
        }}
        className="w-full will-change-[transform,opacity]"
      >
        {children}
      </motion.div>
    </div>
  );
};

const HeadlineSpreadStage: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 95%', 'center 60%'],
  });
  const smooth = useSpring(scrollYProgress, SCRUB_SPRING);
  const scale = useTransform(smooth, [0, 1], [0.95, 1]);
  const y = useTransform(smooth, [0, 1], [12, 0]);
  const letterSpacing = useTransform(smooth, [0, 1], ['0.03em', '-0.015em']);
  const opacity = useTransform(smooth, [0, 0.45], [0.84, 1]);

  return (
    <div ref={ref} className={className}>
      <motion.div
        style={{ scale, y, letterSpacing, opacity, transformOrigin: 'left center' }}
        className="will-change-[transform,opacity]"
      >
        {children}
      </motion.div>
    </div>
  );
};

const ParallaxMediaStage: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, SCRUB_SPRING);
  const y = useTransform(smooth, [0, 1], [-18, 18]);

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div
        style={{ y, scale: 1.09 }}
        className="w-full h-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
};

/**
 * Continuous GPU Scroll-Scrubbed Choreography Primitive (60–120 FPS Native Compositor):
 * - Drives strictly `transform`, `clipPath`, and `opacity` from native scroll progress
 *   smoothed via a light spring (`stiffness: 140, damping: 24, mass: 0.25`)—never hijacking
 *   wheel scroll or calling `getBoundingClientRect` inside custom listeners.
 * - Automatically collapses to a zero-overhead static `<div>` under `prefers-reduced-motion`.
 */
export const ScrollScrubStage: React.FC<ScrollScrubStageProps> = ({
  children,
  mode,
  className = '',
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  switch (mode) {
    case 'expand-clip':
      return <ExpandClipStage className={className}>{children}</ExpandClipStage>;
    case 'tilt-flatten':
      return <TiltFlattenStage className={className}>{children}</TiltFlattenStage>;
    case 'headline-spread':
      return <HeadlineSpreadStage className={className}>{children}</HeadlineSpreadStage>;
    case 'parallax-media':
      return <ParallaxMediaStage className={className}>{children}</ParallaxMediaStage>;
  }
};
