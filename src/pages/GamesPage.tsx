import React, { Suspense, lazy, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Gamepad2 } from 'lucide-react';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { TextReveal } from '@/components/motion/TextReveal';
import {
  SegmentedControl,
  type SegmentedOption,
} from '@/components/ui/SegmentedControl';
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

const GAME_OPTIONS: ReadonlyArray<SegmentedOption<ArcadeGameId>> = [
  { value: 'chess', label: '01 · Atelier Chess' },
  { value: 'quadra', label: '02 · Atelier Quadra' },
  { value: 'rally', label: '03 · Velvet Rally' },
];

const GAME_SUBTITLES: Record<ArcadeGameId, string> = {
  chess:
    'Papan catur panoramik lebar dengan bidak pahatan Staunton klasik, pilihan tekstur papan, luncuran 120fps, AI Normal/Hard, Lokal 2P, dan Online 1v1 Live.',
  quadra:
    'Duel strategi 6×6 empat kuadran berputar (5-sejajar menang): letakkan orb lalu putar satu kuadran 90° untuk membalik keadaan, mendukung AI, Lokal 2P, dan Online 1v1.',
  rally:
    'Stadion air-hockey widescreen 120fps dengan 3 variasi arena (Classic, Twin Pillars, Overdrive), 4 corner bumpers 45° anti-stuck, AI Normal/Hard, Lokal 2P, dan Online 1v1.',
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

  const [activeGame, setActiveGame] = useState<ArcadeGameId>(
    parsedInitial.game ?? 'chess',
  );
  const [inviteRoomCode, setInviteRoomCode] = useState<string | null>(
    parsedInitial.room,
  );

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
      {/* Compact Warm Obsidian Studio Header + Hairline 3-Game Selector */}
      <section className="relative bg-obsidian text-ivory pt-28 sm:pt-32 md:pt-34 pb-5 sm:pb-6 px-4 sm:px-6 lg:px-10 border-b border-champagne/20">
        <div className="relative z-10 max-w-[1520px] mx-auto">
          <Reveal
            variant="up"
            className="flex flex-wrap items-center justify-between gap-3"
          >
            <span className="inline-flex items-center gap-2 text-[10px] md:text-xs font-mono uppercase tracking-[0.16em] whitespace-nowrap font-medium text-champagne">
              <Gamepad2 className="size-3.5" aria-hidden="true" />
              ATELIER ARCADE · 03 FLAGSHIP GAMES
            </span>
            <span className="text-[10px] md:text-xs font-mono uppercase tracking-[0.16em] whitespace-nowrap font-medium text-taupe">
              VS AI · LOKAL 2P · ONLINE 1V1 LIVE
            </span>
          </Reveal>
          <HairlineRule tone="champagne" immediate className="mt-3.5" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-8 pt-3.5 lg:pt-4 items-end">
            <div className="lg:col-span-6">
              <TextReveal
                as="h1"
                immediate
                className="font-serif text-2xl sm:text-3xl md:text-4xl leading-[1.08] font-light tracking-tight text-ivory/95"
                lines={[
                  <>
                    Atelier Arcade —{' '}
                    <span className="italic text-champagne/90">Interactive Suite</span>
                  </>,
                ]}
              />
            </div>

            <Reveal variant="up" delay={0.08} className="lg:col-span-6">
              <p className="font-sans text-xs sm:text-sm text-ivory/80 leading-relaxed">
                {GAME_SUBTITLES[activeGame]}
              </p>
            </Reveal>
          </div>

          <div className="mt-4">
            <SegmentedControl
              options={GAME_OPTIONS}
              value={activeGame}
              onChange={handleSelectGame}
              layoutId="arcade-game-tabs"
              ariaLabel="Pilih game di Atelier Arcade"
              variant="hairline"
              surface="dark"
            />
          </div>
        </div>
      </section>

      {/* Unified Full-Stage Game Arena */}
      <section className="relative bg-warm-walnut-wash text-ivory py-6 sm:py-8 lg:py-10 px-4 sm:px-6 lg:px-10 min-h-[76vh]">
        <div className="max-w-[1520px] mx-auto w-full">
          <Suspense fallback={<GameStageFallback />}>
            {activeGame === 'chess' && (
              <AtelierChessGame
                key="chess-arena"
                initialRoomCode={activeGame === 'chess' ? inviteRoomCode : null}
              />
            )}
            {activeGame === 'quadra' && (
              <AtelierQuadraGame
                key="quadra-arena"
                initialRoomCode={activeGame === 'quadra' ? inviteRoomCode : null}
              />
            )}
            {activeGame === 'rally' && (
              <VelvetRallyGame
                key="rally-arena"
                initialRoomCode={activeGame === 'rally' ? inviteRoomCode : null}
              />
            )}
          </Suspense>
        </div>
      </section>
    </div>
  );
};
