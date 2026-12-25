import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Link2 } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { copyTextSafely } from '@/utils/clipboard';
import { EASE_LUXURY } from '@/utils/motion';

interface CopyLinkButtonProps {
  url: string;
  label?: string;
  copiedLabel?: string;
  toastTitle?: string;
  surface?: 'dark' | 'light';
  size?: 'sm' | 'md';
  className?: string;
}

/**
 * Editorial link-copy action button with smooth icon morph (Link2 -> Check)
 * and synchronized global Toast notification.
 */
export const CopyLinkButton: React.FC<CopyLinkButtonProps> = ({
  url,
  label = 'Copy Link',
  copiedLabel = 'Tautan Tersalin',
  toastTitle = 'Tautan Tersalin',
  surface = 'dark',
  size = 'md',
  className = '',
}) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { showToast } = useToast();

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    const copiedOk = await copyTextSafely(url);
    if (copiedOk) {
      setCopied(true);
      showToast(toastTitle, url);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
        timerRef.current = null;
      }, 2600);
    } else {
      showToast('Salin Manual', url);
    }
  };

  const sizeClass =
    size === 'sm'
      ? 'min-h-[44px] sm:min-h-[38px] px-4 py-2 text-[10px] tracking-[0.16em]'
      : 'min-h-[44px] px-4 sm:px-5 py-2.5 text-[10px] sm:text-[11px] tracking-[0.16em]';

  const surfaceClass =
    surface === 'dark'
      ? copied
        ? 'border-champagne bg-champagne text-obsidian font-medium'
        : 'border-champagne/30 bg-espresso/60 text-champagne hover:border-champagne hover:text-ivory'
      : copied
        ? 'border-espresso bg-espresso text-ivory font-medium'
        : 'border-espresso/25 bg-offwhite text-espresso hover:border-bronze hover:text-cognac';

  return (
    <motion.button
      type="button"
      onClick={handleCopy}
      data-cursor="copy"
      whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
      aria-label={copied ? copiedLabel : `${label}: ${url}`}
      className={`inline-flex items-center justify-center gap-2 rounded-full border font-mono uppercase whitespace-nowrap transition-colors duration-250 cursor-pointer focus-visible:outline-2 focus-visible:outline-champagne ${sizeClass} ${surfaceClass} ${className}`}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {copied ? (
          <motion.span
            key="copied-state"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, filter: 'blur(2px)', y: 3 }
            }
            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, filter: 'blur(2px)', y: -3 }
            }
            transition={{ duration: 0.18, ease: EASE_LUXURY }}
            className="inline-flex items-center gap-2"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-3.5 shrink-0"
              aria-hidden="true"
            >
              <motion.path
                d="M5 13l4 4L19 7"
                initial={prefersReducedMotion ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
              />
            </svg>
            <span>{copiedLabel}</span>
          </motion.span>
        ) : (
          <motion.span
            key="idle-state"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, filter: 'blur(2px)', y: 3 }
            }
            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, filter: 'blur(2px)', y: -3 }
            }
            transition={{ duration: 0.18, ease: EASE_LUXURY }}
            className="inline-flex items-center gap-2"
          >
            <Link2 className="size-3.5 shrink-0" aria-hidden="true" />
            <span>{label}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
};
