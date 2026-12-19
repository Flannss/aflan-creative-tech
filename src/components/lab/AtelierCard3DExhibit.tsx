import React, { useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Check, Copy, ExternalLink, FileText, RefreshCw } from 'lucide-react';
import { MonogramMark } from '@/components/brand/Monogram';
import { contactData } from '@/data/contact';
import { openCvModal } from '@/data/cv';
import { useToast } from '@/hooks/useToast';
import { copyTextSafely } from '@/utils/clipboard';

type CardMaterial = 'walnut' | 'champagne' | 'obsidian';

const MATERIALS: ReadonlyArray<{
  id: CardMaterial;
  label: string;
  surfaceClass: string;
  inkPrimary: string;
  inkMuted: string;
  borderClass: string;
}> = [
  {
    id: 'walnut',
    label: 'Warm Walnut',
    surfaceClass: 'bg-linear-to-br from-[#3D2B22] via-[#33241C] to-[#211814]',
    inkPrimary: 'text-[#F6F1E9]',
    inkMuted: 'text-[#DFC8A6]/80',
    borderClass: 'border-[#B08960]/45',
  },
  {
    id: 'champagne',
    label: 'Brushed Champagne',
    surfaceClass: 'bg-linear-to-br from-[#EFE4D2] via-[#DFC8A6] to-[#B9966E]',
    inkPrimary: 'text-[#211814]',
    inkMuted: 'text-[#453227]/85',
    borderClass: 'border-[#8A6D4B]/55',
  },
  {
    id: 'obsidian',
    label: 'Smoked Obsidian',
    surfaceClass: 'bg-linear-to-br from-[#2A1F1A] via-[#1A120E] to-[#120C09]',
    inkPrimary: 'text-[#DFC8A6]',
    inkMuted: 'text-[#C2AA91]/75',
    borderClass: 'border-[#DFC8A6]/32',
  },
];

const SPRING_RIG = { stiffness: 220, damping: 20, mass: 0.45 } as const;

/**
 * Exhibit 02 — 3D Atelier Identity Card (Tactile Specular Rig):
 * - Smooth spring `rotateX`/`rotateY` responding to pointer hover or touch drag.
 * - Live moving Champagne specular light beam + click-to-flip back face + 3 material finishes.
 */
