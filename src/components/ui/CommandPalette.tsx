import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  CornerDownLeft,
  ExternalLink,
  Search,
  X,
} from 'lucide-react';
import { navigationRoutes, personalData } from '@/data/personal';
import { projectsData } from '@/data/projects';
import { contactData } from '@/data/contact';
import { useToast } from '@/hooks/useToast';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { copyTextSafely } from '@/utils/clipboard';
import { EASE_LUXURY, SPRING_SILK } from '@/utils/motion';
import { prefetchRoute } from '@/utils/routePrefetch';

type CommandGroup = 'NAVIGATION' | 'SELECTED WORKS' | 'QUICK ACTIONS';

interface CommandItem {
  id: string;
  group: CommandGroup;
  index?: string;
  title: string;
  subtitle: string;
  badge?: string;
  keywords: string;
  prefetchPath?: string;
  external?: boolean;
  isCurrent?: boolean;
  onSelect: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenCv?: () => void;
  onOpenCertificate?: () => void;
  onOpenPublication?: () => void;
  disabled?: boolean;
}

const GROUP_ORDER: readonly CommandGroup[] = [
  'NAVIGATION',
  'SELECTED WORKS',
  'QUICK ACTIONS',
];

const ROUTE_ENGLISH_ALIASES: Record<string, string> = {
  '/': 'home beranda utama',
  '/about': 'about profil biodata',
  '/journey': 'journey experience linimasa riwayat',
  '/skills': 'skills keahlian stack',
  '/projects': 'projects karya arsip',
  '/lab': 'lab creative-lab workbench motion eksperimen qa webp wcag clamp fluid typography',
  '/games': 'games arcade catur chess chronos drift velvet rally lumina prism optik tempo pulse refleks ai online 1v1',
  '/achievements': 'honors achievements sertifikasi ccna jpmba',
  '/contact': 'contact hubungi email whatsapp',
};

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onOpenChange,
  onOpenCv,
  onOpenCertificate,
  onOpenPublication,
  disabled = false,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const { pauseScroll, resumeScroll, scrollTo } = useSmoothScroll();
  const prefersReducedMotion = useReducedMotion();

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const skipRestoreFocusRef = useRef(false);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const closePalette = useCallback(
    (skipRestoreFocus = false) => {
      skipRestoreFocusRef.current = skipRestoreFocus;
      setQuery('');
      setActiveIndex(0);
      onOpenChange(false);
    },
    [onOpenChange],
  );

  const openPalette = useCallback(() => {
    skipRestoreFocusRef.current = false;
    setQuery('');
    setActiveIndex(0);
    onOpenChange(true);
  }, [onOpenChange]);

  const copyToClipboard = useCallback(
    async (value: string, toastTitle: string, fallbackHref?: string) => {
      const copiedOk = await copyTextSafely(value);
      if (copiedOk) {
        showToast(toastTitle, value);
      } else if (fallbackHref) {
        window.location.href = fallbackHref;
      } else {
        showToast('Salin Manual', value);
      }
    },
    [showToast],
  );

  const allItems = useMemo<CommandItem[]>(() => {
    const pageItems: CommandItem[] = navigationRoutes.map((route) => {
      const isCurrent =
        location.pathname === route.path ||
        (route.path === '/projects' && location.pathname.startsWith('/projects/'));
      const extraKeywords = ROUTE_ENGLISH_ALIASES[route.path] ?? '';

      return {
        id: `page-${route.path}`,
        group: 'NAVIGATION',
        index: route.index,
        title: route.label,
        subtitle: route.subtitle,
        badge: isCurrent ? 'CURRENT' : undefined,
        keywords: `${route.shortLabel} ${route.path} ${extraKeywords}`,
        prefetchPath: route.path,
        isCurrent,
        onSelect: () => {
          closePalette(true);
          navigate(route.path);
        },
      };
    });

    const projectItems: CommandItem[] = projectsData.map((project) => ({
      id: `project-${project.slug}`,
      group: 'SELECTED WORKS',
      index: project.index,
      title: project.title,
      subtitle: project.platform,
      badge: project.category,
      keywords: `${project.slug} ${project.platform} ${project.category} ${project.verificationState} ${project.stack.join(' ')}`,
      prefetchPath: `/projects/${project.slug}`,
      isCurrent: location.pathname === `/projects/${project.slug}`,
      onSelect: () => {
        closePalette(true);
        navigate(`/projects/${project.slug}`);
      },
    }));

    const activeShareUrl =
      typeof window !== 'undefined' && window.location.href
        ? window.location.href
        : `${personalData.siteUrl}${location.pathname}`;

    const quickActionItems: CommandItem[] = [
      {
        id: 'action-open-cv-modal',
        group: 'QUICK ACTIONS',
        title: 'Lihat & Unduh CV / Resume (PDF)',
        subtitle: 'Curriculum Vitae Lengkap · CV-Aflan-Muafa-Dzulfiqar.pdf',
        badge: 'CV · PDF',
        keywords:
          'cv resume curriculum vitae pdf unduh download profil pengalaman pendidikan biodata',
        onSelect: () => {
          closePalette(true);
          if (onOpenCv) {
            onOpenCv();
          } else {
            navigate('/about');
          }
        },
      },
      {
        id: 'action-open-ccna-pdf',
        group: 'QUICK ACTIONS',
        title: 'Lihat Sertifikat CCNA Cisco (PDF)',
        subtitle: 'Cisco Networking Academy · cisco-ccna-aflan.pdf',
        badge: 'PDF',
        keywords:
          'ccna cisco sertifikat certificate pdf jaringan networking academy honors preview',
        onSelect: () => {
          closePalette(true);
          if (onOpenCertificate) {
            onOpenCertificate();
          } else {
            navigate('/achievements');
          }
        },
      },
      {
        id: 'action-open-jpmba-pdf',
        group: 'QUICK ACTIONS',
        title: 'Buka Jurnal JPMBA (PDF)',
        subtitle:
          'Pelatihan Dasar Pemrograman Python · Vol. 3 No. 11 (2026)',
        badge: 'PDF',
        keywords:
          'jpmba jurnal publikasi ilmiah python smp muhammadiyah purwokerto garuda amikom artikel pdf',
        onSelect: () => {
          closePalette(true);
          if (onOpenPublication) {
            onOpenPublication();
          } else {
            navigate('/achievements');
          }
        },
      },
      {
        id: 'action-open-qa-lab',
        group: 'QUICK ACTIONS',
        title: 'Buka QA X-Ray Loupe (Studio Lab)',
        subtitle: 'Uji bug vs perbaikan layout di 3 ukuran layar',
        badge: 'LAB',
        keywords: 'qa x-ray loupe lab inspector layout bug audit',
        prefetchPath: '/lab',
        onSelect: () => {
          closePalette(true);
          navigate('/lab?tool=qa-inspector');
        },
      },
      {
        id: 'action-open-webp-lab',
        group: 'QUICK ACTIONS',
        title: 'Kompresor Gambar Nyata (Studio Lab)',
        subtitle: 'Optimasi WebP, JPEG, PNG & resize lokal di browser',
        badge: 'LAB',
        keywords: 'kompresor webp jpeg png resize gambar foto canvas compress lab',
        prefetchPath: '/lab',
        onSelect: () => {
          closePalette(true);
          navigate('/lab?tool=media-compare');
        },
      },
      {
        id: 'action-open-fluid-lab',
        group: 'QUICK ACTIONS',
        title: 'Kalkulator Fluid Clamp (Studio Lab)',
        subtitle: 'Hitung skala CSS clamp() & kelas Tailwind dengan simulator layar',
        badge: 'LAB',
        keywords: 'fluid clamp tipografi font skala css tailwind responsive lab',
        prefetchPath: '/lab',
        onSelect: () => {
          closePalette(true);
          navigate('/lab?tool=fluid-type');
        },
      },
      {
        id: 'action-open-chess',
        group: 'QUICK ACTIONS',
        title: 'Main Atelier Chess (Catur)',
        subtitle: 'Lawan AI, duel lokal 2P, atau online 1v1',
        badge: 'GAME',
        keywords: 'main catur chess game arcade ai online 1v1',
        prefetchPath: '/games',
        onSelect: () => {
          closePalette(true);
          navigate('/games?game=chess');
        },
      },
      {
        id: 'action-copy-email',
        group: 'QUICK ACTIONS',
        title: 'Salin Email Resmi',
        subtitle: contactData.email,
        badge: 'SALIN',
        keywords: `email mail kontak hubungi salin copy ${contactData.email}`,
        onSelect: () => {
          closePalette(false);
          void copyToClipboard(
            contactData.email,
            'Email Tersalin',
            `mailto:${contactData.email}`,
          );
        },
      },
      {
        id: 'action-copy-url',
        group: 'QUICK ACTIONS',
        title: 'Salin Tautan Halaman Ini',
        subtitle: activeShareUrl,
        badge: 'SALIN',
        keywords: `url link share bagikan salin tautan dossier copy domain ${personalData.siteDomain}`,
        onSelect: () => {
          closePalette(false);
          void copyToClipboard(activeShareUrl, 'Tautan Halaman Tersalin');
        },
      },
      {
        id: 'action-back-to-top',
        group: 'QUICK ACTIONS',
        title: 'Kembali ke Atas Halaman',
        subtitle: 'Gulir halus ke puncak halaman aktif',
        badge: 'ATAS',
        keywords: 'top scroll kembali atas puncak gulir',
        onSelect: () => {
          closePalette(false);
          scrollTo(0, {
            duration: 0.85,
            immediate: Boolean(prefersReducedMotion),
          });
        },
      },
      {
        id: 'action-open-linkedin',
        group: 'QUICK ACTIONS',
        title: 'Buka Profil LinkedIn',
        subtitle: contactData.linkedinLabel,
        badge: 'BUKA',
        keywords: 'linkedin profil profesional koneksi karir network aflan',
        external: true,
        onSelect: () => {
          closePalette(false);
          window.open(contactData.linkedinHref, '_blank', 'noopener,noreferrer');
        },
      },
      {
        id: 'action-open-github',
        group: 'QUICK ACTIONS',
        title: `Buka GitHub · ${contactData.githubHandle}`,
        subtitle: contactData.githubHref,
        badge: 'BUKA',
        keywords: `github kode repositori source code ${contactData.githubHandle}`,
        external: true,
        onSelect: () => {
          closePalette(false);
          window.open(contactData.githubHref, '_blank', 'noopener,noreferrer');
        },
      },
    ];

    return [...pageItems, ...projectItems, ...quickActionItems];
  }, [
    closePalette,
    copyToClipboard,
    location.pathname,
    navigate,
    onOpenCertificate,
    onOpenCv,
    onOpenPublication,
    prefersReducedMotion,
    scrollTo,
  ]);

  const filteredItems = useMemo(() => {
    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return allItems;

    return allItems.filter((item) => {
      const haystack =
        `${item.title} ${item.subtitle} ${item.badge ?? ''} ${item.group} ${item.keywords}`.toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    });
  }, [allItems, query]);

  const safeActiveIndex =
    filteredItems.length > 0 ? Math.min(activeIndex, filteredItems.length - 1) : 0;
  const activeItem = filteredItems[safeActiveIndex] ?? null;

  const groupedSections = useMemo(() => {
    let runningIndex = 0;
    return GROUP_ORDER.map((group) => {
      const entries = filteredItems
        .filter((item) => item.group === group)
        .map((item) => {
          const flatIndex = runningIndex;
          runningIndex += 1;
          return { item, flatIndex };
        });
      return { group, entries };
    }).filter((section) => section.entries.length > 0);
  }, [filteredItems]);

  // Global Ctrl+K / Cmd+K shortcut + keyboard navigation when palette is open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (disabled) return;

      const isCommandK =
        (e.metaKey || e.ctrlKey) &&
        !e.altKey &&
        !e.shiftKey &&
        e.key.toLowerCase() === 'k';

      if (isCommandK) {
        e.preventDefault();
        if (open) {
          closePalette(false);
        } else {
          openPalette();
        }
        return;
      }

      if (!open) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        closePalette(false);
        return;
      }

      if (filteredItems.length === 0) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % filteredItems.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex(
          (prev) => (prev - 1 + filteredItems.length) % filteredItems.length,
        );
      } else if (e.key === 'Enter' && !e.isComposing) {
        const selected = filteredItems[safeActiveIndex];
        if (selected) {
          e.preventDefault();
          selected.onSelect();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    closePalette,
    disabled,
    filteredItems,
    open,
    openPalette,
    safeActiveIndex,
  ]);

  // Prefetch route chunk for keyboard-highlighted CommandPalette entry
  useEffect(() => {
    if (!open) return;
    const path = filteredItems[safeActiveIndex]?.prefetchPath;
    if (path) {
      prefetchRoute(path);
    }
  }, [filteredItems, open, safeActiveIndex]);

  // Atomic scroll lock, input focus management, and browser popstate close
  useEffect(() => {
    if (!open) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    pauseScroll();

    const rafId = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    const handlePopState = () => {
      closePalette(true);
    };
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('popstate', handlePopState);
      resumeScroll();
      if (
        !skipRestoreFocusRef.current &&
        previousFocusRef.current &&
        previousFocusRef.current.isConnected
      ) {
        previousFocusRef.current.focus();
      }
    };
  }, [closePalette, open, pauseScroll, resumeScroll]);

  // Keep active keyboard-selected item scrolled into view
  useEffect(() => {
    if (!open || filteredItems.length === 0) return;
    const activeItem = filteredItems[safeActiveIndex];
    if (!activeItem) return;
    itemRefs.current[activeItem.id]?.scrollIntoView({ block: 'nearest' });
  }, [filteredItems, open, safeActiveIndex]);

  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="aflan-command-palette-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.12 : 0.24, ease: EASE_LUXURY }}
          onClick={() => closePalette(false)}
          className="fixed inset-0 z-[85] flex items-start justify-center pt-[9vh] sm:pt-[13vh] px-3 sm:px-6 pb-6 bg-[#1B1310]/[0.78]"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Indeks Cepat dan Pencarian Editorial AFLAN"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -12, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -8, scale: 0.985 }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0.12 }
                : { type: 'spring', stiffness: 380, damping: 32, mass: 0.65 }
            }
            onClick={(e) => e.stopPropagation()}
            data-cursor-tone="dark"
            className="glass-atelier-sheet w-full max-w-3xl rounded-2xl text-ivory overflow-hidden flex flex-col max-h-[82dvh]"
          >
            {/* Search Input Header */}
            <div className="glass-inner-rim border-x-0 border-t-0 flex items-center gap-3 px-4 sm:px-5 py-3.5 border-b border-champagne/18 focus-within:border-champagne/40 transition-colors shrink-0">
              <Search
                className="relative z-10 size-4 shrink-0 text-champagne/75"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-expanded={true}
                aria-controls="aflan-command-listbox"
                aria-activedescendant={
                  filteredItems[safeActiveIndex]?.id
                    ? `cmd-opt-${filteredItems[safeActiveIndex].id}`
                    : undefined
                }
                aria-label="Cari halaman, proyek, atau aksi cepat"
                placeholder="Cari halaman, proyek, atau aksi cepat..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                className="relative z-10 flex-1 min-w-0 bg-transparent text-ivory placeholder:text-taupe/70 font-sans text-base sm:text-sm outline-none focus:outline-none focus-visible:outline-none"
              />
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setActiveIndex(0);
                    inputRef.current?.focus();
                  }}
                  aria-label="Hapus kata kunci pencarian"
                  className="relative z-10 shrink-0 px-2 py-1 rounded-md text-[10px] font-mono uppercase tracking-[0.15em] text-taupe hover:text-champagne transition-colors cursor-pointer"
                >
                  Hapus
                </button>
              )}
              <button
                type="button"
                onClick={() => closePalette(false)}
                aria-label="Tutup indeks cepat"
                className="relative z-10 shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-champagne/20 bg-espresso/60 text-champagne/80 hover:text-ivory hover:border-champagne/45 font-mono text-[10px] tracking-[0.15em] uppercase transition-colors cursor-pointer"
              >
                <span className="hidden sm:inline">ESC</span>
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* 2-Column Split Inspector (Desktop md+: 60/40 List + Live Preview Plate; Mobile: Single List) */}
            <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
              {/* Left Column: Searchable Results Listbox */}
              <div
                id="aflan-command-listbox"
                role="listbox"
                aria-label="Hasil indeks cepat"
                data-lenis-prevent
                className="md:col-span-7 overflow-y-auto overscroll-contain py-2 md:border-r md:border-champagne/14"
              >
                {groupedSections.length > 0 ? (
                  groupedSections.map((section) => (
                    <div key={section.group} className="pb-1">
                      <p className="px-4 sm:px-5 pt-2.5 pb-1.5 text-[10px] font-mono uppercase tracking-[0.16em] text-champagne/80">
                        {section.group}
                      </p>
                      <div className="space-y-0.5">
                        {section.entries.map(({ item, flatIndex }) => {
                          const isSelected = flatIndex === safeActiveIndex;
                          return (
                            <button
                              key={item.id}
                              id={`cmd-opt-${item.id}`}
                              ref={(el) => {
                                itemRefs.current[item.id] = el;
                              }}
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              onMouseEnter={() => {
                                setActiveIndex(flatIndex);
                                if (item.prefetchPath) prefetchRoute(item.prefetchPath);
                              }}
                              onFocus={() => {
                                setActiveIndex(flatIndex);
                                if (item.prefetchPath) prefetchRoute(item.prefetchPath);
                              }}
                              onClick={() => item.onSelect()}
                              className={`relative isolate w-full text-left px-4 sm:px-5 py-2.5 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                                isSelected ? 'text-ivory' : 'text-ivory/80 hover:text-ivory'
                              }`}
                            >
                              {isSelected && (
                                <motion.span
                                  layoutId="cmd-active-row"
                                  aria-hidden="true"
                                  transition={
                                    prefersReducedMotion ? { duration: 0 } : SPRING_SILK
                                  }
                                  className="pointer-events-none absolute inset-0 z-0 bg-[#2A1E18] border-l-2 border-champagne"
                                />
                              )}
                              <div className="relative z-10 flex items-baseline gap-3 min-w-0 flex-1">
                                {item.index && (
                                  <span
                                    className={`shrink-0 font-mono text-[10px] tracking-[0.18em] uppercase tabular-nums ${
                                      isSelected ? 'text-champagne' : 'text-taupe'
                                    }`}
                                  >
                                    {item.index}
                                  </span>
                                )}
                                <div className="min-w-0 flex-1">
                                  <span
                                    className={`block font-serif text-lg font-light leading-snug truncate ${
                                      isSelected ? 'text-ivory' : 'text-ivory/90'
                                    }`}
                                  >
                                    {item.title}
                                  </span>
                                  <span className="block font-sans text-xs text-taupe truncate mt-0.5">
                                    {item.subtitle}
                                  </span>
                                </div>
                              </div>

                              <div className="relative z-10 flex items-center gap-2 shrink-0">
                                {item.badge && (
                                  <span
                                    className={`hidden sm:inline-block px-2 py-0.5 rounded-full border text-[9.5px] font-mono uppercase tracking-[0.14em] ${
                                      item.isCurrent
                                        ? 'border-champagne/60 bg-champagne/15 text-champagne'
                                        : 'border-champagne/20 text-taupe'
                                    }`}
                                  >
                                    {item.badge}
                                  </span>
                                )}
                                {item.external ? (
                                  <ExternalLink
                                    className={`size-3.5 ${
                                      isSelected ? 'text-champagne' : 'text-taupe/70'
                                    }`}
                                    aria-hidden="true"
                                  />
                                ) : isSelected ? (
                                  <CornerDownLeft
                                    className="size-3.5 text-champagne"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <ArrowUpRight
                                    className="size-3.5 text-taupe/60"
                                    aria-hidden="true"
                                  />
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="px-5 py-10 text-center space-y-3">
                    <p className="font-serif text-xl font-light text-ivory/90">
                      Tidak ada hasil untuk &ldquo;{query.trim()}&rdquo;
                    </p>
                    <p className="font-sans text-xs text-taupe">
                      Coba ketik Home, Projects, Kompresor Media, SOMASII, ASIS Builder, Lab, atau Email.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        setActiveIndex(0);
                        inputRef.current?.focus();
                      }}
                      className="inline-flex items-center min-h-[44px] sm:min-h-0 px-4 py-2 rounded-full border border-champagne/30 text-[10px] font-mono uppercase tracking-[0.15em] text-champagne hover:bg-champagne hover:text-obsidian transition-colors cursor-pointer"
                    >
                      Atur Ulang Pencarian
                    </button>
                  </div>
                )}
              </div>

              {/* Right Column (Desktop md+): Recessed Live Preview Plate */}
              <aside
                aria-label="Pratinjau item terpilih"
                className="hidden md:flex md:col-span-5 flex-col justify-between p-4 bg-[#18100C]/65"
              >
                {activeItem ? (
                  <div className="surface-inset-well rounded-xl p-4 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E5D0AE]/14 font-mono text-[9.5px] tracking-[0.18em] uppercase">
                        <span className="text-[#E5D0AE] truncate">{activeItem.group}</span>
                        {activeItem.index && (
                          <span className="text-[#C4AB90] tabular-nums shrink-0">
                            {activeItem.index}
                          </span>
                        )}
                      </div>

                      <div className="space-y-2">
                        {activeItem.badge && (
                          <span className="inline-block px-2.5 py-0.5 rounded-full border border-[#E5D0AE]/32 bg-[#241914] font-mono text-[9px] tracking-[0.15em] uppercase text-[#E5D0AE]">
                            {activeItem.badge}
                          </span>
                        )}
                        <h3 className="font-serif text-2xl font-light leading-snug text-[#FAF6F0]">
                          {activeItem.title}
                        </h3>
                        <p className="font-sans text-xs text-[#EFE6D8]/78 leading-relaxed">
                          {activeItem.subtitle}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-[#E5D0AE]/12 space-y-1.5 font-mono text-[9.5px] tracking-[0.14em] uppercase">
                        <span className="block text-[#C4AB90]/75">
                          {activeItem.external
                            ? 'TAUTAN EKSTERNAL'
                            : activeItem.prefetchPath
                              ? 'RUTE PORTOFOLIO'
                              : 'AKSI CEPAT'}
                        </span>
                        <span className="block text-[#E5D0AE]/90 truncate">
                          {activeItem.prefetchPath ?? (activeItem.external ? 'Tab Baru' : 'Eksekusi Langsung')}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => activeItem.onSelect()}
                      className="btn-atelier-primary w-full inline-flex items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-[#E5D0AE] text-[#241914] font-mono text-[10px] tracking-[0.16em] uppercase font-medium hover:bg-[#FAF6F0] transition-colors cursor-pointer"
                    >
                      <span>{activeItem.external ? 'Buka Tautan' : 'Buka Sekarang'}</span>
                      <CornerDownLeft className="size-3.5 shrink-0" aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <div className="surface-inset-well rounded-xl p-5 flex-1 flex flex-col items-center justify-center text-center gap-2">
                    <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#E5D0AE]/75">
                      PRATINJAU KOSONG
                    </span>
                    <p className="font-sans text-xs text-[#C4AB90]/80">
                      Ketik kata kunci lain untuk melihat detail halaman atau aksi cepat.
                    </p>
                  </div>
                )}

                <div className="pt-3 flex items-center justify-between gap-2 font-mono text-[9px] tracking-[0.16em] uppercase text-[#C4AB90]/80">
                  <span className="inline-flex items-center gap-1.5">
                    <kbd className="px-1.5 py-0.5 rounded border border-[#E5D0AE]/22 bg-[#241914] text-[#E5D0AE]">↑↓</kbd>
                    <span>Pilih</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <kbd className="px-1.5 py-0.5 rounded border border-[#E5D0AE]/22 bg-[#241914] text-[#E5D0AE]">↵</kbd>
                    <span>Buka</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <kbd className="px-1.5 py-0.5 rounded border border-[#E5D0AE]/22 bg-[#241914] text-[#E5D0AE]">Esc</kbd>
                    <span>Tutup</span>
                  </span>
                </div>
              </aside>
            </div>

            {/* Footer Keybind Legend */}
            <div className="border-t border-champagne/15 px-4 sm:px-5 py-2.5 bg-obsidian/50 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.15em] text-taupe shrink-0">
              <span>↑↓ Navigasi · ↵ Pilih · Esc Tutup</span>
              <span className="text-champagne/80 tabular-nums">
                {filteredItems.length} ITEM · ⌘K
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};
