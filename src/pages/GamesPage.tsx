import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Flame, Gamepad2, Maximize2, Minimize2, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { NextChapterStrip } from '@/components/layout/NextChapterStrip';
import { CalmBackdrop } from '@/components/motion/CalmBackdrop';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { TextReveal } from '@/components/motion/TextReveal';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { useArcadeScore } from '@/lib/games/arcadeScore';
import {
  parseArcadeUrlParams,
  type ArcadeGameId,
} from '@/lib/games/onlineRoom';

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

const GAME_OPTIONS: ReadonlyArray<{ value: ArcadeGameId; code: string; label: string }> = [
  { value: 'chess', code: '01', label: 'Atelier Chess' },
  { value: 'quadra', code: '02', label: 'Atelier Quadra' },
  { value: 'rally', code: '03', label: 'Velvet Rally' },
];

const GAME_TITLES: Record<ArcadeGameId, string> = {
  chess: 'Atelier Chess',
  quadra: 'Atelier Quadra',
  rally: 'Velvet Rally',
};

const GAME_SUBTITLES: Record<ArcadeGameId, string> = {
  chess:
    'Papan catur lebar dengan bidak Staunton pahatan, pilihan tekstur papan, AI Normal/Hard, Lokal 2P, dan Online 1v1.',
  quadra:
    'Duel strategi 6×6 empat kuadran berputar: taruh bidak lalu putar satu kuadran 90° untuk susun 5 sejajar.',
  rally:
    'Air-hockey widescreen 120fps dengan 3 arena (Classic, Twin Pillars, Overdrive), 4 bumper 45° anti-stuck, AI, Lokal 2P & Online 1v1.',
};

const GAME_QUICK_HINTS: Record<ArcadeGameId, string> = {
  chess: 'Cara main: pilih bidak lalu klik petak tujuan — coba VS AI, Lokal 2P, atau ajak teman via kode room.',
  quadra: 'Cara main: 1. Taruh 1 bidak di petak kosong → 2. Putar 1 kuadran 90° — susun 5 sejajar untuk menang.',
  rally: 'Cara main: geser mallet dengan mouse atau sentuhan untuk cetak 7 gol duluan — ganti arena di panel kanan.',
};

