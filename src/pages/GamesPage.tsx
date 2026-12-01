import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Crown, Gamepad2, Grid2x2, Sparkles } from 'lucide-react';
import { Atelier2048Game } from '@/components/games/Atelier2048Game';
import { AtelierChessGame } from '@/components/games/AtelierChessGame';
import { VelvetFourGame } from '@/components/games/VelvetFourGame';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { TextReveal } from '@/components/motion/TextReveal';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { EASE_LUXURY } from '@/utils/motion';

type ArcadeGameId = 'chess' | 'velvet-four' | 'atelier-2048';

interface GameCatalogMeta {
  id: ArcadeGameId;
  code: string;
  label: string;
  title: string;
  subtitle: string;
  modeNote: string;
}

const GAME_CATALOG: readonly GameCatalogMeta[] = [
  {
    id: 'chess',
    code: '01 · SIGNATURE',
    label: 'Atelier Chess',
    title: 'Atelier Chess — Architectural Strategy',
    subtitle:
      'Catur standar penuh dengan bidak SVG kustom Champagne × Burgundy, AI Normal & Hard, serta duel 2 pemain dengan papan skor seri.',
    modeNote: 'VS AI · 2P LOKAL',
  },
  {
    id: 'velvet-four',
    code: '02 · TACTICAL DUEL',
    label: 'Velvet Four',
    title: 'Velvet Four — Vertical 4-in-a-Row',
    subtitle:
      'Pertarungan taktis 7×6 dengan koin jatuh pegas, strategi Minimax Alpha-Beta, serta mode VS AI dan Duel Lokal 2 pemain.',
    modeNote: 'VS AI · 2P LOKAL',
  },
  {
    id: 'atelier-2048',
    code: '03 · SPATIAL PUZZLE',
    label: 'Atelier 2048',
    title: 'Atelier 2048 — Tonal Tile Fusion',
    subtitle:
      'Puzzle angka 4×4 bertonal Warm Luxury dari Almond Ivory ke Royal Burgundy 2048 dengan dukungan swipe sentuh, keyboard, Undo, & Best Score.',
    modeNote: 'SOLO · BEST SCORE',
  },
] as const;

export const GamesPage: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [activeGame, setActiveGame] = useState<ArcadeGameId>('chess');

  const tabOptions = useMemo(
    () => [
      {
        value: 'chess' as ArcadeGameId,
        label: 'Atelier Chess',
        badge: '01',
      },
      {
        value: 'velvet-four' as ArcadeGameId,
        label: 'Velvet Four',
        badge: '02',
      },
      {
        value: 'atelier-2048' as ArcadeGameId,
        label: 'Atelier 2048',
        badge: '03',
      },
    ],
    [],
  );

  const activeMeta =
    GAME_CATALOG.find((g) => g.id === activeGame) ?? GAME_CATALOG[0];

  return (
    <div className="w-full overflow-x-clip">
      {/* Dark Warm Obsidian Hero Band */}
      <section className="relative bg-obsidian text-ivory pt-24 sm:pt-28 md:pt-32 pb-12 sm:pb-16 md:pb-18 px-5 sm:px-7 md:px-10 lg:px-12 border-b border-brass/20">
        <div className="relative z-10 max-w-[1440px] mx-auto">
          <Reveal
            variant="up"
            className="flex flex-wrap items-center justify-between gap-4"
          >
            <span className="inline-flex items-center gap-2 text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] whitespace-nowrap font-medium text-champagne">
              <Gamepad2 className="size-4" aria-hidden="true" />
              ATELIER ARCADE
            </span>
            <span className="text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] whitespace-nowrap font-medium text-taupe">
              03 INTERACTIVE EDITIONS · NON-CARD
            </span>
          </Reveal>
          <HairlineRule tone="champagne" immediate className="mt-6" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-10 lg:pt-12 items-end">
            <div className="lg:col-span-7">
              <TextReveal
                as="h1"
                immediate
                className="font-serif text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-light tracking-tight text-ivory/95"
                lines={[
                  <>Atelier Arcade &amp;</>,
                  <>
                    <span className="italic text-champagne/90">Interactive Games</span>
                  </>,
                ]}
              />
            </div>

            <Reveal variant="up" delay={0.14} className="lg:col-span-5">
              <p className="font-sans text-sm md:text-base text-ivory/80 leading-relaxed">
                Tiga permainan berlogika TypeScript murni dalam estetika Espresso–Burgundy–Champagne: Catur strategi lengkap (AI &amp; 2P), Velvet Four, dan Atelier 2048.
              </p>
            </Reveal>
          </div>

          <div className="mt-8 sm:mt-10 lg:mt-12">
            <SegmentedControl
              options={tabOptions}
              value={activeGame}
              onChange={setActiveGame}
              layoutId="atelier-arcade-tab"
              ariaLabel="Pilih permainan interaktif"
              surface="dark"
            />
          </div>
        </div>
      </section>

      {/* Main Playable Stage */}
      <section className="relative bg-umber text-ivory py-10 sm:py-14 md:py-16 px-5 sm:px-7 md:px-10 lg:px-12 min-h-[65vh]">
        <div className="max-w-[1440px] mx-auto space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-champagne/15">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.22em] uppercase text-champagne">
                {activeGame === 'chess' && <Crown className="size-3.5" aria-hidden="true" />}
                {activeGame === 'velvet-four' && (
                  <Sparkles className="size-3.5" aria-hidden="true" />
                )}
                {activeGame === 'atelier-2048' && (
                  <Grid2x2 className="size-3.5" aria-hidden="true" />
                )}
                <span>{activeMeta.code}</span>
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-light text-ivory">
                {activeMeta.title}
              </h2>
              <p className="font-sans text-xs sm:text-sm text-ivory/75 max-w-2xl leading-relaxed">
                {activeMeta.subtitle}
              </p>
            </div>

            <span className="self-start md:self-auto px-3.5 py-1.5 rounded-full border border-champagne/25 bg-obsidian/65 font-mono text-[10px] tracking-[0.18em] uppercase text-champagne shrink-0">
              {activeMeta.modeNote}
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeGame}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{
                duration: prefersReducedMotion ? 0.12 : 0.28,
                ease: EASE_LUXURY,
              }}
            >
              {activeGame === 'chess' && <AtelierChessGame />}
              {activeGame === 'velvet-four' && <VelvetFourGame />}
              {activeGame === 'atelier-2048' && <Atelier2048Game />}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
};
