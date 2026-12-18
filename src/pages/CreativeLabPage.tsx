import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Copy, FlaskConical, Play, RotateCcw } from 'lucide-react';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { TextReveal } from '@/components/motion/TextReveal';
import { useToast } from '@/hooks/useToast';
import { copyTextSafely } from '@/utils/clipboard';
import { EASE_LUXURY } from '@/utils/motion';

type WorkbenchModuleId =
  | 'palette'
  | 'motion'
  | 'micro'
  | 'typography'
  | 'surface';

interface WorkbenchTab {
  id: WorkbenchModuleId;
  code: string;
  label: string;
  title: string;
  note: string;
}

const WORKBENCH_TABS: readonly WorkbenchTab[] = [
  {
    id: 'palette',
    code: '01',
    label: '10-Tone Palette',
    title: '10-Tone Palette & WCAG Contrast Lab',
    note: 'Cek rasio kontras WCAG 2.1 langsung antar 10 warna Warm Brown resmi sebelum dipakai di komponen.',
  },
  {
    id: 'motion',
    code: '02',
    label: '120 FPS Spring',
    title: '120 FPS Easing & Spring Lab',
    note: 'Bandingkan kurva cubic-bezier [0.22, 1, 0.36, 1] melawan spring physics murni di GPU transform.',
  },
  {
    id: 'micro',
    code: '03',
    label: 'Spotlight & Magnetic',
    title: 'Spotlight & Magnetic Micro-Interaction Lab',
    note: 'Uji sorot pointer --spot-x/--spot-y tanpa re-render React serta radius tarik tombol magnetik.',
  },
  {
    id: 'typography',
    code: '04',
    label: 'Fluid Type Scale',
    title: 'Responsive Typography Scale Lab',
    note: 'Simulasi skala clamp() Playfair/Cormorant, Plus Jakarta Sans, dan mono pada 375px, 768px, hingga 1280px.',
  },
  {
    id: 'surface',
    code: '05',
    label: 'Smoked Glass',
    title: 'Smoked Glass & Hairline Surface Lab',
    note: 'Bandingkan Smoked Champagne Glass satu lapis (blur <= 14px) melawan permukaan hairline Warm Walnut.',
  },
] as const;

interface WarmToneSwatch {
  name: string;
  cssVar: string;
  hex: string;
  role: string;
}

const TEN_TONES: readonly WarmToneSwatch[] = [
  { name: 'Warm Espresso', cssVar: '--tone-espresso', hex: '#211814', role: 'Primary Dark Canvas' },
  { name: 'Velvet Mocha', cssVar: '--tone-mocha', hex: '#2A1F1A', role: 'Secondary Dark Band' },
  { name: 'Warm Walnut', cssVar: '--tone-walnut', hex: '#33241C', role: 'Elevated Dark Card' },
  { name: 'Warm Chestnut', cssVar: '--tone-chestnut', hex: '#453227', role: 'Borders & Hover Lift' },
  { name: 'Warm Cognac', cssVar: '--tone-cognac', hex: '#654B39', role: 'Structural Dividers' },
  { name: 'Luxury Brown', cssVar: '--tone-luxury-brown', hex: '#8A6D4B', role: 'Editorial Bronze' },
  { name: 'Caramel Bronze', cssVar: '--tone-caramel', hex: '#B08960', role: 'Luminous Highlight' },
  { name: 'Champagne', cssVar: '--tone-champagne', hex: '#DFC8A6', role: 'Primary Dark Accent' },
  { name: 'Almond Cream', cssVar: '--tone-almond', hex: '#EAE0D0', role: 'Soft Light Band' },
  { name: 'Warm Ivory', cssVar: '--tone-ivory', hex: '#F6F1E9', role: 'Light Paper & Dark Ink' },
] as const;

function hexToRelativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const channels = [0, 2, 4].map((offset) => {
    const c = parseInt(clean.slice(offset, offset + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function computeContrastRatio(hexA: string, hexB: string): number {
  const lumA = hexToRelativeLuminance(hexA);
  const lumB = hexToRelativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

type ViewportPreset = '375px' | '768px' | '1280px';

/**
 * Clean 5-Module UI & Motion Atelier Workbench (`/lab`):
 * - Recruiter-ready interactive workbench unified under the 10-tone Warm Brown system.
 * - Features `Tab Bar Slide` (`layoutId`), live GPU previews, WCAG contrast calculator,
 *   and 1-click copyable CSS / Framer Motion snippets with Toast feedback.
 */
export const CreativeLabPage: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<WorkbenchModuleId>('palette');
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  // Module 1: 10-Tone Palette & Contrast
  const [bgIndex, setBgIndex] = useState(0); // #211814
  const [fgIndex, setFgIndex] = useState(7); // #DFC8A6

  // Module 2: 120 FPS Easing & Spring
  const [stiffness, setStiffness] = useState(180);
  const [damping, setDamping] = useState(22);
  const [motionToggle, setMotionToggle] = useState(false);

  // Module 3: Spotlight & Magnetic
  const [spotTone, setSpotTone] = useState<'dark' | 'light'>('dark');
  const [magneticPull, setMagneticPull] = useState(7);

  // Module 4: Typography Scale
  const [viewportPreset, setViewportPreset] = useState<ViewportPreset>('1280px');

  // Module 5: Smoked Glass & Hairline Surface
  const [glassBlur, setGlassBlur] = useState(12);
  const [glassOpacity, setGlassOpacity] = useState(72);

  const activeMeta =
    WORKBENCH_TABS.find((t) => t.id === activeTab) ?? WORKBENCH_TABS[0];

  const bgTone = TEN_TONES[bgIndex] ?? TEN_TONES[0];
  const fgTone = TEN_TONES[fgIndex] ?? TEN_TONES[7];
  const contrastRatio = useMemo(
    () => computeContrastRatio(bgTone.hex, fgTone.hex),
    [bgTone.hex, fgTone.hex],
  );
  const contrastGrade =
    contrastRatio >= 7
      ? 'AAA'
      : contrastRatio >= 4.5
        ? 'AA'
        : contrastRatio >= 3
          ? 'AA Large'
          : 'Rendah';

  const snippet = useMemo(() => {
    switch (activeTab) {
      case 'palette':
        return `/* 10-Tone Warm Brown Token Pair */\n.surface {\n  background-color: var(${bgTone.cssVar}); /* ${bgTone.hex} */\n  color: var(${fgTone.cssVar}); /* ${fgTone.hex} */\n  /* WCAG Contrast: ${contrastRatio.toFixed(2)}:1 (${contrastGrade}) */\n}`;
      case 'motion':
        return `// Editorial Bezier vs Spring (GPU transform only)\nexport const EASE_LUXURY = [0.22, 1, 0.36, 1] as const;\n\nexport const SPRING_CONFIG = {\n  type: 'spring',\n  stiffness: ${stiffness},\n  damping: ${damping},\n  mass: 0.4,\n} as const;`;
      case 'micro':
        return `// Zero-rerender pointer tracking + Magnetic CTA\n<SpotlightCard tone="${spotTone}">\n  <MagneticButton maxPull={${magneticPull}}>\n    <button type="button">Aksi Utama</button>\n  </MagneticButton>\n</SpotlightCard>`;
      case 'typography':
        return `/* Fluid Editorial Type Scale (${viewportPreset} preview) */\n.heading-display {\n  font-family: "Playfair Display", Georgia, serif;\n  font-size: clamp(1.75rem, 3.6vw, 3.25rem);\n  line-height: 1.12;\n}\n.body-copy {\n  font-family: "Plus Jakarta Sans", system-ui, sans-serif;\n  font-size: clamp(0.875rem, 1.1vw, 1rem);\n  line-height: 1.7;\n}`;
      case 'surface':
        return `/* Single-Layer Smoked Champagne Glass (0 nested blur) */\n.smoked-champagne-glass {\n  background: rgba(33, 24, 20, ${(glassOpacity / 100).toFixed(2)});\n  backdrop-filter: blur(${glassBlur}px) saturate(125%);\n  border: 1px solid rgba(223, 200, 166, 0.22);\n  box-shadow: inset 0 1px 0 rgba(246, 241, 233, 0.14);\n}`;
    }
  }, [
    activeTab,
    bgTone.cssVar,
    bgTone.hex,
    contrastGrade,
    contrastRatio,
    damping,
    fgTone.cssVar,
    fgTone.hex,
    glassBlur,
    glassOpacity,
    magneticPull,
    spotTone,
    stiffness,
    viewportPreset,
  ]);

  const handleCopySnippet = async (text = snippet, label = activeMeta.label) => {
    const ok = await copyTextSafely(text);
    if (ok) {
      setCopiedSnippet(true);
      showToast('Cuplikan Tersalin', label);
      window.setTimeout(() => setCopiedSnippet(false), 2200);
    } else {
      showToast('Salin Manual', label);
    }
  };

  return (
    <div className="w-full overflow-x-clip">
      {/* Compact Editorial Workbench Header */}
      <section className="relative bg-[#211814] text-[#F6F1E9] pt-28 sm:pt-32 md:pt-36 pb-8 sm:pb-10 px-5 sm:px-7 md:px-10 lg:px-12 border-b border-[#453227]">
        <div className="max-w-[1440px] mx-auto space-y-6">
          <Reveal variant="up" className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 font-mono text-[10px] sm:text-xs tracking-[0.2em] uppercase text-[#DFC8A6]">
              <FlaskConical className="size-3.5" aria-hidden="true" />
              UI &amp; MOTION WORKBENCH · 05 MODULES
            </span>
            <span className="font-mono text-[10px] sm:text-xs tracking-[0.18em] uppercase text-[#C2AA91]">
              120 FPS GPU · COPYABLE SPECS
            </span>
          </Reveal>

          <HairlineRule tone="champagne" immediate />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-end pt-1">
            <div className="lg:col-span-7">
              <TextReveal
                as="h1"
                immediate
                className="font-serif text-3xl sm:text-4xl md:text-5xl font-light tracking-tight leading-[1.08] text-[#F6F1E9]"
                lines={[
                  <>
                    Creative <span className="italic text-[#DFC8A6]">Engineering Lab</span>
                  </>,
                ]}
              />
            </div>
            <Reveal variant="up" delay={0.1} className="lg:col-span-5">
              <p className="font-sans text-sm sm:text-base text-[#EAE0D0]/82 leading-[1.7]">
                Lima modul interaktif untuk menguji langsung palet 10-tone, spring 120 FPS, spotlight hover, skala tipografi, dan permukaan kaca situs ini.
              </p>
            </Reveal>
          </div>

          {/* Sleek Tab Bar Slide (`layoutId`) */}
          <nav
            aria-label="Pilih modul Creative Lab"
            className="pt-2 flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-1"
          >
            {WORKBENCH_TABS.map((tab) => {
              const isActive = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative isolate shrink-0 inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full font-mono text-[11px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#211814] font-medium'
                      : 'text-[#EAE0D0]/78 hover:text-[#DFC8A6]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="lab-workbench-tab"
                      transition={{
                        type: 'spring',
                        stiffness: 360,
                        damping: 32,
                      }}
                      className="absolute inset-0 z-0 rounded-full bg-[#DFC8A6]"
                    />
                  )}
                  <span className="relative z-10 tabular-nums opacity-75">{tab.code}</span>
                  <span className="relative z-10 whitespace-nowrap">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </section>

      {/* Split Interactive Workbench Stage */}
      <section className="relative bg-[#2A1F1A] text-[#F6F1E9] py-10 sm:py-14 md:py-16 px-5 sm:px-7 md:px-10 lg:px-12 min-h-[68vh]">
        <div className="max-w-[1440px] mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: EASE_LUXURY }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start"
            >
              {/* LEFT (7 COLS): INTERACTIVE LIVE PREVIEW STAGE */}
              <div className="lg:col-span-7 rounded-2xl bg-[#33241C] border border-[#453227] p-5 sm:p-7 space-y-6 shadow-[0_20px_50px_rgba(12,8,6,0.34)]">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#453227]">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#DFC8A6]">
                      MODUL {activeMeta.code} · LIVE SANDBOX
                    </p>
                    <h2 className="font-serif text-2xl sm:text-3xl font-light text-[#F6F1E9] mt-0.5">
                      {activeMeta.title}
                    </h2>
                  </div>
                </div>

                {/* MODULE 01 — 10-TONE PALETTE & CONTRAST */}
                {activeTab === 'palette' && (
                  <div className="space-y-5">
                    <div
                      style={{ backgroundColor: bgTone.hex, color: fgTone.hex }}
                      className="rounded-xl border border-[#8A6D4B]/35 p-6 sm:p-8 space-y-3 transition-colors duration-300"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.2em] uppercase opacity-85">
                        <span>{bgTone.name} × {fgTone.name}</span>
                        <span className="tabular-nums">
                          WCAG {contrastRatio.toFixed(2)}:1 · {contrastGrade}
                        </span>
                      </div>
                      <p className="font-serif text-2xl sm:text-3xl font-light leading-snug">
                        Harmoni 10 nada coklat hangat tanpa abu-abu dingin.
                      </p>
                      <p className="font-sans text-xs sm:text-sm opacity-85">
                        Klik swatch di bawah untuk mengganti latar dan tinta atau salin langsung nilai HEX-nya.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#DFC8A6]">
                          Latar: {bgTone.hex}
                        </p>
                        <div className="grid grid-cols-5 gap-2">
                          {TEN_TONES.map((tone, idx) => (
                            <button
                              key={`bg-${tone.hex}`}
                              type="button"
                              onClick={() => setBgIndex(idx)}
                              title={`${tone.name} (${tone.hex})`}
                              aria-label={`Pilih latar ${tone.name} ${tone.hex}`}
                              style={{ backgroundColor: tone.hex }}
                              className={`h-10 rounded-lg border transition-transform cursor-pointer ${
                                bgIndex === idx
                                  ? 'border-[#DFC8A6] scale-105 ring-2 ring-[#DFC8A6]/45'
                                  : 'border-[#F6F1E9]/20 hover:scale-105'
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#DFC8A6]">
                          Teks: {fgTone.hex}
                        </p>
                        <div className="grid grid-cols-5 gap-2">
                          {TEN_TONES.map((tone, idx) => (
                            <button
                              key={`fg-${tone.hex}`}
                              type="button"
                              onClick={() => setFgIndex(idx)}
                              title={`${tone.name} (${tone.hex})`}
                              aria-label={`Pilih teks ${tone.name} ${tone.hex}`}
                              style={{ backgroundColor: tone.hex }}
                              className={`h-10 rounded-lg border transition-transform cursor-pointer ${
                                fgIndex === idx
                                  ? 'border-[#DFC8A6] scale-105 ring-2 ring-[#DFC8A6]/45'
                                  : 'border-[#F6F1E9]/20 hover:scale-105'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleCopySnippet(bgTone.hex, `HEX ${bgTone.hex}`)}
                        className="min-h-[40px] px-3.5 py-1.5 rounded-full border border-[#DFC8A6]/30 bg-[#211814]/70 font-mono text-[10px] tracking-[0.15em] uppercase text-[#DFC8A6] hover:border-[#DFC8A6] cursor-pointer"
                      >
                        Salin {bgTone.hex}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopySnippet(`var(${bgTone.cssVar})`, bgTone.cssVar)}
                        className="min-h-[40px] px-3.5 py-1.5 rounded-full border border-[#DFC8A6]/30 bg-[#211814]/70 font-mono text-[10px] tracking-[0.15em] uppercase text-[#EAE0D0] hover:border-[#DFC8A6] cursor-pointer"
                      >
                        Salin var({bgTone.cssVar})
                      </button>
                    </div>
                  </div>
                )}

                {/* MODULE 02 — 120 FPS EASING & SPRING */}
                {activeTab === 'motion' && (
                  <div className="space-y-6">
                    <div className="space-y-4 rounded-xl bg-[#211814] border border-[#453227] p-5">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] uppercase text-[#C2AA91]">
                          <span>Editorial Bezier · [0.22, 1, 0.36, 1]</span>
                          <span>460ms</span>
                        </div>
                        <div className="h-12 rounded-lg bg-[#2A1F1A] border border-[#453227] p-1.5 flex items-center">
                          <motion.div
                            animate={{ x: motionToggle ? '220%' : '0%' }}
                            transition={{ duration: 0.46, ease: EASE_LUXURY }}
                            className="w-[30%] h-full rounded-md bg-linear-to-r from-[#DFC8A6] to-[#B08960] will-change-transform"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] uppercase text-[#DFC8A6] tabular-nums">
                          <span>Spring Physics · GPU Transform</span>
                          <span>k={stiffness} · c={damping}</span>
                        </div>
                        <div className="h-12 rounded-lg bg-[#2A1F1A] border border-[#453227] p-1.5 flex items-center">
                          <motion.div
                            animate={{ x: motionToggle ? '220%' : '0%' }}
                            transition={{
                              type: 'spring',
                              stiffness,
                              damping,
                              mass: 0.4,
                            }}
                            className="w-[30%] h-full rounded-md bg-[#F6F1E9] border border-[#DFC8A6] will-change-transform"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="space-y-1.5 block">
                        <span className="flex justify-between font-mono text-[10px] tracking-[0.16em] uppercase text-[#EAE0D0] tabular-nums">
                          <span>Stiffness</span>
                          <span className="text-[#DFC8A6]">{stiffness}</span>
                        </span>
                        <input
                          type="range"
                          min={80}
                          max={420}
                          step={10}
                          value={stiffness}
                          onChange={(e) => setStiffness(Number(e.target.value))}
                          className="w-full accent-[#DFC8A6] cursor-pointer"
                        />
                      </label>

                      <label className="space-y-1.5 block">
                        <span className="flex justify-between font-mono text-[10px] tracking-[0.16em] uppercase text-[#EAE0D0] tabular-nums">
                          <span>Damping</span>
                          <span className="text-[#DFC8A6]">{damping}</span>
                        </span>
                        <input
                          type="range"
                          min={12}
                          max={42}
                          step={1}
                          value={damping}
                          onChange={(e) => setDamping(Number(e.target.value))}
                          className="w-full accent-[#DFC8A6] cursor-pointer"
                        />
                      </label>
                    </div>

                    <button
                      type="button"
                      onClick={() => setMotionToggle((prev) => !prev)}
                      className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#DFC8A6] text-[#211814] font-mono text-[11px] tracking-[0.16em] uppercase font-medium hover:bg-[#F6F1E9] active:scale-[0.98] transition-all cursor-pointer"
                    >
                      {motionToggle ? (
                        <RotateCcw className="size-3.5" aria-hidden="true" />
                      ) : (
                        <Play className="size-3.5" aria-hidden="true" />
                      )}
                      <span>{motionToggle ? 'Kembalikan Posisi' : 'Jalankan Uji Gerak'}</span>
                    </button>
                  </div>
                )}

                {/* MODULE 03 — SPOTLIGHT & MAGNETIC */}
                {activeTab === 'micro' && (
                  <div className="space-y-5">
                    <SpotlightCard
                      tone={spotTone}
                      className={`rounded-2xl border p-8 sm:p-10 text-center space-y-5 transition-colors duration-300 ${
                        spotTone === 'dark'
                          ? 'bg-[#211814] border-[#453227] text-[#F6F1E9]'
                          : 'bg-[#F6F1E9] border-[#8A6D4B]/30 text-[#211814]'
                      }`}
                    >
                      <p className="relative z-10 font-mono text-[10px] tracking-[0.2em] uppercase opacity-75">
                        GERAKKAN KURSOR DI AREA INI (0 REACT RE-RENDER)
                      </p>
                      <h3 className="relative z-10 font-serif text-2xl sm:text-3xl font-light">
                        Kilau Pointer &amp; Tarikan Magnetik
                      </h3>
                      <div className="relative z-10 pt-1">
                        <MagneticButton maxPull={magneticPull}>
                          <button
                            type="button"
                            onClick={() =>
                              showToast('Magnetic Trigger', `Radius tarik aktif ${magneticPull}px`)
                            }
                            className={`min-h-[46px] px-6 py-3 rounded-full font-mono text-[11px] tracking-[0.16em] uppercase font-medium transition-colors cursor-pointer ${
                              spotTone === 'dark'
                                ? 'bg-[#DFC8A6] text-[#211814] hover:bg-[#F6F1E9]'
                                : 'bg-[#211814] text-[#F6F1E9] hover:bg-[#33241C]'
                            }`}
                          >
                            Arahkan &amp; Klik ({magneticPull}px)
                          </button>
                        </MagneticButton>
                      </div>
                    </SpotlightCard>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                      <div className="flex items-center gap-2">
                        {(['dark', 'light'] as const).map((tone) => (
                          <button
                            key={tone}
                            type="button"
                            onClick={() => setSpotTone(tone)}
                            className={`min-h-[42px] px-4 py-2 rounded-full border font-mono text-[10px] tracking-[0.16em] uppercase cursor-pointer transition-colors ${
                              spotTone === tone
                                ? 'bg-[#DFC8A6] text-[#211814] border-[#DFC8A6] font-medium'
                                : 'bg-[#211814]/70 text-[#EAE0D0] border-[#453227] hover:border-[#B08960]'
                            }`}
                          >
                            Mode {tone === 'dark' ? 'Gelap' : 'Terang'}
                          </button>
                        ))}
                      </div>

                      <label className="space-y-1.5 block">
                        <span className="flex justify-between font-mono text-[10px] tracking-[0.16em] uppercase text-[#EAE0D0] tabular-nums">
                          <span>Magnetic Pull</span>
                          <span className="text-[#DFC8A6]">{magneticPull}px</span>
                        </span>
                        <input
                          type="range"
                          min={2}
                          max={14}
                          step={1}
                          value={magneticPull}
                          onChange={(e) => setMagneticPull(Number(e.target.value))}
                          className="w-full accent-[#DFC8A6] cursor-pointer"
                        />
                      </label>
                    </div>
                  </div>
                )}

                {/* MODULE 04 — RESPONSIVE TYPOGRAPHY SCALE */}
                {activeTab === 'typography' && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center gap-2">
                      {(['375px', '768px', '1280px'] as const).map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setViewportPreset(preset)}
                          className={`min-h-[42px] px-4 py-2 rounded-full border font-mono text-[10px] tracking-[0.16em] uppercase tabular-nums cursor-pointer transition-colors ${
                            viewportPreset === preset
                              ? 'bg-[#DFC8A6] text-[#211814] border-[#DFC8A6] font-medium'
                              : 'bg-[#211814]/70 text-[#EAE0D0] border-[#453227] hover:border-[#B08960]'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>

                    <div className="rounded-xl bg-[#F6F1E9] text-[#211814] border border-[#8A6D4B]/30 p-5 sm:p-7 overflow-x-auto">
                      <div
                        style={{
                          maxWidth:
                            viewportPreset === '375px'
                              ? '335px'
                              : viewportPreset === '768px'
                                ? '540px'
                                : '100%',
                        }}
                        className="mx-auto space-y-3 border-l-2 border-[#8A6D4B]/45 pl-4 transition-all duration-300"
                      >
                        <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#654B39] tabular-nums">
                          SPECIMEN · SIMULASI {viewportPreset}
                        </p>
                        <h3
                          className="font-serif font-light leading-[1.12] text-[#211814]"
                          style={{
                            fontSize:
                              viewportPreset === '375px'
                                ? '1.75rem'
                                : viewportPreset === '768px'
                                  ? '2.35rem'
                                  : '3rem',
                          }}
                        >
                          Tipografi editorial yang nyaman dibaca lintas layar.
                        </h3>
                        <p
                          className="font-sans text-[#33241C]/86 leading-[1.7]"
                          style={{
                            fontSize: viewportPreset === '375px' ? '0.875rem' : '0.96rem',
                          }}
                        >
                          Playfair Display &amp; Cormorant Garamond untuk tajuk berkarakter, Plus Jakarta Sans untuk isi, serta IBM Plex Mono untuk indeks tabular.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* MODULE 05 — SMOKED GLASS & HAIRLINE SURFACE */}
                {activeTab === 'surface' && (
                  <div className="space-y-5">
                    <div
                      style={{
                        background:
                          'radial-gradient(circle at 22% 28%, rgba(223,200,166,0.34), transparent 46%), radial-gradient(circle at 78% 70%, rgba(176,137,96,0.28), transparent 48%), #211814',
                      }}
                      className="rounded-xl border border-[#453227] p-5 sm:p-7 grid grid-cols-1 sm:grid-cols-2 gap-4"
                    >
                      {/* Single-Layer Smoked Champagne Glass */}
                      <div
                        style={{
                          backgroundColor: `rgba(33, 24, 20, ${glassOpacity / 100})`,
                          backdropFilter: `blur(${glassBlur}px) saturate(125%)`,
                          WebkitBackdropFilter: `blur(${glassBlur}px) saturate(125%)`,
                        }}
                        className="rounded-xl border border-[#DFC8A6]/24 p-5 space-y-2 shadow-[inset_0_1px_0_rgba(246,241,233,0.14)]"
                      >
                        <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#DFC8A6] tabular-nums">
                          SMOKED GLASS · {glassBlur}PX
                        </p>
                        <h3 className="font-serif text-xl font-light text-[#F6F1E9]">
                          Satu Lapis Tanpa Nested Blur
                        </h3>
                        <p className="font-sans text-xs text-[#EAE0D0]/82 leading-relaxed">
                          Opasitas {glassOpacity}% menjaga teks tetap kontras sambil meredam latar secara halus.
                        </p>
                      </div>

                      {/* Hairline Solid Warm Walnut Comparison */}
                      <div className="rounded-xl bg-[#33241C] border border-[#B08960]/35 p-5 space-y-2">
                        <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#B08960]">
                          HAIRLINE SURFACE
                        </p>
                        <h3 className="font-serif text-xl font-light text-[#F6F1E9]">
                          Warm Walnut Solid
                        </h3>
                        <p className="font-sans text-xs text-[#EAE0D0]/82 leading-relaxed">
                          Permukaan solid berbatas garis tipis untuk kartu konten panjang agar tetap ringan di 120 FPS.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="space-y-1.5 block">
                        <span className="flex justify-between font-mono text-[10px] tracking-[0.16em] uppercase text-[#EAE0D0] tabular-nums">
                          <span>Blur Radius (&lt;= 14px)</span>
                          <span className="text-[#DFC8A6]">{glassBlur}px</span>
                        </span>
                        <input
                          type="range"
                          min={4}
                          max={14}
                          step={1}
                          value={glassBlur}
                          onChange={(e) => setGlassBlur(Number(e.target.value))}
                          className="w-full accent-[#DFC8A6] cursor-pointer"
                        />
                      </label>

                      <label className="space-y-1.5 block">
                        <span className="flex justify-between font-mono text-[10px] tracking-[0.16em] uppercase text-[#EAE0D0] tabular-nums">
                          <span>Glass Opacity</span>
                          <span className="text-[#DFC8A6]">{glassOpacity}%</span>
                        </span>
                        <input
                          type="range"
                          min={45}
                          max={90}
                          step={1}
                          value={glassOpacity}
                          onChange={(e) => setGlassOpacity(Number(e.target.value))}
                          className="w-full accent-[#DFC8A6] cursor-pointer"
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>

              {/* RIGHT (5 COLS): ENGINEERING NOTE + COPYABLE CSS / FRAMER SNIPPET */}
              <aside className="lg:col-span-5 rounded-2xl bg-[#211814] border border-[#453227] p-5 sm:p-7 space-y-5">
                <div className="space-y-2 pb-4 border-b border-[#453227]">
                  <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#DFC8A6]">
                    CATATAN REKAYASA
                  </p>
                  <p className="font-sans text-sm text-[#EAE0D0]/86 leading-[1.7]">
                    {activeMeta.note}
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#C2AA91]">
                      CUPLIKAN SIAP SALIN
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopySnippet()}
                      data-cursor="copy"
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#DFC8A6] text-[#211814] font-mono text-[10px] tracking-[0.15em] uppercase font-medium hover:bg-[#F6F1E9] active:scale-[0.97] transition-all cursor-pointer"
                    >
                      {copiedSnippet ? (
                        <>
                          <Check className="size-3.5" aria-hidden="true" />
                          <span>Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="size-3.5" aria-hidden="true" />
                          <span>Salin Kode</span>
                        </>
                      )}
                    </button>
                  </div>

                  <pre className="rounded-xl bg-[#1A120E] border border-[#453227] p-4 overflow-x-auto font-mono text-xs leading-relaxed text-[#DFC8A6]/92">
                    <code>{snippet}</code>
                  </pre>
                </div>
              </aside>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
};