const GameStageFallback: React.FC = () => (
  <div className="min-h-[540px] flex flex-col items-center justify-center gap-3 text-taupe">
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
  const arcadeScore = useArcadeScore();

  const [activeGame, setActiveGame] = useState<ArcadeGameId>(
    parsedInitial.game ?? 'chess',
  );
  const [inviteRoomCode, setInviteRoomCode] = useState<string | null>(
    parsedInitial.room,
  );
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [isTheaterMode, setIsTheaterMode] = useState(false);
  const [soundMuted, setSoundMuted] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const isExpanded = isNativeFullscreen || isTheaterMode;

  // Isolate global Navbar, Mobile Floating Pill, and BackToTop whenever Fullscreen / Theater is active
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

  // Sync if user opens an invite link while already on /games
  useEffect(() => {
    const parsed = parseArcadeUrlParams(searchParams.toString());
    if (parsed.game && parsed.game !== activeGame) {
      setActiveGame(parsed.game);
    }
    if (parsed.room && parsed.room !== inviteRoomCode) {
      setInviteRoomCode(parsed.room);
    }
  }, [activeGame, inviteRoomCode, searchParams]);

  const handleSelectGame = (nextGame: ArcadeGameId) => {
    setActiveGame(nextGame);
    setInviteRoomCode(null);
    if (searchParams.has('room') || searchParams.has('game')) {
      setSearchParams({ game: nextGame }, { replace: true });
    }
  };

  return (
    <div className="w-full overflow-x-clip">
      {/* Compact Warm Espresso Lounge Header + Calm Quiet Horizon Backdrop */}
      <section className="relative bg-[#211814] text-[#F6F1E9] pt-28 sm:pt-32 md:pt-34 pb-6 sm:pb-7 px-4 sm:px-6 lg:px-10 border-b border-[#453227] overflow-hidden">
        <CalmBackdrop variant="quiet-horizon" tone="dark" className="opacity-80" />
        <div className="relative z-10 max-w-[1520px] mx-auto">
          <Reveal variant="up">
            <span className="inline-flex items-center gap-2 text-[10px] md:text-xs font-mono uppercase tracking-[0.18em] whitespace-nowrap font-medium text-[#DFC8A6]">
              <Gamepad2 className="size-3.5" aria-hidden="true" />
              ATELIER ARCADE
            </span>
          </Reveal>
          <HairlineRule tone="champagne" immediate className="mt-3.5" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-8 pt-4 items-end">
            <div className="lg:col-span-6">
              <TextReveal
                as="h1"
                immediate
                className="font-serif text-2xl sm:text-3xl md:text-4xl leading-[1.08] font-light tracking-tight text-[#F6F1E9]"
                lines={[
                  <>
                    Atelier Arcade —{' '}
                    <span className="italic text-[#DFC8A6]">Interactive Suite</span>
                  </>,
                ]}
              />
            </div>

            <Reveal variant="up" delay={0.08} className="lg:col-span-6">
              <p className="font-sans text-xs sm:text-sm text-[#EAE0D0]/82 leading-relaxed">
                {GAME_SUBTITLES[activeGame]}
              </p>
            </Reveal>
          </div>

          <nav
            aria-label="Pilih game di Atelier Arcade"
            className="mt-5 inline-flex max-w-full items-center gap-1 rounded-full bg-[#33241C]/80 border border-[#453227] p-1 overflow-x-auto scrollbar-hide"
          >
            {GAME_OPTIONS.map((opt) => {
              const isSelected = activeGame === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSelectGame(opt.value)}
                  aria-pressed={isSelected}
                  className={`relative isolate shrink-0 inline-flex items-center gap-1.5 min-h-[40px] px-4 py-1.5 rounded-full font-mono text-[10.5px] sm:text-[11px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                    isSelected
                      ? 'text-[#211814] font-medium'
                      : 'text-[#EAE0D0]/78 hover:text-[#DFC8A6]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="arcade-game-tabs"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      className="absolute inset-0 z-0 rounded-full bg-[#DFC8A6]"
                    />
                  )}
                  <span className="relative z-10 tabular-nums opacity-75">{opt.code}</span>
                  <span className="relative z-10 whitespace-nowrap">{opt.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </section>

      {/* Unified Full-Stage Game Arena + Clean Zero-Overlap Fullscreen / Theater Mode */}
      <section className="relative bg-[#2A1F1A] text-[#F6F1E9] py-6 sm:py-8 px-4 sm:px-6 lg:px-10 min-h-[76vh]">
        <div
          ref={stageRef}
          data-lenis-prevent={isExpanded ? true : undefined}
          className={
            isExpanded
              ? 'fixed inset-0 z-[90] h-[100dvh] w-screen bg-[#1A120E] overflow-hidden flex flex-col'
              : 'max-w-[1520px] mx-auto w-full flex flex-col gap-5'
          }
        >
          {isExpanded ? (
            /* Single Razor-Thin 44px Fullscreen Top Bar (0 Clutter, 0 Helper Wall) */
            <div className="h-11 shrink-0 px-4 flex items-center justify-between gap-3 border-b border-[#DFC8A6]/12 bg-[#211814]">
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-serif text-base sm:text-lg text-[#F6F1E9] truncate">
                  {GAME_TITLES[activeGame]}
                </span>
                <span
                  aria-label={`Skor sesi arcade ${arcadeScore.points} poin`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-[#B08960]/35 bg-[#33241C] font-mono text-[10px] tracking-[0.14em] uppercase text-[#DFC8A6] tabular-nums shrink-0"
                >
                  <Sparkles className="size-3 text-[#DFC8A6]" aria-hidden="true" />
                  <span>POIN {arcadeScore.points}</span>
                  {arcadeScore.streak >= 2 && (
                    <span className="inline-flex items-center gap-0.5 pl-1.5 ml-0.5 border-l border-[#DFC8A6]/25 text-[#F6F1E9]">
                      <Flame className="size-3 text-[#DFC8A6]" aria-hidden="true" />
                      ×{arcadeScore.streak >= 3 ? '2' : '1.5'}
                    </span>
                  )}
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
                  <span>Keluar Penuh (Esc)</span>
                </button>
              </div>
            </div>
          ) : (
            /* Compact Single-Row Stage Bar in Standard Lounge Mode */
            <div className="w-full max-w-[1520px] mx-auto rounded-xl border border-[#453227] bg-[#211814]/88 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
              <p className="font-sans text-xs sm:text-[13px] text-[#EAE0D0]/86 leading-snug min-w-0 flex-1">
                {GAME_QUICK_HINTS[activeGame]}
              </p>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div
                  aria-label={`Skor sesi arcade ${arcadeScore.points} poin`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#B08960]/35 bg-[#33241C] font-mono text-[10px] tracking-[0.14em] uppercase text-[#DFC8A6] tabular-nums"
                >
                  <Sparkles className="size-3 text-[#DFC8A6]" aria-hidden="true" />
                  <span>POIN {arcadeScore.points}</span>
                  {arcadeScore.streak >= 2 && (
                    <span className="inline-flex items-center gap-0.5 pl-1.5 ml-1 border-l border-[#DFC8A6]/25 text-[#F6F1E9]">
                      <Flame className="size-3 text-[#DFC8A6]" aria-hidden="true" />
                      ×{arcadeScore.streak >= 3 ? '2' : '1.5'}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={toggleExpandedMode}
                  aria-pressed={isExpanded}
                  aria-label="Buka Mode Penuh"
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full border border-[#B08960]/45 bg-[#211814] text-[#DFC8A6] hover:border-[#DFC8A6] hover:bg-[#DFC8A6] hover:text-[#211814] font-mono text-[10px] tracking-[0.14em] uppercase font-medium transition-colors cursor-pointer"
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
            </Suspense>
            </div>
          </div>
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