export const AtelierCard3DExhibit: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const { showToast } = useToast();
  const [material, setMaterial] = useState<CardMaterial>('walnut');
  const [flipped, setFlipped] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const ok = await copyTextSafely(contactData.email);
    if (ok) {
      setCopiedEmail(true);
      showToast('Email Tersalin', contactData.email);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    }
  };

  const normX = useMotionValue(0);
  const normY = useMotionValue(0);
  const smoothX = useSpring(normX, SPRING_RIG);
  const smoothY = useSpring(normY, SPRING_RIG);

  const rotateX = useTransform(smoothY, [-0.5, 0.5], prefersReducedMotion ? [0, 0] : [16, -16]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], prefersReducedMotion ? [0, 0] : [-18, 18]);
  const beamPos = useTransform(smoothX, [-0.5, 0.5], [15, 85]);
  const beamOpacity = useTransform(smoothY, [-0.5, 0, 0.5], [0.22, 0.12, 0.24]);
  const specularBeam = useMotionTemplate`linear-gradient(115deg, transparent ${beamPos}%, rgba(255,248,236,0.32) calc(${beamPos}% + 9%), rgba(223,200,166,0.14) calc(${beamPos}% + 18%), transparent calc(${beamPos}% + 30%))`;

  const mat = MATERIALS.find((m) => m.id === material) ?? MATERIALS[0];

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ry = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    normX.set(Math.max(-0.5, Math.min(0.5, rx)));
    normY.set(Math.max(-0.5, Math.min(0.5, ry)));
  };

  const resetTilt = () => {
    normX.set(0);
    normY.set(0);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-full bg-[#211814] border border-[#453227] p-1">
          {MATERIALS.map((item) => {
            const active = material === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMaterial(item.id)}
                aria-pressed={active}
                className={`min-h-[38px] px-4 py-1.5 rounded-full font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#DFC8A6] text-[#211814] font-medium'
                    : 'text-[#EAE0D0]/78 hover:text-[#DFC8A6]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setFlipped((prev) => !prev)}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full border border-[#B08960]/45 bg-[#211814] text-[#DFC8A6] hover:bg-[#DFC8A6] hover:text-[#211814] font-mono text-[10px] tracking-[0.15em] uppercase transition-colors cursor-pointer"
        >
          <RefreshCw className="size-3.5" aria-hidden="true" />
          <span>{flipped ? 'Lihat Depan' : 'Balik Kartu'}</span>
        </button>
      </div>

      {/* Perspective 3D Card Stage */}
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTilt}
        data-cursor="active"
        style={{ perspective: 1200 }}
        className="relative min-h-[360px] sm:min-h-[430px] rounded-2xl border border-[#453227] bg-[#211814] flex flex-col items-center justify-center p-6 sm:p-10 select-none touch-none overflow-hidden"
      >
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(ellipse 56% 52% at 50% 50%, rgba(176,137,96,0.16) 0%, transparent 72%)',
          }}
          className="pointer-events-none absolute inset-0"
        />

        <motion.div
          style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
          onClick={() => setFlipped((prev) => !prev)}
          role="button"
          tabIndex={0}
          aria-label="Kartu identitas 3D Aflan — klik untuk membalik"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setFlipped((prev) => !prev);
            }
          }}
          className="relative w-full max-w-[440px] aspect-[1.58/1] cursor-pointer will-change-transform"
        >
          <motion.div
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ type: 'spring', stiffness: 180, damping: 22 }}
            style={{ transformStyle: 'preserve-3d' }}
            className="relative w-full h-full"
          >
            {/* FRONT FACE */}
            <div
              style={{ backfaceVisibility: 'hidden' }}
              className={`absolute inset-0 rounded-2xl border ${mat.surfaceClass} ${mat.borderClass} p-5 sm:p-7 flex flex-col justify-between shadow-[0_30px_70px_rgba(8,5,3,0.58)] overflow-hidden`}
            >
              <motion.div
                aria-hidden="true"
                style={{ background: specularBeam, opacity: beamOpacity }}
                className="pointer-events-none absolute inset-0 z-10"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2.5 rounded-xl border border-current opacity-15"
              />

              <div className="relative z-20 flex items-center justify-between gap-3">
                <span className={`font-mono text-[10px] tracking-[0.24em] uppercase ${mat.inkMuted}`}>
                  AMDZ · ATELIER PASS
                </span>
                <MonogramMark size={28} className={mat.inkPrimary} />
              </div>

              <div className="relative z-20 space-y-1.5">
                <p className={`font-serif text-2xl sm:text-[1.75rem] leading-tight font-medium ${mat.inkPrimary}`}>
                  Aflan Mu&apos;afa Dzulfiqar
                </p>
                <p className={`font-mono text-[10px] tracking-[0.18em] uppercase ${mat.inkMuted}`}>
                  WEB DEVELOPER &amp; SOFTWARE QA
                </p>
              </div>

              <div className={`relative z-20 pt-3 border-t border-current/15 flex items-center justify-between gap-2 font-mono text-[9.5px] tracking-[0.2em] uppercase tabular-nums ${mat.inkMuted}`}>
                <span>PURWOKERTO · TI24A</span>
                <span>EDITION 2026</span>
              </div>
            </div>

            {/* BACK FACE */}
            <div
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
              className={`absolute inset-0 rounded-2xl border ${mat.surfaceClass} ${mat.borderClass} p-5 sm:p-7 flex flex-col justify-between shadow-[0_30px_70px_rgba(8,5,3,0.58)] overflow-hidden`}
            >
              <motion.div
                aria-hidden="true"
                style={{ background: specularBeam, opacity: beamOpacity }}
                className="pointer-events-none absolute inset-0 z-10"
              />
              <div className="relative z-20 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className={`font-mono text-[9.5px] tracking-[0.22em] uppercase ${mat.inkMuted}`}>
                    CORE VERIFIED STACK
                  </p>
                  <p className={`font-sans text-xs sm:text-sm font-medium leading-relaxed ${mat.inkPrimary}`}>
                    React · TypeScript · Tailwind · Laravel · Flutter · Firebase · QA Audit
                  </p>
                </div>

                {/* Geometric QR-Style Emblem */}
                <svg
                  viewBox="0 0 44 44"
                  className={`size-11 shrink-0 ${mat.inkPrimary} opacity-80`}
                  aria-hidden="true"
                >
                  <rect x="2" y="2" width="14" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
                  <rect x="6" y="6" width="6" height="6" fill="currentColor" />
                  <rect x="28" y="2" width="14" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
                  <rect x="32" y="6" width="6" height="6" fill="currentColor" />
                  <rect x="2" y="28" width="14" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
                  <rect x="6" y="32" width="6" height="6" fill="currentColor" />
                  <rect x="22" y="22" width="6" height="6" fill="currentColor" />
                  <rect x="32" y="26" width="8" height="4" fill="currentColor" />
                  <rect x="24" y="34" width="16" height="4" fill="currentColor" />
                </svg>
              </div>

              <div className="relative z-20 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-full bg-[#211814]/85 text-[#DFC8A6] border border-[#DFC8A6]/35 hover:bg-[#DFC8A6] hover:text-[#211814] font-mono text-[9.5px] tracking-[0.14em] uppercase transition-colors cursor-pointer"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="size-3" aria-hidden="true" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="size-3" aria-hidden="true" />
                      <span>Salin Email</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openCvModal();
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-full bg-[#211814]/85 text-[#F6F1E9] border border-[#DFC8A6]/35 hover:bg-[#DFC8A6] hover:text-[#211814] font-mono text-[9.5px] tracking-[0.14em] uppercase transition-colors cursor-pointer"
                >
                  <FileText className="size-3" aria-hidden="true" />
                  <span>Lihat CV</span>
                </button>
                <a
                  href={contactData.linkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 min-h-[34px] px-3 py-1 rounded-full bg-[#211814]/85 text-[#F6F1E9] border border-[#DFC8A6]/35 hover:bg-[#DFC8A6] hover:text-[#211814] font-mono text-[9.5px] tracking-[0.14em] uppercase transition-colors"
                >
                  <span>LinkedIn</span>
                  <ExternalLink className="size-2.5" aria-hidden="true" />
                </a>
              </div>

              <div className={`relative z-20 pt-2 border-t border-current/15 flex items-center justify-between font-mono text-[9.5px] tracking-[0.18em] uppercase ${mat.inkMuted}`}>
                <span>aflandossier.vercel.app</span>
                <span>AMDZ</span>
              </div>
            </div>
          </motion.div>
        </motion.div>

        <p className="relative z-10 mt-6 font-mono text-[10px] tracking-[0.2em] uppercase text-[#C2AA91]/75 text-center">
          Miringkan dengan kursor / sentuhan · Klik kartu untuk membalik
        </p>
      </div>
    </div>
  );
};
