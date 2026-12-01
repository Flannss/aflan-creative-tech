import React from 'react';
import { Crown } from 'lucide-react';
import { AtelierChessGame } from '@/components/games/AtelierChessGame';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { TextReveal } from '@/components/motion/TextReveal';

export const GamesPage: React.FC = () => {
  return (
    <div className="w-full overflow-x-clip">
      {/* Dark Warm Obsidian Hero Band */}
      <section className="relative bg-obsidian text-ivory pt-24 sm:pt-28 md:pt-32 pb-10 sm:pb-12 md:pb-14 px-5 sm:px-7 md:px-10 lg:px-12 border-b border-brass/20">
        <div className="relative z-10 max-w-[1440px] mx-auto">
          <Reveal
            variant="up"
            className="flex flex-wrap items-center justify-between gap-4"
          >
            <span className="inline-flex items-center gap-2 text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] whitespace-nowrap font-medium text-champagne">
              <Crown className="size-4" aria-hidden="true" />
              ATELIER CHESS · SIGNATURE EDITION
            </span>
            <span className="text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] whitespace-nowrap font-medium text-taupe">
              VS AI · DUEL 2 PEMAIN
            </span>
          </Reveal>
          <HairlineRule tone="champagne" immediate className="mt-6" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 pt-8 lg:pt-10 items-end">
            <div className="lg:col-span-7">
              <TextReveal
                as="h1"
                immediate
                className="font-serif text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-light tracking-tight text-ivory/95"
                lines={[
                  <>Atelier Chess &amp;</>,
                  <>
                    <span className="italic text-champagne/90">Editorial Strategy</span>
                  </>,
                ]}
              />
            </div>

            <Reveal variant="up" delay={0.14} className="lg:col-span-5">
              <p className="font-sans text-sm md:text-base text-ivory/80 leading-relaxed">
                Catur interaktif berlogika TypeScript murni dalam estetika Champagne Ivory × Deep Burgundy Maroon, dengan animasi perpindahan bidak mulus, AI Normal &amp; Hard, serta duel lokal 2 pemain.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Main Playable Chess Arena Stage */}
      <section className="relative bg-umber text-ivory py-10 sm:py-12 md:py-16 px-4 sm:px-7 md:px-10 lg:px-12 min-h-[68vh]">
        <div className="max-w-[1440px] mx-auto">
          <AtelierChessGame />
        </div>
      </section>
    </div>
  );
};
