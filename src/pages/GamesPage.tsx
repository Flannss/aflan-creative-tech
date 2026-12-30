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
import { useArcadeScore } from '@/lib/games/arcadeScore';
import { parseArcadeUrlParams } from '@/lib/games/onlineRoom';

type LoungeGameId = 'chess' | 'chronos' | 'rally' | 'prism' | 'tempo';

// All 5 games cleanly code-split via React.lazy()
const AtelierChessGame = lazy(() =>
  import('@/components/games/AtelierChessGame').then((m) => ({
    default: m.AtelierChessGame,
  })),
);
const ChronosDriftGame = lazy(() =>
  import('@/components/games/ChronosDriftGame').then((m) => ({
    default: m.ChronosDriftGame,
  })),
);
const VelvetRallyGame = lazy(() =>
  import('@/components/games/VelvetRallyGame').then((m) => ({
    default: m.VelvetRallyGame,
  })),
);
const LuminaPrismGame = lazy(() =>
  import('@/components/games/LuminaPrismGame').then((m) => ({
    default: m.LuminaPrismGame,
  })),
);
const TempoPulseGame = lazy(() =>
  import('@/components/games/TempoPulseGame').then((m) => ({
    default: m.TempoPulseGame,
  })),
);

interface GameCatalogItem {
  value: LoungeGameId;
  code: string;
  label: string;
  genre: string;
  controls: readonly string[];
  hint: string;
}

const GAME_CATALOG: readonly GameCatalogItem[] = [
  {
    value: 'chess',
    code: '01',
    label: 'Atelier Chess',
    genre: 'Strategi',
    controls: ['Klik Bidak', 'AI / 2P / Online 1v1'],
    hint: 'Pilih bidak lalu klik petak tujuan — tersedia lawan AI, Duel Lokal 2P, dan Online 1v1.',
  },
  {
    value: 'chronos',
    code: '02',
    label: 'Chronos Drift',
    genre: 'Refleks',
    controls: ['A/D · ←/→', 'Spasi Slow-Mo', 'Sentuh Kiri/Kanan'],
    hint: 'Putar pointer Champagne melewati celah cincin perunggu dan tekan Spasi untuk Focus Pulse.',
  },
  {
    value: 'rally',
    code: '03',
    label: 'Velvet Rally',
    genre: 'Arkade',
    controls: ['Mouse / Sentuh', 'AI / Online 1v1'],
    hint: 'Geser pemukul dengan mouse atau sentuhan untuk mencetak 7 gol lebih dulu.',
  },
  {
    value: 'prism',
    code: '04',
    label: 'Lumina Prism',
    genre: 'Optik',
    controls: ['Klik Cermin / Splitter', '12 Level'],
    hint: 'Putar cermin perunggu dan prisma splitter sampai seluruh kristal target menyala bersamaan.',
  },
  {
    value: 'tempo',
    code: '05',
    label: 'Tempo Pulse',
    genre: 'Ritme',
    controls: ['Spasi / Sentuh', '1–9 Memori', '3 Mode'],
    hint: 'Pilih Kunci Presisi kronograf, tes Refleks Kilat 5 ronde, atau pola harmonik Jejak Memori.',
  },
] as const;

interface PersonalBests {
  chronos: number;
  prismCount: number;
  tempoLock: number;
  tempoMs: number;
}

function readPersonalBests(): PersonalBests {
  if (typeof window === 'undefined') {
    return { chronos: 0, prismCount: 0, tempoLock: 0, tempoMs: 0 };
  }
  const readNum = (k: string) => {
    try {
      const n = Number.parseInt(window.localStorage.getItem(k) ?? '0', 10);
      return Number.isFinite(n) && n > 0 ? n : 0;
    } catch {
      return 0;
    }
  };
  let prismCount = 0;
  try {
    const raw = window.localStorage.getItem('aflan_game_best_prism');
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) prismCount = parsed.length;
    }
  } catch {
    prismCount = 0;
  }
  return {
    chronos: readNum('aflan_game_best_chronos'),
    prismCount,
    tempoLock: readNum('aflan_game_best_tempo'),
    tempoMs: readNum('aflan_game_best_tempo_ms'),
  };
}

