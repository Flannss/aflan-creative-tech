import React from 'react';
import { Crown } from 'lucide-react';
import { AtelierChessGame } from '@/components/games/AtelierChessGame';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { TextReveal } from '@/components/motion/TextReveal';

export const GamesPage: React.FC = () => {
  return (
    <div className="w-full overflow-x-clip">
      {/* Compact Warm Obsidian Studio Header (keeps 8x8 board above the fold) */}
      <section className="relative bg-obsidian text-ivory pt-22 sm:pt-24 md:pt-26 pb-5 sm:pb-6 px-4 sm:px-6 lg:px-8 border-b border-brass/20">
        <div className="relative z-10 max-w-[1360px] mx-auto">
          <Reveal
            variant="up"
            className="flex flex-wrap items-center justify-between gap-3"
          >
            <span className="inline-flex items-center gap-2 text-[10px] md:text-xs font-mono uppercase tracking-[0.16em] whitespace-nowrap font-medium text-champagne">
              <Crown className="size-3.5" aria-hidden="true" />
              ATELIER CHESS · STUDIO EDITION
            </span>
            <span className="text-[10px] md:text-xs font-mono uppercase tracking-[0.16em] whitespace-nowrap font-medium text-taupe">
              VS AI · DUEL 2 PEMAIN
            </span>
          </Reveal>
          <HairlineRule tone="champagne" immediate className="mt-4" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-8 pt-4 lg:pt-5 items-end">
            <div className="lg:col-span-7">
              <TextReveal
                as="h1"
                immediate
                className="font-serif text-2xl sm:text-3xl md:text-4xl leading-[1.08] font-light tracking-tight text-ivory/95"
                lines={[
                  <>
                    Atelier Chess —{' '}
                    <span className="italic text-champagne/90">Editorial Strategy</span>
                  </>,
                ]}
              />
            </div>

            <Reveal variant="up" delay={0.1} className="lg:col-span-5">
              <p className="font-sans text-xs sm:text-sm text-ivory/80 leading-relaxed">
                Meja catur Champagne Ivory × Deep Burgundy Maroon berlogika TypeScript murni dengan luncuran bidak 60fps, AI Normal &amp; Hard, serta Duel 2 Pemain.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Unified Full-Stage Chess Studio */}
      <section className="relative bg-umber text-ivory py-6 sm:py-8 lg:py-9 px-4 sm:px-6 lg:px-8 min-h-[72vh]">
        <div className="max-w-[1360px] mx-auto w-full">
          <AtelierChessGame />
        </div>
      </section>
    </div>
  );
};
