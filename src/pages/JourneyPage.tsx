import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
} from 'framer-motion';
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  Compass,
  FileText,
  Images,
  ListChecks,
  MapPin,
  Maximize2,
  Target,
  Users,
  X,
} from 'lucide-react';
import {
  journeyMilestones,
  kaderisasiDossier,
  type JourneyMilestone,
  type KaderisasiProker,
  type ProkerPhoto,
} from '@/data/journey';
import { achievementsData, type AchievementEntry } from '@/data/achievements';
import { CertificatePreviewModal } from '@/components/achievements/CertificatePreviewModal';
import { NextChapterStrip } from '@/components/layout/NextChapterStrip';
import { CalmBackdrop } from '@/components/motion/CalmBackdrop';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { RollingNumber } from '@/components/motion/RollingNumber';
import { ScrollScrubStage } from '@/components/motion/ScrollScrubStage';
import { SectionSeam } from '@/components/motion/SectionSeam';
import { TextReveal } from '@/components/motion/TextReveal';
import { SatuRuangStudioModule } from '@/components/projects/SatuRuangStudioModule';
import { SmoothImage } from '@/components/ui/SmoothImage';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { EASE_LUXURY } from '@/utils/motion';

type JourneyFilterTab = 'semua' | 'industri' | 'studio' | 'organisasi' | 'akademik';

const JOURNEY_BUBBLE_TABS: ReadonlyArray<{ id: JourneyFilterTab; label: string }> = [
  { id: 'semua', label: 'Semua' },
  { id: 'industri', label: 'Industri' },
  { id: 'studio', label: 'Studio' },
  { id: 'organisasi', label: 'Organisasi' },
  { id: 'akademik', label: 'Akademik' },
] as const;

const PHASE_OVERVIEW_PILLS: ReadonlyArray<{
  tab: JourneyFilterTab;
  eyebrow: string;
  title: string;
  meta: string;
}> = [
  {
    tab: 'industri',
    eyebrow: 'INDUSTRI',
    title: 'PT Puskomedia & GT Computer',
    meta: 'Magang Builder & PKL SMK',
  },
  {
    tab: 'organisasi',
    eyebrow: 'ORGANISASI',
    title: 'HMPSTI & TECH4FEST 2026',
    meta: '3 Proker Kaderisasi · 8 Anggota',
  },
  {
    tab: 'studio',
    eyebrow: 'STUDIO & PROYEK',
    title: 'Satu Ruang & SOMASII',
    meta: 'Tim 5 Peran · Flutter Firebase',
  },
  {
    tab: 'akademik',
    eyebrow: 'AKADEMIK',
    title: 'Amikom TI24A · Sem 5',
    meta: 'CCNA Cisco · Jurnal JPMBA',
  },
];

const JOURNEY_BUBBLE_SPRING = {
  type: 'spring' as const,
  stiffness: 340,
  damping: 34,
  mass: 0.8,
};

function matchesJourneyTab(item: JourneyMilestone, tab: JourneyFilterTab): boolean {
  if (tab === 'semua') return true;
  if (tab === 'industri') return item.category === 'Pengalaman Profesional';
  if (tab === 'studio') return item.category === 'Proyek & Studio';
  if (tab === 'organisasi') return item.category === 'Organisasi';
  return item.category === 'Pendidikan';
}

type CardTone = 'walnut' | 'ivory' | 'almond';

function getMilestoneTone(item: JourneyMilestone): {
  surface: CardTone;
  barClass: string;
  trackLabel: string;
} {
  if (item.id === 'intern-puskomedia') {
    return {
      surface: 'walnut',
      barClass: 'bg-[#E5D0AE]',
      trackLabel: 'Magang Industri',
    };
  }
  if (item.category === 'Proyek & Studio') {
    return {
      surface: 'ivory',
      barClass: 'bg-[#C29868]',
      trackLabel: 'Studio & Proyek',
    };
  }
  if (item.category === 'Organisasi') {
    return {
      surface: 'ivory',
      barClass: 'bg-[#654B39]',
      trackLabel: 'Organisasi',
    };
  }
  return {
    surface: 'almond',
    barClass: 'bg-[#654B39]',
    trackLabel: item.category === 'Pendidikan' ? 'Akademik' : 'PKL & Fondasi',
  };
}

interface LightboxPhotoState {
  photos: ReadonlyArray<ProkerPhoto>;
  activeIndex: number;
  prokerTitle: string;
  dateLocation: string;
}