const GameMiniGlyph: React.FC<{ id: LoungeGameId }> = ({ id }) => {
  switch (id) {
    case 'chess':
      return (
        <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M8 19h8M9.5 16h5l-.8-5.5 2.3-2.5-2.2-2.2L12 7.2 10.2 5.8 8 8l2.3 2.5L9.5 16Z" strokeLinejoin="round" />
        </svg>
      );
    case 'chronos':
      return (
        <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <circle cx="12" cy="12" r="8" strokeDasharray="34 14" />
          <circle cx="12" cy="12" r="3" />
          <path d="M12 4.5 L14 8 L10 8 Z" fill="currentColor" stroke="none" />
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
    case 'prism':
      return (
        <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M4 12h7l5-5M11 12l5 5" strokeLinecap="round" strokeLinejoin="round" />
          <polygon points="18,6 20,8 18,10 16,8" />
          <polygon points="18,14 20,16 18,18 16,16" />
        </svg>
      );
    case 'tempo':
      return (
        <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <circle cx="12" cy="12" r="8" />
          <path d="M12 12L16.5 7.5" strokeLinecap="round" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" />
        </svg>
      );
  }
};

function parseLoungeGameParam(raw: string | null): LoungeGameId | null {
  if (raw === 'chess' || raw === 'chronos' || raw === 'rally' || raw === 'prism' || raw === 'tempo') {
    return raw;
  }
  return null;
}

const GameStageFallback: React.FC<{ gameLabel: string; genre: string }> = ({
  gameLabel,
  genre,
}) => (
  <div
    role="status"
    aria-live="polite"
    className="min-h-[440px] rounded-2xl border border-[#E5D0AE]/18 bg-[#241914] px-6 py-12 flex flex-col items-center justify-center gap-4 text-center shadow-[inset_0_1px_0_rgba(229,208,174,0.12)]"
  >
    <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#C29868]">
      {genre} · ATELIER LOUNGE
    </span>
    <p className="font-serif text-2xl sm:text-3xl font-light text-[#FAF6F0]">
      {gameLabel}
    </p>
    <div
      aria-hidden="true"
      className="relative w-32 h-[1.5px] rounded-full bg-[#E5D0AE]/18 overflow-hidden"
    >
      <span className="absolute inset-0 bg-linear-to-r from-transparent via-[#E5D0AE] to-transparent animate-pulse motion-reduce:animate-none" />
    </div>
    <span className="font-mono text-[10.5px] tracking-[0.18em] uppercase text-[#E5D0AE]/82">
      Memuat arena permainan...
    </span>
  </div>
);

export const GamesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const parsedInitial = parseArcadeUrlParams(searchParams.toString());
  const { pauseScroll, resumeScroll } = useSmoothScroll();
  const arcadeScore = useArcadeScore();

  const [bests, setBests] = useState<PersonalBests>(readPersonalBests);
  const [activeGame, setActiveGame] = useState<LoungeGameId>(() => {
    const direct = parseLoungeGameParam(searchParams.get('game'));
    if (direct) return direct;
    if (parsedInitial.game === 'chess' || parsedInitial.game === 'rally') {
      return parsedInitial.game;
    }
    return 'chess';
  });
  const [inviteRoomCode, setInviteRoomCode] = useState<string | null>(parsedInitial.room);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [isTheaterMode, setIsTheaterMode] = useState(false);
  const [soundMuted, setSoundMuted] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const isExpanded = isNativeFullscreen || isTheaterMode;
  const activeItem =
    GAME_CATALOG.find((g) => g.value === activeGame) ?? GAME_CATALOG[0];

  useEffect(() => {
    const syncBests = () => setBests(readPersonalBests());
    window.addEventListener('aflan-game-best-updated', syncBests);
    window.addEventListener('storage', syncBests);
    return () => {
      window.removeEventListener('aflan-game-best-updated', syncBests);
      window.removeEventListener('storage', syncBests);
    };
  }, []);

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
    const direct = parseLoungeGameParam(searchParams.get('game'));
    const parsed = parseArcadeUrlParams(searchParams.toString());
    const nextGame =
      direct ??
      (parsed.game === 'chess' || parsed.game === 'rally' ? parsed.game : null);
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

  const getBestBadgeText = (id: LoungeGameId): string => {
    switch (id) {
      case 'chess':
        return arcadeScore.wins > 0 ? `Menang: ${arcadeScore.wins}` : 'AI & Online 1v1';
      case 'chronos':
        return bests.chronos > 0 ? `Terbaik: ${bests.chronos}` : 'Slow-Mo Orbit';
      case 'rally':
        return 'First to 7 · 1v1';
      case 'prism':
        return bests.prismCount > 0 ? `Selesai: ${bests.prismCount}/12` : '12 Level Optik';
      case 'tempo':
        if (bests.tempoLock > 0) return `Terbaik: ${bests.tempoLock}`;
        if (bests.tempoMs > 0) return `Refleks: ${bests.tempoMs}ms`;
        return '3 Mode Presisi';
    }
  };

  return (
    <div className="w-full overflow-x-clip">
      {/* Modern Atelier Arcade Showcase Header */}
      <section
        data-cursor-tone="dark"
        className="relative bg-[#241914] text-[#FAF6F0] pt-24 sm:pt-28 lg:pt-30 pb-8 sm:pb-10 px-5 sm:px-8 lg:px-10 2xl:px-12 overflow-hidden"
      >
        <CalmBackdrop variant="topo-horizon" tone="dark" opacity={0.42} maxFps={60} />
        <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto space-y-4">
          <div className="flex items-center justify-between gap-4">
            <Reveal variant="up">
              <span className="inline-flex items-center gap-2 text-[10px] md:text-xs font-mono uppercase tracking-[0.18em] font-medium text-[#E5D0AE]">
                <Gamepad2 className="size-3.5" aria-hidden="true" />
                ATELIER LOUNGE · 5 GAME MODERN
              </span>
            </Reveal>

            <span
              aria-label={`Skor sesi arcade ${arcadeScore.points} poin`}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#C29868]/38 bg-[#302119] font-mono text-[10px] tracking-[0.14em] uppercase text-[#E5D0AE] tabular-nums"
            >
              <Sparkles className="size-3" aria-hidden="true" />
              <span>POIN {arcadeScore.points}</span>
              {arcadeScore.streak >= 2 && (
                <span className="inline-flex items-center gap-0.5 pl-1.5 ml-0.5 border-l border-[#E5D0AE]/25 text-[#FAF6F0]">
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
              className="font-serif text-2xl sm:text-3xl md:text-4xl leading-[1.08] font-light tracking-tight text-[#FAF6F0]"
              lines={[
                <>
                  Atelier <span className="italic text-metallic-champagne">Game Lounge</span>
                </>,
              ]}
            />
            <p className="hidden sm:block font-sans text-xs sm:text-sm text-[#EFE6D8]/78">
              Lima game lintas genre — dari strategi catur, refleks orbit, sampai optik laser &amp; ritme kronograf.
            </p>
          </div>

          {/* Desktop 5-Column Atelier Arcade Showcase Strip (Shared Stacking Context: Pill z-0 Behind All z-10 Labels) */}
          <nav
            aria-label="Pilih game di Atelier Lounge"
            className="relative isolate surface-inset-well hidden lg:grid grid-cols-5 gap-1.5 rounded-2xl p-1.5 mt-1"
          >
            {GAME_CATALOG.map((item) => {
              const isSelected = activeGame === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  data-cursor-label="Main"
                  onClick={() => handleSelectGame(item.value)}
                  aria-pressed={isSelected}
                  className={`relative text-left rounded-xl px-3.5 py-3 cursor-pointer transition-colors duration-200 border ${
                    isSelected
                      ? 'border-transparent text-[#241914]'
                      : 'border-transparent hover:bg-[#302119]/75 hover:border-[#E5D0AE]/18 text-[#E5D0AE]/80 hover:text-[#FAF6F0]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="arcade-lounge-card"
                      aria-hidden="true"
                      transition={{ type: 'spring', stiffness: 480, damping: 38, mass: 0.6 }}
                      className="pointer-events-none absolute inset-0 z-0 rounded-xl bg-[#E5D0AE] shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]"
                    />
                  )}
                  <div className="relative z-10 flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className={`transition-colors duration-200 ${
                        isSelected ? 'text-[#241914]' : 'text-[#E5D0AE]'
                      }`}
                    >
                      <GameMiniGlyph id={item.value} />
                    </span>
                    <span
                      className={`font-mono text-[9px] tracking-[0.14em] uppercase px-2 py-0.5 rounded-full transition-colors duration-200 ${
                        isSelected
                          ? 'bg-[#241914]/14 text-[#241914] font-semibold'
                          : 'bg-[#241914]/85 text-[#E5D0AE]/85 border border-[#E5D0AE]/18'
                      }`}
                    >
                      {item.genre}
                    </span>
                  </div>
                  <span
                    className={`relative z-10 block font-serif text-base leading-tight truncate transition-colors duration-200 ${
                      isSelected ? 'text-[#241914] font-semibold' : 'text-[#FAF6F0]/90 font-medium'
                    }`}
                  >
                    {item.label}
                  </span>
                  <span
                    className={`relative z-10 block font-mono text-[9px] tracking-[0.12em] uppercase mt-1 truncate tabular-nums transition-colors duration-200 ${
                      isSelected ? 'text-[#302119]/88 font-medium' : 'text-[#B9A38A]/85'
                    }`}
                  >
                    {getBestBadgeText(item.value)}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Mobile & Tablet Zero-Crop 2-Col Game Selector Grid */}
          <nav
            aria-label="Pilih game"
            className="lg:hidden grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1"
          >
            {GAME_CATALOG.map((item, idx) => {
              const isSelected = activeGame === item.value;
              const isLastOdd = idx === GAME_CATALOG.length - 1;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => handleSelectGame(item.value)}
                  aria-pressed={isSelected}
                  className={`${isLastOdd ? 'col-span-2 sm:col-span-1' : ''} inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl border font-mono text-[10px] tracking-[0.11em] uppercase transition-colors cursor-pointer min-w-0 ${
                    isSelected
                      ? 'bg-[#E5D0AE] text-[#241914] border-[#E5D0AE] font-semibold'
                      : 'bg-[#302119]/85 text-[#E5D0AE]/85 border-[#4B3529] hover:border-[#E5D0AE]/45 hover:text-[#FAF6F0]'
                  }`}
                >
                  <GameMiniGlyph id={item.value} />
                  <span className="truncate">{item.label}</span>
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

      {/* Clean Studio Arena Frame + Unified 44px Fullscreen Top Bar */}
      <section
        data-cursor-tone="dark"
        className="relative bg-[#302119] text-[#FAF6F0] pt-6 sm:pt-8 pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-14 px-5 sm:px-8 lg:px-10 2xl:px-12 min-h-[70svh] overflow-hidden"
      >
        <div
          ref={stageRef}
          data-lenis-prevent={isExpanded ? true : undefined}
          className={
            isExpanded
              ? 'fixed inset-0 z-[90] h-[100dvh] w-screen bg-[#1B120E] overflow-hidden flex flex-col'
              : 'relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto w-full flex flex-col gap-4'
          }
        >
          {isExpanded ? (
            /* Single Razor-Thin 44px Fullscreen Top Bar Across All 5 Games */
            <div className="h-11 shrink-0 px-4 flex items-center justify-between gap-3 border-b border-[#E5D0AE]/14 bg-[#241914]">
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-serif text-base sm:text-lg text-[#FAF6F0] truncate">
                  {activeItem.label}
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-[#C29868]/35 bg-[#302119] font-mono text-[10px] tracking-[0.14em] uppercase text-[#E5D0AE] tabular-nums shrink-0">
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
                  className="hit-expand-44 inline-flex items-center justify-center size-8 rounded-full border border-[#4B3529] bg-[#1B120E] text-[#E5D0AE] hover:border-[#E5D0AE] transition-colors cursor-pointer"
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
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full border border-[#C29868]/50 bg-[#302119] text-[#E5D0AE] hover:border-[#E5D0AE] hover:bg-[#E5D0AE] hover:text-[#241914] font-mono text-[10px] tracking-[0.14em] uppercase font-medium transition-colors cursor-pointer"
                >
                  <Minimize2 className="size-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Keluar Penuh (Esc)</span>
                  <span className="sm:hidden">Keluar</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#E5D0AE] tabular-nums">
                  {activeItem.code} · {activeItem.genre}
                </span>
                <span className="hidden sm:inline text-[#E5D0AE]/35">·</span>
                <span className="hidden sm:inline font-serif text-base text-[#FAF6F0] truncate">
                  {activeItem.label}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setSoundMuted((prev) => !prev)}
                  aria-pressed={soundMuted}
                  aria-label={soundMuted ? 'Aktifkan suara' : 'Bisukan suara'}
                  className="hit-expand-44 inline-flex items-center justify-center size-9 rounded-full border border-[#4B3529] bg-[#241914] text-[#E5D0AE] hover:border-[#E5D0AE] transition-colors cursor-pointer"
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
                  className="btn-atelier-ghost inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full border border-[#C29868]/45 bg-[#241914] text-[#E5D0AE] hover:border-[#E5D0AE] hover:bg-[#E5D0AE] hover:text-[#241914] font-mono text-[10px] tracking-[0.14em] uppercase font-medium transition-colors cursor-pointer"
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
            <div
              className={
                isExpanded
                  ? 'w-full max-w-[1280px] mx-auto lg:h-full flex flex-col justify-center'
                  : 'w-full'
              }
            >
              <Suspense
                fallback={
                  <GameStageFallback
                    gameLabel={activeItem.label}
                    genre={activeItem.genre}
                  />
                }
              >
                {activeGame === 'chess' && (
                  <AtelierChessGame
                    key="chess-arena"
                    isFullscreen={isExpanded}
                    initialRoomCode={activeGame === 'chess' ? inviteRoomCode : null}
                  />
                )}
                {activeGame === 'chronos' && (
                  <ChronosDriftGame
                    key="chronos-arena"
                    isFullscreen={isExpanded}
                    muted={soundMuted}
                  />
                )}
                {activeGame === 'rally' && (
                  <VelvetRallyGame
                    key="rally-arena"
                    isFullscreen={isExpanded}
                    initialRoomCode={activeGame === 'rally' ? inviteRoomCode : null}
                  />
                )}
                {activeGame === 'prism' && (
                  <LuminaPrismGame
                    key="prism-arena"
                    isFullscreen={isExpanded}
                    muted={soundMuted}
                  />
                )}
                {activeGame === 'tempo' && (
                  <TempoPulseGame
                    key="tempo-arena"
                    isFullscreen={isExpanded}
                    muted={soundMuted}
                  />
                )}
              </Suspense>
            </div>
          </div>

          {/* Minimal Bottom Control Keycap Strip (Standard Mode Only) */}
          {!isExpanded && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#EFE6D8]/72">
              <p className="font-sans">{activeItem.hint}</p>
              <div className="flex flex-wrap items-center gap-1.5">
                {activeItem.controls.map((ctrl) => (
                  <span
                    key={ctrl}
                    className="px-2.5 py-0.5 rounded-md bg-[#241914] border border-[#4B3529] font-mono text-[9.5px] tracking-[0.12em] uppercase text-[#E5D0AE]"
                  >
                    {ctrl}
                  </span>
                ))}
              </div>
            </div>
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
