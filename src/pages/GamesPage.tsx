import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Flame, Gamepad2, Maximize2, Minimize2, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { NextChapterStrip } from '@/components/layout/NextChapterStrip';
import { CalmBackdrop } from '@/components/motion/CalmBackdrop';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { SectionSeam } from '@/components/motion/SectionSeam';
import { TextReveal } from '@/components/motion/TextReveal';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { useSpecularBorder } from '@/hooks/useSpecularBorder';
import { useArcadeScore } from '@/lib/games/arcadeScore';
import {
  parseArcadeUrlParams,
  type ArcadeGameId,
} from '@/lib/games/onlineRoom';

type LoungeGameId = ArcadeGameId | '2048' | 'circuit';

// All 5 games cleanly code-split via React.lazy()
const AtelierChessGame = lazy(() =>
  import('@/components/games/AtelierChessGame').then((m) => ({
    default: m.AtelierChessGame,
  })),
);
const AtelierQuadraGame = lazy(() =>
  import('@/components/games/AtelierQuadraGame').then((m) => ({
    default: m.AtelierQuadraGame,
  })),
);
const VelvetRallyGame = lazy(() =>
  import('@/components/games/VelvetRallyGame').then((m) => ({
    default: m.VelvetRallyGame,
  })),
);
const Atelier2048Game = lazy(() =>
  import('@/components/games/Atelier2048Game').then((m) => ({
    default: m.Atelier2048Game,
  })),
);
const AtelierCircuitGame = lazy(() =>
  import('@/components/games/AtelierCircuitGame').then((m) => ({
    default: m.AtelierCircuitGame,
  })),
);

interface GameCatalogItem {
  value: LoungeGameId;
  code: string;
  label: string;
  genre: string;
  hint: string;
}

const GAME_CATALOG: readonly GameCatalogItem[] = [
  {
    value: 'chess',
    code: '01',
    label: 'Atelier Chess',
    genre: 'Strategi',
    hint: 'Pilih bidak lalu klik petak tujuan — tersedia AI, Lokal 2P, dan Online 1v1.',
  },
  {
    value: 'quadra',
    code: '02',
    label: 'Atelier Quadra',
    genre: 'Blok',
    hint: 'Taruh 1 bidak lalu putar satu kuadran 90° untuk menyusun 5 sejajar.',
  },
  {
    value: 'rally',
    code: '03',
    label: 'Velvet Rally',
    genre: 'Arkade',
    hint: 'Geser pemukul dengan mouse atau sentuhan untuk cetak 7 gol lebih dulu.',
  },
  {
    value: '2048',
    code: '04',
    label: 'Atelier 2048',
    genre: 'Angka',
    hint: 'Geser atau tekan panah/WASD untuk menggabungkan ubin hingga mencapai 2048.',
  },
  {
    value: 'circuit',
    code: '05',
    label: 'Atelier Circuit',
    genre: 'Logika',
    hint: 'Ketuk ubin untuk menyalakan dirinya & 4 sisi sekitar hingga seluruh papan menyala.',
  },
] as const;

const GameMiniGlyph: React.FC<{ id: LoungeGameId }> = ({ id }) => {
  switch (id) {
    case 'chess':
      return (
        <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M8 19h8M9.5 16h5l-.8-5.5 2.3-2.5-2.2-2.2L12 7.2 10.2 5.8 8 8l2.3 2.5L9.5 16Z" strokeLinejoin="round" />
        </svg>
      );
    case 'quadra':
      return (
        <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <rect x="4" y="4" width="6.5" height="6.5" rx="1.2" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2" />
          <circle cx="16.75" cy="16.75" r="3" />
        </svg>
      );
    case 'rally':
      return (
        <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="3" />
          <line x1="12" y1="5" x2="12" y2="19" strokeDasharray="2 2" />
          <circle cx="8" cy="12" r="2" />
          <circle cx="16" cy="12" r="2" />
        </svg>
      );
    case '2048':
      return (
        <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="3" />
          <line x1="12" y1="4" x2="12" y2="20" />
          <line x1="4" y1="12" x2="20" y2="12" />
        </svg>
      );
    case 'circuit':
      return (
        <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <circle cx="12" cy="12" r="2.5" />
          <path d="M12 4v5.5M12 14.5V20M4 12h5.5M14.5 12H20" strokeLinecap="round" />
        </svg>
      );
  }
};

function parseLoungeGameParam(raw: string | null): LoungeGameId | null {
  if (raw === '2048' || raw === 'circuit') return raw;
  return null;
}