const JourneyPhotoLightbox: React.FC<{
  state: LightboxPhotoState | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}> = ({ state, onClose, onChangeIndex }) => {
  const prefersReducedMotion = useReducedMotion();
  const { pauseScroll, resumeScroll } = useSmoothScroll();
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const isOpen = Boolean(state);
  const totalPhotos = state?.photos.length ?? 0;
  const activeIdx = state ? Math.min(state.activeIndex, Math.max(0, totalPhotos - 1)) : 0;
  const activePhoto = state?.photos[activeIdx] ?? null;

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    pauseScroll();

    const rafId = window.requestAnimationFrame(() => {
      closeRef.current?.focus();
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      resumeScroll();
      if (previousFocusRef.current && previousFocusRef.current.isConnected) {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen, pauseScroll, resumeScroll]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (totalPhotos > 1 && e.key === 'ArrowLeft') {
        e.preventDefault();
        onChangeIndex((activeIdx - 1 + totalPhotos) % totalPhotos);
      } else if (totalPhotos > 1 && e.key === 'ArrowRight') {
        e.preventDefault();
        onChangeIndex((activeIdx + 1) % totalPhotos);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIdx, isOpen, onChangeIndex, onClose, totalPhotos]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {state && activePhoto && (
        <motion.div
          key="journey-photo-lightbox-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.12 : 0.2, ease: EASE_LUXURY }}
          onClick={onClose}
          className="fixed inset-0 z-[98] flex items-center justify-center p-3 sm:p-6 md:p-10 bg-[#1B1310]/[0.92] overflow-hidden overscroll-none"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Dokumentasi ${state.prokerTitle}`}
            style={{ transformOrigin: 'center center' }}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 10, scale: 0.95 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    y: 6,
                    scale: 0.95,
                    transition: { duration: 0.16, ease: EASE_LUXURY },
                  }
            }
            transition={{ duration: prefersReducedMotion ? 0.12 : 0.2, ease: EASE_LUXURY }}
            data-cursor-tone="dark"
            onClick={(e) => e.stopPropagation()}
            className="glass-atelier-sheet w-full max-w-4xl max-h-[88dvh] rounded-2xl text-[#FAF6F0] overflow-hidden flex flex-col will-change-[transform,opacity]"
          >
            {/* Arden-Style Corner Metadata Top Bar */}
            <div className="bg-[#1B120E] shrink-0 flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-[#E5D0AE]/18">
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#E5D0AE] truncate tabular-nums">
                  {String(activeIdx + 1).padStart(2, '0')} / {String(totalPhotos).padStart(2, '0')} · DOKUMENTASI HMPSTI
                </p>
                <h3 className="font-serif text-base sm:text-xl font-light text-[#FAF6F0] truncate">
                  {state.prokerTitle}
                </h3>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {totalPhotos > 1 && (
                  <div className="inline-flex items-center gap-1 mr-1">
                    <button
                      type="button"
                      onClick={() =>
                        onChangeIndex((activeIdx - 1 + totalPhotos) % totalPhotos)
                      }
                      aria-label="Foto sebelumnya"
                      className="min-h-[36px] px-2.5 sm:px-3 rounded-full border border-[#E5D0AE]/28 bg-[#241914] text-[#E5D0AE] hover:bg-[#E5D0AE] hover:text-[#241914] font-mono text-[9.5px] tracking-[0.12em] uppercase transition-colors cursor-pointer"
                    >
                      ← <span className="hidden sm:inline">Sebelumnya</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeIndex((activeIdx + 1) % totalPhotos)}
                      aria-label="Foto berikutnya"
                      className="min-h-[36px] px-2.5 sm:px-3 rounded-full border border-[#E5D0AE]/28 bg-[#241914] text-[#E5D0AE] hover:bg-[#E5D0AE] hover:text-[#241914] font-mono text-[9.5px] tracking-[0.12em] uppercase transition-colors cursor-pointer"
                    >
                      <span className="hidden sm:inline">Berikutnya</span> →
                    </button>
                  </div>
                )}

                <button
                  ref={closeRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup pratinjau dokumentasi"
                  className="hit-expand-44 shrink-0 min-h-[36px] px-3 rounded-full border border-[#E5D0AE]/30 bg-[#302119]/80 inline-flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#E5D0AE] hover:bg-[#E5D0AE] hover:text-[#241914] transition-colors cursor-pointer"
                >
                  <span className="hidden sm:inline">Tutup</span>
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div
              data-lenis-prevent
              className="flex-1 min-h-0 overflow-auto p-4 sm:p-6 flex items-center justify-center bg-[#1B120E]"
            >
              <SmoothImage
                key={activePhoto.src}
                src={activePhoto.src}
                alt={activePhoto.alt}
                decoding="async"
                className="max-w-full max-h-[62dvh] w-auto h-auto object-contain rounded-lg"
              />
            </div>

            {/* Arden-Style Technical Corner Metadata Bottom Bar */}
            <div className="shrink-0 px-4 sm:px-6 py-3 border-t border-[#E5D0AE]/16 bg-[#1B120E] flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0 space-y-0.5">
                <p className="font-sans text-xs sm:text-sm text-[#FAF6F0]/90">
                  {activePhoto.caption}
                </p>
                <p className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#C4AB90] truncate">
                  {state.dateLocation}
                </p>
              </div>
              <span className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#E5D0AE]/80 shrink-0">
                {totalPhotos > 1 ? '← / → · ESC TUTUP' : 'ESC TUTUP'}
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};

interface KaderisasiDossierCardProps {
  prefersReducedMotion: boolean;
  onOpenPhoto: (payload: LightboxPhotoState) => void;
}

/**
 * Interactive 3-Proker Editorial Dossier for Bidang Kaderisasi HMPSTI (Periode 2026/2027).
 * Purpose-first 2-column Tujuan/Rangkaian + Peran di Balik Layar callouts (zero budget figures),
 * balanced 16:10 photo gallery strip with lightbox, and collapsible 8-member roster.
 */
const KaderisasiDossierCard: React.FC<KaderisasiDossierCardProps> = ({
  prefersReducedMotion,
  onOpenPhoto,
}) => {
  const [activeProkerId, setActiveProkerId] = useState<KaderisasiProker['id']>(
    kaderisasiDossier.prokers[0].id,
  );
  const [focusedPhotoIdx, setFocusedPhotoIdx] = useState<number>(0);
  const [teamOpen, setTeamOpen] = useState(false);

  const activeProker =
    kaderisasiDossier.prokers.find((p) => p.id === activeProkerId) ??
    kaderisasiDossier.prokers[0];
  const safePhotoIdx = Math.min(focusedPhotoIdx, Math.max(0, activeProker.photos.length - 1));
  const focusedPhoto = activeProker.photos[safePhotoIdx] ?? activeProker.photos[0];

  const handleSelectProker = (id: KaderisasiProker['id']) => {
    setActiveProkerId(id);
    setFocusedPhotoIdx(0);
  };

  return (
    <div className="border-t border-[#8A6D4B]/22 pt-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#654B39] font-medium">
          3 PROGRAM KERJA RESMI · {kaderisasiDossier.period}
        </p>
        <span className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#8A6D4B]">
          TUJUAN, RANGKAIAN &amp; ARSIP FOTO
        </span>
      </div>

      {/* Zero-Crop 3-Tab Proker Switcher */}
      <div
        role="tablist"
        aria-label="Pilih program kerja Bidang Kaderisasi HMPSTI"
        className="grid grid-cols-1 sm:flex sm:flex-wrap items-stretch gap-2"
      >
        {kaderisasiDossier.prokers.map((proker) => {
          const isSelected = proker.id === activeProker.id;
          return (
            <button
              key={proker.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleSelectProker(proker.id)}
              className={`min-h-[42px] px-3.5 py-2 rounded-full font-mono text-[10px] sm:text-[10.5px] tracking-[0.12em] uppercase transition-colors cursor-pointer border text-left sm:text-center ${
                isSelected
                  ? 'bg-[#241914] text-[#E5D0AE] border-[#241914] font-medium'
                  : 'bg-[#FAF6F0] text-[#654B39] border-[#8A6D4B]/26 hover:text-[#241914] hover:border-[#241914]/45'
              }`}
            >
              {proker.tabLabel}
            </button>
          );
        })}
      </div>

      {/* Active Proker Editorial Panel (Trimmed Card-in-Card: 1px Hairline Structure) */}
      <div className="relative overflow-hidden border-t border-[#8A6D4B]/20 pt-5">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={activeProker.id}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{
              duration: prefersReducedMotion ? 0.1 : 0.18,
              ease: EASE_LUXURY,
            }}
            className="space-y-5"
          >
            <div className="space-y-1.5 pb-4 border-b border-[#8A6D4B]/16">
              <span className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#8A6D4B]">
                PROKER {activeProker.code} · {activeProker.eventType}
              </span>
              <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#241914] leading-snug">
                {activeProker.title}
              </h3>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 font-sans text-xs text-[#654B39]">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="size-3.5 text-[#8A6D4B] shrink-0" aria-hidden="true" />
                  <span>{activeProker.dateLocation}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="size-3.5 text-[#8A6D4B] shrink-0" aria-hidden="true" />
                  <span>{activeProker.participants}</span>
                </span>
              </div>
            </div>

            {/* Clean 2-Column Editorial Split: Tujuan & Rangkaian + Peran di Balik Layar */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6 items-start">
              <div className="space-y-2.5">
                <p className="inline-flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#654B39] font-medium">
                  <Target className="size-3.5 text-[#8A6D4B]" aria-hidden="true" />
                  <span>TUJUAN &amp; RANGKAIAN UTAMA</span>
                </p>
                <p className="font-sans text-xs sm:text-[13.5px] leading-[1.7] text-[#241914]">
                  {activeProker.purpose}
                </p>
                <ul className="pt-2 border-t border-[#8A6D4B]/16 space-y-1.5">
                  {activeProker.activities.map((act) => (
                    <li
                      key={act}
                      className="flex items-start gap-2 font-sans text-xs text-[#302119]"
                    >
                      <ListChecks
                        className="size-3.5 text-[#8A6D4B] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl bg-[#241914] text-[#FAF6F0] border border-[#C29868]/30 p-4 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <p className="inline-flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#E5D0AE]">
                    <Compass className="size-3.5 text-[#C29868]" aria-hidden="true" />
                    <span>{activeProker.aflanRoleTitle}</span>
                  </p>
                  <p className="font-sans text-xs sm:text-[13.5px] leading-[1.7] text-[#EFE6D8]/88">
                    {activeProker.aflanRoleNote}
                  </p>
                </div>
                <div className="pt-2.5 border-t border-[#E5D0AE]/14 space-y-1">
                  <p className="font-mono text-[9px] tracking-[0.15em] uppercase text-[#E5D0AE]">
                    {activeProker.extraLabel}
                  </p>
                  <p className="font-sans text-xs text-[#EFE6D8]/78 leading-relaxed">
                    {activeProker.extraNote}
                  </p>
                </div>
              </div>
            </div>

            {/* Rollwake-Inspired Archival Pocket Photo Sleeve (Stationary Hitbox, Inner Lift, Contextual Caption) */}
            <div
              data-cursor-tone="dark"
              className="rounded-2xl bg-[#241914] border border-[#C29868]/30 overflow-hidden"
            >
              <div className="px-4 sm:px-5 pt-3.5 pb-1 flex flex-wrap items-center justify-between gap-2 font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#C4AB90]">
                <span className="inline-flex items-center gap-1.5 text-[#E5D0AE]">
                  <Images className="size-3.5" aria-hidden="true" />
                  <span>ARSIP DOKUMENTASI ({activeProker.photos.length} FOTO)</span>
                </span>
                <span>ARAHKAN ATAU KLIK UNTUK PERBESAR</span>
              </div>

              {/* Pocket Cavity Where Tilted Photo Sheets Peek Out */}
              <div className="relative px-4 sm:px-6 pt-5 overflow-hidden">
                <div
                  className={`grid gap-4 items-end ${
                    activeProker.photos.length > 1
                      ? 'grid-cols-1 sm:grid-cols-2'
                      : 'grid-cols-1 sm:max-w-[66%] sm:mx-auto'
                  }`}
                >
                  {activeProker.photos.map((photo, pIdx) => {
                    const isFocused = pIdx === safePhotoIdx;
                    const restTiltClass =
                      pIdx % 2 === 0 ? '-rotate-[1.5deg]' : 'rotate-[1.5deg]';
                    return (
                      /* Stationary Outer Hitbox Wrapper -> Inner Photo Sheet Rises Out of Pocket (Zero Hover Jitter) */
                      <button
                        key={photo.src}
                        type="button"
                        data-cursor="ZOOM"
                        onMouseEnter={() => setFocusedPhotoIdx(pIdx)}
                        onFocus={() => setFocusedPhotoIdx(pIdx)}
                        onClick={() =>
                          onOpenPhoto({
                            photos: activeProker.photos,
                            activeIndex: pIdx,
                            prokerTitle: activeProker.title,
                            dateLocation: activeProker.dateLocation,
                          })
                        }
                        className="group/pocket relative block w-full text-left pb-3 cursor-zoom-in focus-visible:outline-2 focus-visible:outline-[#E5D0AE]"
                      >
                        <div
                          className={`relative aspect-[16/10] w-full rounded-t-xl overflow-hidden border bg-[#1B120E] shadow-[0_-6px_22px_rgba(10,6,4,0.45)] transition-[transform,border-color] duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform motion-reduce:transform-none ${
                            isFocused
                              ? 'translate-y-1 rotate-0 border-[#E5D0AE]/65'
                              : `translate-y-4 ${restTiltClass} border-[#E5D0AE]/26`
                          } md:group-hover/pocket:-translate-y-2 md:group-hover/pocket:rotate-0 md:group-hover/pocket:border-[#E5D0AE]`}
                        >
                          <SmoothImage
                            src={photo.src}
                            alt={photo.alt}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover"
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#241914]/86 border border-[#E5D0AE]/32 font-mono text-[9px] tracking-[0.14em] uppercase text-[#E5D0AE]"
                          >
                            <Maximize2 className="size-2.5" />
                            <span>{String(pIdx + 1).padStart(2, '0')}</span>
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Recessed Archival Pocket Lip with Live Cross-Fading Contextual Caption */}
              <div className="relative z-10 -mt-5 bg-[#1B120E] border-t border-[#E5D0AE]/32 px-4 sm:px-5 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1 overflow-hidden">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.p
                      key={focusedPhoto?.src ?? 'caption'}
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                      transition={{ duration: 0.16, ease: EASE_LUXURY }}
                      className="font-sans text-xs sm:text-[13px] text-[#FAF6F0]/90 truncate"
                    >
                      {focusedPhoto?.caption}
                    </motion.p>
                  </AnimatePresence>
                </div>
                <span className="shrink-0 font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#E5D0AE] tabular-nums">
                  {String(safePhotoIdx + 1).padStart(2, '0')} / {String(activeProker.photos.length).padStart(2, '0')}
                </span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Collapsible 8-Member Active Team Roster (Clean 1px Hairline Border) */}
      <div className="border-t border-[#8A6D4B]/20 pt-2">
        <button
          type="button"
          onClick={() => setTeamOpen((prev) => !prev)}
          aria-expanded={teamOpen}
          className="w-full min-h-[44px] py-2 flex items-center justify-between gap-3 text-left cursor-pointer group"
        >
          <span className="inline-flex items-center gap-2 font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#241914] font-medium group-hover:text-[#654B39] transition-colors">
            <Users className="size-3.5 text-[#8A6D4B] shrink-0" aria-hidden="true" />
            <span>Tim Aktif Kaderisasi ({kaderisasiDossier.totalActiveMembers} Orang)</span>
          </span>
          <span className="inline-flex items-center gap-2 font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#654B39] shrink-0">
            <span className="hidden sm:inline">1 Kepala · 3 Staff · 4 Anggota</span>
            <ChevronDown
              className={`size-4 text-[#8A6D4B] transition-transform duration-200 ${
                teamOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </span>
        </button>

        <AnimatePresence initial={false}>
          {teamOpen && (
            <motion.div
              key="kaderisasi-team-roster"
              initial={prefersReducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: EASE_LUXURY }}
              className="overflow-hidden border-t border-[#8A6D4B]/16"
            >
              <div className="pt-3.5 pb-1 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:divide-x sm:divide-[#8A6D4B]/18">
                {kaderisasiDossier.teamGroups.map((group, gIdx) => (
                  <div
                    key={group.roleLabel}
                    className={`${gIdx > 0 ? 'sm:pl-4' : ''} space-y-2`}
                  >
                    <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#8A6D4B]/14 font-mono text-[9.5px] tracking-[0.14em] uppercase">
                      <span className="text-[#654B39] font-medium">{group.roleLabel}</span>
                      <span className="text-[#8A6D4B] tabular-nums">{group.countLabel}</span>
                    </div>
                    <ul className="space-y-1.5">
                      {group.members.map((member) => (
                        <li
                          key={member.name}
                          className={`font-sans text-xs leading-snug ${
                            member.isAflan
                              ? 'font-semibold text-[#241914]'
                              : 'text-[#302119]/90'
                          }`}
                        >
                          {member.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

interface JourneyMilestoneCardProps {
  item: JourneyMilestone;
  index: number;
  total: number;
  isNodeActive: boolean;
  prefersReducedMotion: boolean;
  registerRef: (el: HTMLElement | null) => void;
  onOpenPhoto: (payload: LightboxPhotoState) => void;
  onOpenPuskomediaCert: () => void;
}

/**
 * Distinct, varied editorial cards across Industri, Organisasi, Studio, and Akademik tracks.
 */
const JourneyMilestoneCard: React.FC<JourneyMilestoneCardProps> = ({
  item,
  index,
  total,
  isNodeActive,
  prefersReducedMotion,
  registerRef,
  onOpenPhoto,
  onOpenPuskomediaCert,
}) => {
  const tone = getMilestoneTone(item);
  const isDark = tone.surface === 'walnut';
  const hasRichModule =
    item.id === 'hmpsti-kaderisasi' || item.id === 'satu-ruang-creative';
  const [expanded, setExpanded] = useState<boolean>(
    item.id === 'intern-puskomedia',
  );

  const surfaceClass = isDark
    ? isNodeActive
      ? 'bg-[#241914] text-[#FAF6F0] border-[#C29868]/55 shadow-[0_18px_40px_rgba(33,24,20,0.24)]'
      : 'bg-[#241914] text-[#FAF6F0] border-[#4B3529] shadow-[0_12px_28px_rgba(33,24,20,0.18)]'
    : tone.surface === 'ivory'
      ? isNodeActive
        ? 'bg-[#FAF6F0] text-[#241914] border-[#8A6D4B]/55 shadow-[0_14px_32px_rgba(33,24,20,0.08)]'
        : 'bg-[#FAF6F0] text-[#241914] border-[#453227]/14 shadow-[0_6px_18px_rgba(33,24,20,0.04)]'
      : isNodeActive
        ? 'bg-[#F4EDE2] text-[#241914] border-[#8A6D4B]/60 shadow-[0_14px_30px_rgba(33,24,20,0.08)]'
        : 'bg-[#F4EDE2] text-[#241914] border-[#654B39]/18 shadow-[0_5px_16px_rgba(33,24,20,0.04)]';

  return (
    <motion.article
      id={`journey-card-${item.id}`}
      ref={registerRef}
      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 10 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.38,
        delay: prefersReducedMotion ? 0 : Math.min(index * 0.035, 0.12),
        ease: EASE_LUXURY,
      }}
      className={`relative rounded-2xl border p-5 sm:p-7 md:p-8 transition-[border-color,box-shadow] duration-300 will-change-[transform,opacity] ${surfaceClass}`}
    >
      {/* Left Track Tonal Bar */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 top-5 bottom-5 w-[3px] rounded-full transition-opacity duration-300 ${tone.barClass} ${
          isNodeActive ? 'opacity-100' : 'opacity-70'
        }`}
      />

      {/* Crisp Hairline Horizontal Tick Connector into Vertical Timeline Spine */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -left-[16px] sm:-left-[20px] md:-left-[22px] top-[34px] md:top-[40px] w-[16px] sm:w-[20px] md:w-[22px] h-px transition-colors duration-300 ${
          isNodeActive
            ? 'bg-linear-to-r from-[#C29868] to-[#8A6D4B]'
            : 'bg-[#8A6D4B]/32'
        }`}
      />

      {/* Milestone Phase Dot on Vertical Rail (Active on Mobile, Tablet & Desktop) */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -left-[22px] sm:-left-[26px] md:-left-[29px] top-[30px] md:top-9 size-[9px] rounded-full border transition-all duration-300 ${
          isNodeActive
            ? 'scale-125 border-[#8A6D4B] bg-[#E5D0AE] shadow-[0_0_10px_rgba(176,137,96,0.55)]'
            : 'border-[#8A6D4B]/55 bg-[#FAF6F0]'
        }`}
      />

      {/* Header Metadata */}
      <div
        className={`flex flex-wrap items-start justify-between gap-3 pb-4 border-b ${
          isDark ? 'border-[#E5D0AE]/16' : 'border-[#241914]/10'
        }`}
      >
        <div className="flex items-baseline gap-3.5 min-w-0">
          <span
            className={`font-serif italic text-2xl sm:text-3xl leading-none tabular-nums shrink-0 transition-colors duration-300 ${
              isDark
                ? 'text-[#E5D0AE]'
                : isNodeActive
                  ? 'text-[#8A6D4B]'
                  : 'text-[#8A6D4B]/65'
            }`}
          >
            {item.chapter}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[10px] tracking-[0.16em] uppercase">
              <span className={isDark ? 'text-[#E5D0AE] font-medium' : 'text-[#654B39] font-medium'}>
                {tone.trackLabel}
              </span>
              <span aria-hidden="true" className={isDark ? 'text-[#E5D0AE]/30' : 'text-[#241914]/25'}>
                ·
              </span>
              <span className={isDark ? 'text-[#EFE6D8]/80' : 'text-[#654B39]/85'}>
                {item.periodLabel}
              </span>
              {item.isActive && (
                <>
                  <span aria-hidden="true" className={isDark ? 'text-[#E5D0AE]/30' : 'text-[#241914]/25'}>
                    ·
                  </span>
                  <span className={isDark ? 'text-[#C29868] font-medium' : 'text-[#8A6D4B] font-medium'}>
                    Aktif
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.13em] uppercase ${
            isDark ? 'text-[#EFE6D8]/75' : 'text-[#654B39]/85'
          }`}
        >
          <MapPin
            className={`size-3 shrink-0 ${isDark ? 'text-[#E5D0AE]' : 'text-[#8A6D4B]'}`}
            aria-hidden="true"
          />
          <span>{item.location}</span>
        </span>
      </div>

      {/* Main Content */}
      <ScrollScrubStage mode="tilt-flatten" className="pt-5">
        <div className="space-y-4">
          <h2
            className={`font-serif text-2xl sm:text-[1.75rem] leading-[1.16] font-normal text-balance ${
              isDark ? 'text-[#FAF6F0]' : 'text-[#241914]'
            }`}
          >
            {item.title}
          </h2>

          <p
            className={`font-sans text-sm sm:text-[15px] prose-editorial ${
              isDark ? 'text-[#EFE6D8]/86' : 'text-[#302119]/90'
            }`}
          >
            {item.summary}
          </p>
        </div>
      </ScrollScrubStage>

      <div className="pt-4 space-y-4">

        {/* Industri Anchor Card Extras: Builder Track Scope + Direct Internship Certificate PDF Button */}
        {item.id === 'intern-puskomedia' && (
          <div className="border-t border-[#E5D0AE]/16 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 font-mono text-[10.5px] tracking-[0.13em] uppercase text-[#EFE6D8]/82">
              <span className="text-[#E5D0AE]">Alur Templat &amp; Isi Otomatis</span>
              <span aria-hidden="true" className="text-[#C29868]/60">·</span>
              <span>Uji Responsif Lintas Layar</span>
            </div>

            <button
              type="button"
              onClick={onOpenPuskomediaCert}
              data-cursor-label="Buka PDF"
              className="btn-atelier-primary self-start sm:self-center shrink-0 inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-full bg-[#E5D0AE] text-[#241914] hover:bg-[#FAF6F0] font-mono text-[10px] tracking-[0.14em] uppercase font-medium transition-colors cursor-pointer"
            >
              <FileText className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Lihat Sertifikat Magang (PDF)</span>
            </button>
          </div>
        )}

        {/* Organisasi Rich Dossier */}
        {item.id === 'hmpsti-kaderisasi' && (
          <KaderisasiDossierCard
            prefersReducedMotion={prefersReducedMotion}
            onOpenPhoto={onOpenPhoto}
          />
        )}

        {/* Studio Rich Module */}
        {item.id === 'satu-ruang-creative' && <SatuRuangStudioModule compact />}

        {/* Structured 2-Column Takeaway & Skill Tags on Secondary Milestones (Breaks Visual Monotony) */}
        {!hasRichModule && item.id !== 'intern-puskomedia' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 pt-1">
            <div className="md:col-span-7 rounded-xl bg-[#FAF6F0]/85 border border-[#8A6D4B]/18 p-3.5 space-y-1">
              <p className="font-mono text-[9px] tracking-[0.16em] uppercase text-[#8A6D4B]">
                PELAJARAN &amp; FOKUS UTAMA
              </p>
              <p className="font-sans text-xs sm:text-[13px] leading-relaxed text-[#302119]">
                {item.takeaway}
              </p>
            </div>
            <div className="md:col-span-5 rounded-xl bg-[#EFE6D8]/70 border border-[#8A6D4B]/18 p-3.5 space-y-2">
              <p className="font-mono text-[9px] tracking-[0.16em] uppercase text-[#654B39]">
                RUANG LINGKUP &amp; ALAT
              </p>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-0.5 rounded-full bg-[#FAF6F0] border border-[#8A6D4B]/24 font-mono text-[9px] tracking-[0.1em] uppercase text-[#302119]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Accordion Trigger + Expandable Verified Notes */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className={`inline-flex items-center gap-2 min-h-[40px] font-mono text-[10.5px] tracking-[0.16em] uppercase transition-colors cursor-pointer ${
              isDark
                ? 'text-[#E5D0AE] hover:text-[#FAF6F0]'
                : 'text-[#8A6D4B] hover:text-[#241914]'
            }`}
          >
            <span>
              {expanded
                ? 'Sembunyikan catatan'
                : `Lihat catatan utama (${item.highlights.length} poin)`}
            </span>
            <ChevronDown
              className={`size-3.5 transition-transform duration-300 ${
                expanded ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                key="highlights"
                initial={prefersReducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                transition={{ duration: 0.26, ease: EASE_LUXURY }}
                className="overflow-hidden"
              >
                <ul className="pt-3 space-y-2.5">
                  {item.highlights.map((hl) => (
                    <li
                      key={hl}
                      className={`flex items-start gap-2.5 font-sans text-sm leading-[1.68] ${
                        isDark ? 'text-[#FAF6F0]/88' : 'text-[#2A1F1A]'
                      }`}
                    >
                      <CheckCircle2
                        className={`size-4 shrink-0 mt-0.5 ${
                          isDark ? 'text-[#E5D0AE]' : 'text-[#8A6D4B]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Subtle Footer Counter */}
      <div
        className={`mt-5 pt-3.5 border-t flex items-center justify-between gap-3 font-mono text-[10px] tracking-[0.16em] uppercase tabular-nums ${
          isDark
            ? 'border-[#E5D0AE]/14 text-[#EFE6D8]/60'
            : 'border-[#241914]/10 text-[#654B39]/75'
        }`}
      >
        <span>
          FASE {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
        <span className={isDark ? 'text-[#E5D0AE]' : 'text-[#8A6D4B]'}>
          {item.category}
        </span>
      </div>
    </motion.article>
  );
};

function resolveEraWatermark(item: JourneyMilestone | undefined): string {
  if (!item) return '2026';
  if (item.id === 'intern-puskomedia') return 'AKTIF';
  if (item.periodLabel.includes('2026')) return '2026';
  if (item.periodLabel.includes('2025')) return '2025';
  if (item.periodLabel.includes('2024')) return '2024';
  if (item.id === 'pkl-gt-computer') return 'PKL';
  return '2026';
}

const TimelineScrollFill: React.FC<{
  targetRef: React.RefObject<HTMLDivElement | null>;
  axis: 'x' | 'y';
}> = ({ targetRef, axis }) => {
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['start 65%', 'end 80%'],
  });

  if (axis === 'x') {
    return (
      <motion.div
        style={{ scaleX: scrollYProgress }}
        className="h-full w-full origin-left bg-linear-to-r from-[#8A6D4B] to-[#C29868] will-change-transform"
      />
    );
  }

  return (
    <motion.div
      style={{ scaleY: scrollYProgress }}
      className="w-full h-full origin-top bg-linear-to-b from-[#8A6D4B] via-[#C29868] to-[#E5D0AE] will-change-transform"
    />
  );
};

export const JourneyPage: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState<JourneyFilterTab>('semua');
  const [hoveredTab, setHoveredTab] = useState<JourneyFilterTab | null>(null);
  const [activeId, setActiveId] = useState<string>(journeyMilestones[0].id);
  const [lightboxPhoto, setLightboxPhoto] = useState<LightboxPhotoState | null>(null);
  const [previewCertEntry, setPreviewCertEntry] = useState<AchievementEntry | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});
  const isNavigatingRef = useRef<boolean>(false);
  const navTimeoutRef = useRef<number | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const { scrollTo } = useSmoothScroll();

  const puskomediaCertEntry = useMemo(
    () => achievementsData.find((a) => a.id === 'puskomedia-internship') ?? null,
    [],
  );

  const handleCloseLightbox = useCallback(() => {
    setLightboxPhoto(null);
  }, []);

  const filteredMilestones = useMemo(
    () => journeyMilestones.filter((m) => matchesJourneyTab(m, selectedTab)),
    [selectedTab],
  );

  const activeIndex = useMemo(() => {
    const idx = filteredMilestones.findIndex((m) => m.id === activeId);
    return idx >= 0 ? idx : 0;
  }, [filteredMilestones, activeId]);

  const activeMilestone = filteredMilestones[activeIndex] ?? filteredMilestones[0];

  const tabCounts = useMemo(
    () =>
      Object.fromEntries(
        JOURNEY_BUBBLE_TABS.map((t) => [
          t.id,
          journeyMilestones.filter((m) => matchesJourneyTab(m, t.id)).length,
        ]),
      ) as Record<JourneyFilterTab, number>,
    [],
  );

  const scrollToMilestone = (id: string) => {
    setActiveId(id);
    isNavigatingRef.current = true;
    if (navTimeoutRef.current !== null) {
      window.clearTimeout(navTimeoutRef.current);
    }

    const el = cardRefs.current[id] || document.getElementById(`journey-card-${id}`);
    if (el) {
      const topOffset = isDesktop ? 116 : 96;
      const targetTop = Math.max(0, el.getBoundingClientRect().top + window.scrollY - topOffset);
      scrollTo(targetTop, {
        duration: 0.72,
        immediate: Boolean(prefersReducedMotion),
      });
    }

    const unlock = () => {
      isNavigatingRef.current = false;
      if (navTimeoutRef.current !== null) {
        window.clearTimeout(navTimeoutRef.current);
        navTimeoutRef.current = null;
      }
    };
    navTimeoutRef.current = window.setTimeout(unlock, 760);
  };

  useEffect(() => {
    if (filteredMilestones.length === 0) return;

    let rafId: number | null = null;
    let cachedOffsets: Array<{ id: string; top: number }> = [];

    const measureOffsets = () => {
      const scrollY = window.scrollY;
      cachedOffsets = filteredMilestones
        .map((item) => {
          const el =
            cardRefs.current[item.id] ||
            document.getElementById(`journey-card-${item.id}`);
          return el ? { id: item.id, top: el.getBoundingClientRect().top + scrollY } : null;
        })
        .filter((entry): entry is { id: string; top: number } => entry !== null);
    };

    const evaluate = () => {
      rafId = null;
      if (isNavigatingRef.current || cachedOffsets.length === 0) return;

      const probeY = window.scrollY + (isDesktop ? 190 : 140);
      let nextActive = cachedOffsets[0].id;

      for (let i = 0; i < cachedOffsets.length; i += 1) {
        if (cachedOffsets[i].top <= probeY) {
          nextActive = cachedOffsets[i].id;
        } else {
          break;
        }
      }

      setActiveId((prev) => (prev === nextActive ? prev : nextActive));
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(evaluate);
    };

    const onRelayout = () => {
      measureOffsets();
      onScroll();
    };

    measureOffsets();
    evaluate();

    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onRelayout) : null;
    ro?.observe(document.body);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onRelayout, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onRelayout);
      if (navTimeoutRef.current !== null) {
        window.clearTimeout(navTimeoutRef.current);
      }
    };
  }, [filteredMilestones, isDesktop]);

  const handleSelectTab = (tab: JourneyFilterTab) => {
    setSelectedTab(tab);
    const nextList = journeyMilestones.filter((m) => matchesJourneyTab(m, tab));
    if (nextList.length > 0) {
      setActiveId(nextList[0].id);
    }
  };

  return (
    <div className="w-full overflow-x-clip">
      {/* Semi-Dark Roasted Chocolate Header with Editorial Overview Strip */}
      <section
        data-cursor-tone="dark"
        className="relative bg-[#241914] text-ivory pt-24 sm:pt-28 lg:pt-32 pb-10 sm:pb-14 px-5 sm:px-8 lg:px-10 2xl:px-12 overflow-hidden"
      >
        <CalmBackdrop variant="topo-horizon" tone="dark" />
        <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto">
          <Reveal variant="up" immediate>
            <span className="text-[10px] md:text-xs font-mono uppercase tracking-[0.18em] whitespace-nowrap font-medium text-[#E5D0AE]">
              JOURNEY
            </span>
          </Reveal>
          <HairlineRule tone="champagne" immediate className="mt-5" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 pt-8 lg:pt-10 items-end">
            <div className="lg:col-span-7">
              <TextReveal
                as="h1"
                immediate
                className="font-serif text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-light tracking-tight text-[#FAF6F0]"
                lines={[
                  <>Rekam Jejak Belajar,</>,
                  <>
                    <span className="italic text-[#E5D0AE]">Magang &amp; Karya</span>
                  </>,
                ]}
              />
            </div>
            <Reveal variant="up" immediate delay={0.08} className="lg:col-span-5">
              <p className="font-sans text-sm md:text-base text-[#EFE6D8]/82 prose-editorial">
                Urutan kuliah, magang PT Puskomedia, studio Satu Ruang Creative, 3 program kerja Kaderisasi HMPSTI, dan PKL SMK.
              </p>
            </Reveal>
          </div>

          {/* Editorial Overview Strip — Interactive Phase Summary Pills */}
          <div className="mt-7 grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {PHASE_OVERVIEW_PILLS.map((pill) => {
              const active = selectedTab === pill.tab;
              return (
                <button
                  key={pill.tab}
                  type="button"
                  onClick={() => handleSelectTab(active ? 'semua' : pill.tab)}
                  aria-pressed={active}
                  className={`text-left rounded-xl px-3.5 py-3 border transition-colors cursor-pointer min-w-0 ${
                    active
                      ? 'bg-[#3A281F] border-[#E5D0AE]/65 text-[#FAF6F0]'
                      : 'bg-[#302119]/75 border-[#E5D0AE]/14 text-[#EFE6D8] hover:border-[#E5D0AE]/40'
                  }`}
                >
                  <span className="block font-mono text-[9px] tracking-[0.18em] uppercase text-[#E5D0AE]">
                    {pill.eyebrow}
                  </span>
                  <span className="block font-serif text-sm sm:text-base font-medium text-[#FAF6F0] truncate mt-0.5">
                    {pill.title}
                  </span>
                  <span className="block font-sans text-[11px] text-[#C4AB90] truncate mt-0.5">
                    {pill.meta}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
            <nav
              aria-label="Filter linimasa berdasarkan kategori"
              onMouseLeave={() => setHoveredTab(null)}
              className="surface-inset-well flex flex-wrap items-center gap-1 rounded-2xl sm:rounded-full p-1.5"
            >
              {JOURNEY_BUBBLE_TABS.map((tab) => {
                const isActive = selectedTab === tab.id;
                const isGhost = !isActive && hoveredTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleSelectTab(tab.id)}
                    onMouseEnter={() => setHoveredTab(tab.id)}
                    onFocus={() => setHoveredTab(tab.id)}
                    aria-pressed={isActive}
                    className={`relative isolate inline-flex items-center gap-1.5 min-h-[40px] px-3.5 sm:px-4 py-1.5 rounded-xl sm:rounded-full font-mono text-[10px] sm:text-[11px] tracking-[0.13em] uppercase transition-colors cursor-pointer ${
                      isActive
                        ? 'text-[#241914] font-medium'
                        : 'text-[#EFE6D8]/82 hover:text-[#E5D0AE]'
                    }`}
                  >
                    {isGhost && (
                      <motion.span
                        layoutId="journey-bubble-hover"
                        aria-hidden="true"
                        transition={prefersReducedMotion ? { duration: 0 } : JOURNEY_BUBBLE_SPRING}
                        className="pointer-events-none absolute inset-0 z-0 rounded-xl sm:rounded-full bg-[#E5D0AE]/12 border border-[#E5D0AE]/20"
                      />
                    )}
                    {isActive && (
                      <motion.span
                        layoutId="journey-bubble-tab"
                        aria-hidden="true"
                        transition={prefersReducedMotion ? { duration: 0 } : JOURNEY_BUBBLE_SPRING}
                        className="pointer-events-none absolute inset-0 z-0 rounded-xl sm:rounded-full bg-[#E5D0AE]"
                      />
                    )}
                    <span className="relative z-10 whitespace-nowrap">{tab.label}</span>
                    <span
                      className={`relative z-10 font-mono text-[9.5px] tabular-nums ${
                        isActive ? 'text-[#241914]/75' : 'text-[#C4AB90]/80'
                      }`}
                    >
                      {tabCounts[tab.id]}
                    </span>
                  </button>
                );
              })}
            </nav>

            <div className="inline-flex items-center gap-2 font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#C4AB90] tabular-nums shrink-0">
              <span>MENAMPILKAN</span>
              <RollingNumber
                value={String(filteredMilestones.length).padStart(2, '0')}
                className="text-[#E5D0AE] font-medium"
              />
              <span>FASE</span>
            </div>
          </div>
        </div>
      </section>

      <SectionSeam
        variant="editorial-notch"
        fromColor="#241914"
        toColor="#EFE6D8"
        tone="light"
      />

      {/* Spotless Warm Almond Sand Timeline Body */}
      <section
        data-cursor-tone="light"
        className="relative bg-[#EFE6D8] text-[#241914] py-12 sm:py-16 lg:py-20 px-5 sm:px-8 lg:px-10 2xl:px-12"
      >
        <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)] 2xl:grid-cols-[320px_minmax(0,1fr)] gap-8 lg:gap-12 items-start">
          {/* LEFT PINNED CHAPTER COLUMN */}
          <aside className="hidden lg:block lg:sticky lg:top-28 self-start space-y-6">
            <div className="relative overflow-hidden rounded-2xl bg-[#EAE0D0]/65 border border-[#8A6D4B]/24 p-4 space-y-3">
              <div
                aria-hidden="true"
                className="pointer-events-none select-none absolute -right-2 -bottom-3 overflow-hidden"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={resolveEraWatermark(activeMilestone)}
                    initial={prefersReducedMotion ? false : { y: 18, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { y: -18, opacity: 0 }}
                    transition={{ duration: 0.28, ease: EASE_LUXURY }}
                    className="block font-serif italic font-light text-[4.5rem] leading-none tracking-tight text-[#33241C]/[0.09] tabular-nums"
                  >
                    {resolveEraWatermark(activeMilestone)}
                  </motion.span>
                </AnimatePresence>
              </div>

              <div className="relative z-10 flex items-center gap-3">
                <div className="size-12 rounded-full overflow-hidden border-2 border-[#8A6D4B]/45 bg-[#EAE0D0] shrink-0 shadow-[0_6px_14px_rgba(33,24,20,0.12)]">
                  <img
                    src="/images/aflan.jpeg"
                    alt="Aflan Mu'afa Dzulfiqar"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#8A6D4B]">
                    FASE AKTIF · ERA {resolveEraWatermark(activeMilestone)}
                  </p>
                  <p className="font-serif text-sm text-[#241914] truncate">
                    Aflan Mu&apos;afa Dzulfiqar
                  </p>
                </div>
              </div>

              <div className="relative z-10 flex items-end justify-between gap-2">
                <div className="h-14 overflow-hidden flex items-end">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={activeMilestone?.id ?? activeIndex}
                      initial={prefersReducedMotion ? false : { y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { y: -20, opacity: 0 }}
                      transition={{ duration: 0.24, ease: EASE_LUXURY }}
                      className="inline-block font-serif italic text-5xl xl:text-6xl leading-none text-[#8A6D4B] tabular-nums"
                    >
                      {activeMilestone?.chapter ?? String(activeIndex + 1).padStart(2, '0')}
                    </motion.span>
                  </AnimatePresence>
                </div>
                <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#654B39] tabular-nums pb-1 inline-flex items-baseline gap-1">
                  <RollingNumber value={String(activeIndex + 1).padStart(2, '0')} />
                  <span>/</span>
                  <RollingNumber value={String(filteredMilestones.length).padStart(2, '0')} />
                </span>
              </div>

              {activeMilestone && (
                <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#654B39] truncate">
                  {activeMilestone.periodLabel}
                </p>
              )}

              <div
                aria-hidden="true"
                className="h-[2px] w-full bg-[#654B39]/15 overflow-hidden rounded-full"
              >
                {!prefersReducedMotion ? (
                  <TimelineScrollFill targetRef={railRef} axis="x" />
                ) : (
                  <div className="h-full w-full bg-linear-to-r from-[#8A6D4B] to-[#C29868]" />
                )}
              </div>
            </div>

            <nav aria-label="Indeks fase perjalanan" className="space-y-1">
              {filteredMilestones.map((item) => {
                const isSelected = activeMilestone?.id === item.id;
                const [rolePart, orgPart] = item.title.split(' · ');
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToMilestone(item.id)}
                    aria-current={isSelected ? 'step' : undefined}
                    className={`surface-editorial-ledger-light w-full text-left pl-4 pr-3 py-2.5 cursor-pointer rounded-r-lg ${
                      isSelected
                        ? 'bg-[#FAF6F0] text-[#241914] shadow-xs'
                        : 'text-[#654B39] hover:text-[#241914]'
                    }`}
                  >
                    <span className="block font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#8A6D4B] tabular-nums">
                      {item.chapter} · {item.periodLabel}
                    </span>
                    <span className="block font-serif text-[15px] leading-snug font-medium mt-0.5">
                      {rolePart}
                    </span>
                    {orgPart && (
                      <span className="block font-sans text-[11px] text-[#654B39]/85 truncate mt-0.5">
                        {orgPart}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* RIGHT NON-OVERLAPPING TIMELINE CARDS WITH REAL SCROLL-LINKED CHAMPAGNE RAIL FILL (ALL DEVICES) */}
          <div ref={railRef} className="relative min-w-0 pl-6 sm:pl-7 md:pl-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[6px] sm:left-[6px] md:left-[7px] top-6 bottom-8 w-[2px] rounded-full bg-[#654B39]/18 overflow-hidden"
            >
              {!prefersReducedMotion ? (
                <TimelineScrollFill targetRef={railRef} axis="y" />
              ) : (
                <div className="w-full h-full bg-linear-to-b from-[#8A6D4B] via-[#C29868] to-[#E5D0AE]" />
              )}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={selectedTab}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: EASE_LUXURY }}
                className="space-y-6 md:space-y-7"
              >
                {filteredMilestones.map((item, idx) => (
                  <React.Fragment key={`${selectedTab}-${item.id}`}>
                    {idx > 0 && idx % 3 === 0 && (
                      <div aria-hidden="true" className="editorial-rule-ornament py-1">
                        <span className="editorial-rule-ornament-diamond" />
                      </div>
                    )}
                    <JourneyMilestoneCard
                      item={item}
                      index={idx}
                      total={filteredMilestones.length}
                      isNodeActive={activeMilestone?.id === item.id}
                      prefersReducedMotion={Boolean(prefersReducedMotion)}
                      registerRef={(el) => {
                        cardRefs.current[item.id] = el;
                      }}
                      onOpenPhoto={setLightboxPhoto}
                      onOpenPuskomediaCert={() => {
                        if (puskomediaCertEntry) setPreviewCertEntry(puskomediaCertEntry);
                      }}
                    />
                  </React.Fragment>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      <JourneyPhotoLightbox
        state={lightboxPhoto}
        onClose={handleCloseLightbox}
        onChangeIndex={(nextIdx) =>
          setLightboxPhoto((prev) => (prev ? { ...prev, activeIndex: nextIdx } : null))
        }
      />
      <CertificatePreviewModal
        entry={previewCertEntry}
        onClose={() => setPreviewCertEntry(null)}
      />

      <NextChapterStrip
        to="/skills"
        chapterCode="04 · SKILLS"
        label="Keahlian Teknis"
        subtitle="Stack web, mobile, QA, UI/UX, jaringan, dan alur AI."
        tone="light"
      />
    </div>
  );
};