const GameStageFallback: React.FC = () => (
  <div className="min-h-[480px] flex flex-col items-center justify-center gap-3 text-taupe">
    <span className="block w-12 h-px bg-champagne/45 animate-pulse motion-reduce:animate-none" />
    <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-champagne/80">
      MEMUAT ARENA · AMDZ
    </span>
  </div>
);

export const GamesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const parsedInitial = parseArcadeUrlParams(searchParams.toString());
  const { pauseScroll, resumeScroll } = useSmoothScroll();
  const specularProps = useSpecularBorder();
  const arcadeScore = useArcadeScore();

  const [activeGame, setActiveGame] = useState<LoungeGameId>(
    () => parseLoungeGameParam(searchParams.get('game')) ?? parsedInitial.game ?? 'chess',
  );
  const [inviteRoomCode, setInviteRoomCode] = useState<string | null>(
    parsedInitial.room,
  );
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [isTheaterMode, setIsTheaterMode] = useState(false);
  const [soundMuted, setSoundMuted] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const isExpanded = isNativeFullscreen || isTheaterMode;
  const activeItem =
    GAME_CATALOG.find((g) => g.value === activeGame) ?? GAME_CATALOG[0];

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.body.dataset.gameFullscreen = isExpanded ? 'true' : 'false';
    return () => {
      document.body.dataset.gameFullscreen = 'false';
    };
  }, [isExpanded]);

  const exitExpandedMode = useCallback(() => {
    setIsTheaterMode(false);
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
    }
  }, []);

  const toggleExpandedMode = useCallback(() => {
    if (isExpanded) {
      exitExpandedMode();
      return;
    }
    const el = stageRef.current;
    if (el && typeof el.requestFullscreen === 'function') {
      void el.requestFullscreen().catch(() => {
        setIsTheaterMode(true);
      });
    } else {
      setIsTheaterMode(true);
    }
  }, [exitExpandedMode, isExpanded]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsNativeFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  useEffect(() => {
    if (!isTheaterMode) return;
    pauseScroll();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setIsTheaterMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      resumeScroll();
    };
  }, [isTheaterMode, pauseScroll, resumeScroll]);

  useEffect(() => {
    const extra = parseLoungeGameParam(searchParams.get('game'));
    const parsed = parseArcadeUrlParams(searchParams.toString());
    const nextGame = extra ?? parsed.game;
    if (nextGame && nextGame !== activeGame) {
      setActiveGame(nextGame);
    }
    if (parsed.room && parsed.room !== inviteRoomCode) {
      setInviteRoomCode(parsed.room);
    }
  }, [activeGame, inviteRoomCode, searchParams]);

  const handleSelectGame = (nextGame: LoungeGameId) => {
    setActiveGame(nextGame);
    setInviteRoomCode(null);
    if (searchParams.has('room') || searchParams.has('game')) {
      setSearchParams({ game: nextGame }, { replace: true });
    }
  };

  return (
    <div className="w-full overflow-x-clip">
      {/* Compact Modern Atelier Game Lounge Header */}
      <section className="relative bg-[#241914] text-[#FAF6F0] pt-24 pb-8 sm:pt-30 sm:pb-10 px-4 sm:px-6 lg:px-10 overflow-hidden">
        <CalmBackdrop variant="topo-horizon" tone="dark" opacity={0.42} maxFps={60} />
        <div className="relative z-10 max-w-[1280px] mx-auto space-y-4">
          <div className="flex items-center justify-between gap-4">
            <Reveal variant="up">
              <span className="inline-flex items-center gap-2 text-[10px] md:text-xs font-mono uppercase tracking-[0.18em] font-medium text-[#DFC8A6]">
                <Gamepad2 className="size-3.5" aria-hidden="true" />
                ATELIER LOUNGE · 5 GAME
              </span>
            </Reveal>

            <span
              aria-label={`Skor sesi arcade ${arcadeScore.points} poin`}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#B08960]/35 bg-[#33241C] font-mono text-[10px] tracking-[0.14em] uppercase text-[#DFC8A6] tabular-nums"
            >
              <Sparkles className="size-3" aria-hidden="true" />
              <span>POIN {arcadeScore.points}</span>
              {arcadeScore.streak >= 2 && (
                <span className="inline-flex items-center gap-0.5 pl-1.5 ml-0.5 border-l border-[#DFC8A6]/25 text-[#F6F1E9]">
                  <Flame className="size-3" aria-hidden="true" />
                  ×{arcadeScore.streak >= 3 ? '2' : '1.5'}
                </span>
              )}
            </span>
          </div>

          <HairlineRule tone="champagne" immediate />

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pt-0.5">
            <TextReveal
              as="h1"
              immediate
              className="font-serif text-2xl sm:text-3xl md:text-4xl leading-[1.08] font-light tracking-tight text-[#F6F1E9]"
              lines={[
                <>
                  Atelier <span className="italic text-[#DFC8A6]">Game Lounge</span>
                </>,
              ]}
            />
            <p className="hidden sm:block font-sans text-xs sm:text-sm text-[#EAE0D0]/78">
              Lima permainan ringan lintas genre langsung di browser.
            </p>
          </div>

          {/* Desktop 5-Column Visual Card Selector Strip */}
          <nav
            aria-label="Pilih game di Atelier Lounge"
            className="hidden lg:grid grid-cols-5 gap-2.5 pt-1"
          >
            {GAME_CATALOG.map((item) => {
              const isSelected = activeGame === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  {...specularProps}
                  onClick={() => handleSelectGame(item.value)}
                  aria-pressed={isSelected}
                  className={`relative isolate text-left rounded-xl px-3.5 py-3 cursor-pointer ${
                    isSelected
                      ? 'border border-[#E5D0AE] text-[#241914]'
                      : 'surface-dossier-folio specular-card text-[#EAE0D0]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="arcade-lounge-card"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="pointer-events-none absolute inset-0 z-0 rounded-xl bg-[#DFC8A6]"
                    />
                  )}
                  <div className="relative z-10 flex items-center justify-between gap-2 mb-1.5">
                    <GameMiniGlyph id={item.value} />
                    <span
                      className={`font-mono text-[9.5px] tracking-[0.14em] uppercase ${
                        isSelected ? 'text-[#211814]/80 font-medium' : 'text-[#DFC8A6]/75'
                      }`}
                    >
                      {item.genre}
                    </span>
                  </div>
                  <span className="relative z-10 block font-serif text-base leading-tight font-medium truncate">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Mobile & Tablet Clean Chip Scroller (Icon + Title Only) */}
          <nav
            aria-label="Pilih game"
            className="lg:hidden flex items-center gap-2 overflow-x-auto scrollbar-hide pb-0.5 pt-1"
          >
            {GAME_CATALOG.map((item) => {
              const isSelected = activeGame === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => handleSelectGame(item.value)}
                  aria-pressed={isSelected}
                  className={`shrink-0 inline-flex items-center gap-2 min-h-[40px] px-3.5 py-1.5 rounded-full border font-mono text-[10.5px] tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#DFC8A6] text-[#211814] border-[#DFC8A6] font-medium'
                      : 'bg-[#2A1F1A]/85 text-[#EAE0D0]/85 border-[#453227] hover:border-[#DFC8A6]/45'
                  }`}
                >
                  <GameMiniGlyph id={item.value} />
                  <span className="whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </section>

      {!isExpanded && (
        <SectionSeam
          variant="horizon-rule"
          fromColor="#241914"
          toColor="#302119"
          tone="dark"
        />
      )}

      {/* Clean Full-Stage Game Arena + Unified 44px Fullscreen Top Bar */}
      <section className="relative bg-[#302119] text-[#FAF6F0] pt-5 sm:pt-7 pb-24 xl:pb-12 px-4 sm:px-6 lg:px-10 min-h-[70vh] overflow-hidden">
        <div
          ref={stageRef}
          data-lenis-prevent={isExpanded ? true : undefined}
          className={
            isExpanded
              ? 'fixed inset-0 z-[90] h-[100dvh] w-screen bg-[#1A120E] overflow-hidden flex flex-col'
              : 'relative z-10 max-w-[1280px] mx-auto w-full flex flex-col gap-4'
          }
        >
          {isExpanded ? (
            /* Single Razor-Thin 44px Fullscreen Top Bar Across All 5 Games */
            <div className="h-11 shrink-0 px-4 flex items-center justify-between gap-3 border-b border-[#DFC8A6]/12 bg-[#211814]">
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-serif text-base sm:text-lg text-[#F6F1E9] truncate">
                  {activeItem.label}
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-[#B08960]/35 bg-[#33241C] font-mono text-[10px] tracking-[0.14em] uppercase text-[#DFC8A6] tabular-nums shrink-0">
                  <Sparkles className="size-3" aria-hidden="true" />
                  <span>POIN {arcadeScore.points}</span>
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setSoundMuted((prev) => !prev)}
                  aria-pressed={soundMuted}
                  aria-label={soundMuted ? 'Aktifkan suara arena' : 'Bisukan suara arena'}
                  className="inline-flex items-center justify-center size-8 rounded-full border border-[#453227] bg-[#1A120E] text-[#DFC8A6] hover:border-[#DFC8A6] transition-colors cursor-pointer"
                >
                  {soundMuted ? (
                    <VolumeX className="size-3.5" aria-hidden="true" />
                  ) : (
                    <Volume2 className="size-3.5" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={toggleExpandedMode}
                  aria-label="Keluar dari Mode Penuh"
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full border border-[#B08960]/50 bg-[#33241C] text-[#DFC8A6] hover:border-[#DFC8A6] hover:bg-[#DFC8A6] hover:text-[#211814] font-mono text-[10px] tracking-[0.14em] uppercase font-medium transition-colors cursor-pointer"
                >
                  <Minimize2 className="size-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Keluar Penuh (Esc)</span>
                  <span className="sm:hidden">Keluar</span>
                </button>
              </div>
            </div>
          ) : (
            /* Minimal Action Strip (Sound + Fullscreen Only — Zero Verbose Rules Wall) */
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#DFC8A6] tabular-nums">
                  {activeItem.code} · {activeItem.genre}
                </span>
                <span className="hidden sm:inline text-[#DFC8A6]/35">·</span>
                <span className="hidden sm:inline font-serif text-base text-[#F6F1E9] truncate">
                  {activeItem.label}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setSoundMuted((prev) => !prev)}
                  aria-pressed={soundMuted}
                  aria-label={soundMuted ? 'Aktifkan suara' : 'Bisukan suara'}
                  className="inline-flex items-center justify-center size-9 rounded-full border border-[#453227] bg-[#211814] text-[#DFC8A6] hover:border-[#DFC8A6] transition-colors cursor-pointer"
                >
                  {soundMuted ? (
                    <VolumeX className="size-3.5" aria-hidden="true" />
                  ) : (
                    <Volume2 className="size-3.5" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={toggleExpandedMode}
                  aria-pressed={isExpanded}
                  aria-label="Buka Mode Penuh"
                  className="btn-atelier-ghost inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full border border-[#B08960]/45 bg-[#211814] text-[#DFC8A6] hover:border-[#DFC8A6] hover:bg-[#DFC8A6] hover:text-[#211814] font-mono text-[10px] tracking-[0.14em] uppercase font-medium transition-colors cursor-pointer"
                >
                  <Maximize2 className="size-3.5" aria-hidden="true" />
                  <span>Mode Penuh</span>
                </button>
              </div>
            </div>
          )}

          <div
            className={
              isExpanded
                ? 'flex-1 min-h-0 w-full overflow-y-auto lg:overflow-hidden overscroll-contain p-3 sm:p-4 flex items-start lg:items-center justify-center'
                : 'w-full'
            }
          >
            <div className={isExpanded ? 'w-full max-w-[1280px] mx-auto lg:h-full flex flex-col justify-center' : 'w-full'}>
              <Suspense fallback={<GameStageFallback />}>
                {activeGame === 'chess' && (
                  <AtelierChessGame
                    key="chess-arena"
                    isFullscreen={isExpanded}
                    initialRoomCode={activeGame === 'chess' ? inviteRoomCode : null}
                  />
                )}
                {activeGame === 'quadra' && (
                  <AtelierQuadraGame
                    key="quadra-arena"
                    isFullscreen={isExpanded}
                    initialRoomCode={activeGame === 'quadra' ? inviteRoomCode : null}
                  />
                )}
                {activeGame === 'rally' && (
                  <VelvetRallyGame
                    key="rally-arena"
                    isFullscreen={isExpanded}
                    initialRoomCode={activeGame === 'rally' ? inviteRoomCode : null}
                  />
                )}
                {activeGame === '2048' && (
                  <Atelier2048Game
                    key="2048-arena"
                    isFullscreen={isExpanded}
                    muted={soundMuted}
                  />
                )}
                {activeGame === 'circuit' && (
                  <AtelierCircuitGame
                    key="circuit-arena"
                    isFullscreen={isExpanded}
                    muted={soundMuted}
                  />
                )}
              </Suspense>
            </div>
          </div>

          {/* Compact 1-Line Control Hint Below Board (Standard Mode Only) */}
          {!isExpanded && (
            <p className="text-center font-sans text-xs text-[#EAE0D0]/70 pt-1">
              {activeItem.hint}
            </p>
          )}
        </div>
      </section>

      {!isExpanded && (
        <NextChapterStrip
          to="/achievements"
          chapterCode="08 · HONORS"
          label="Sertifikasi & Publikasi"
          subtitle="Sertifikasi CCNA Cisco, jurnal JPMBA Garuda, dan rekam jejak resmi."
        />
      )}
    </div>
  );
};
