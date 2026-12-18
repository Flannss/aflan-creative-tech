import React, { useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type MotionValue,
} from 'framer-motion';
import { RotateCcw } from 'lucide-react';

type PhysicsPreset = 'magnetic' | 'wave' | 'gravity';

const PRESETS: ReadonlyArray<{ id: PhysicsPreset; label: string }> = [
  { id: 'magnetic', label: 'Magnetik' },
  { id: 'wave', label: 'Gelombang' },
  { id: 'gravity', label: 'Gravitasi Klik' },
];

const LETTER_SPRING = { stiffness: 240, damping: 16, mass: 0.42 } as const;

interface PhysicsLetterProps {
  char: string;
  index: number;
  registerNode: (el: HTMLSpanElement | null) => void;
  tx: MotionValue<number>;
  ty: MotionValue<number>;
  rot: MotionValue<number>;
  sc: MotionValue<number>;
  disableMotion: boolean;
}

const PhysicsLetter: React.FC<PhysicsLetterProps> = ({
  char,
  registerNode,
  tx,
  ty,
  rot,
  sc,
  disableMotion,
}) => {
  const sx = useSpring(tx, LETTER_SPRING);
  const sy = useSpring(ty, LETTER_SPRING);
  const sr = useSpring(rot, LETTER_SPRING);
  const ss = useSpring(sc, LETTER_SPRING);

  return (
    <motion.span
      ref={registerNode}
      style={disableMotion ? undefined : { x: sx, y: sy, rotate: sr, scale: ss }}
      className="inline-block font-masthead font-semibold uppercase select-none text-[#DFC8A6] will-change-transform px-[0.03em]"
    >
      {char === ' ' ? '\u00A0' : char}
    </motion.span>
  );
};

const MAX_LEN = 10;

/**
 * Exhibit 03 — Kinetic Type Physics Sandbox:
 * - Zero React re-renders during pointer move; updates per-letter `MotionValue`s smoothed by spring physics.
 * - Supports custom user word (default `AFLAN`) + 3 tactile physics presets (`Magnetik`, `Gelombang`, `Gravitasi Klik`).
 */
export const KineticTypeExhibit: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const disableMotion = Boolean(prefersReducedMotion);
  const [word, setWord] = useState('AFLAN');
  const [preset, setPreset] = useState<PhysicsPreset>('magnetic');

  const stageRef = useRef<HTMLDivElement | null>(null);
  const letterNodesRef = useRef<Array<HTMLSpanElement | null>>([]);
  const bounceTimerRef = useRef<number | null>(null);

  // Fixed pool of 10 motion values so hooks never change count when user edits the word
  const x0 = useMotionValue(0);
  const x1 = useMotionValue(0);
  const x2 = useMotionValue(0);
  const x3 = useMotionValue(0);
  const x4 = useMotionValue(0);
  const x5 = useMotionValue(0);
  const x6 = useMotionValue(0);
  const x7 = useMotionValue(0);
  const x8 = useMotionValue(0);
  const x9 = useMotionValue(0);

  const y0 = useMotionValue(0);
  const y1 = useMotionValue(0);
  const y2 = useMotionValue(0);
  const y3 = useMotionValue(0);
  const y4 = useMotionValue(0);
  const y5 = useMotionValue(0);
  const y6 = useMotionValue(0);
  const y7 = useMotionValue(0);
  const y8 = useMotionValue(0);
  const y9 = useMotionValue(0);

  const r0 = useMotionValue(0);
  const r1 = useMotionValue(0);
  const r2 = useMotionValue(0);
  const r3 = useMotionValue(0);
  const r4 = useMotionValue(0);
  const r5 = useMotionValue(0);
  const r6 = useMotionValue(0);
  const r7 = useMotionValue(0);
  const r8 = useMotionValue(0);
  const r9 = useMotionValue(0);

  const s0 = useMotionValue(1);
  const s1 = useMotionValue(1);
  const s2 = useMotionValue(1);
  const s3 = useMotionValue(1);
  const s4 = useMotionValue(1);
  const s5 = useMotionValue(1);
  const s6 = useMotionValue(1);
  const s7 = useMotionValue(1);
  const s8 = useMotionValue(1);
  const s9 = useMotionValue(1);

  const xs = [x0, x1, x2, x3, x4, x5, x6, x7, x8, x9];
  const ys = [y0, y1, y2, y3, y4, y5, y6, y7, y8, y9];
  const rs = [r0, r1, r2, r3, r4, r5, r6, r7, r8, r9];
  const ss = [s0, s1, s2, s3, s4, s5, s6, s7, s8, s9];

  const settleAll = () => {
    for (let i = 0; i < MAX_LEN; i += 1) {
      xs[i].set(0);
      ys[i].set(0);
      rs[i].set(0);
      ss[i].set(1);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disableMotion || preset === 'gravity') return;
    const stageRect = stageRef.current?.getBoundingClientRect();
    if (!stageRect) return;

    const chars = word.slice(0, MAX_LEN);
    for (let i = 0; i < chars.length; i += 1) {
      const node = letterNodesRef.current[i];
      if (!node) continue;
      const rect = node.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = cx - e.clientX;
      const dy = cy - e.clientY;
      const dist = Math.hypot(dx, dy);

      if (preset === 'magnetic') {
        const radius = 190;
        if (dist < radius && dist > 1) {
          const push = (1 - dist / radius) * 56;
          xs[i].set((dx / dist) * push);
          ys[i].set((dy / dist) * push);
          rs[i].set(((dx / dist) * push) * 0.34);
          ss[i].set(1 + (1 - dist / radius) * 0.14);
        } else {
          xs[i].set(0);
          ys[i].set(0);
          rs[i].set(0);
          ss[i].set(1);
        }
      } else if (preset === 'wave') {
        const normPos = (e.clientX - stageRect.left) / Math.max(1, stageRect.width);
        const phase = normPos * Math.PI * 2.4 - i * 0.75;
        const amp = Math.sin(phase);
        xs[i].set(0);
        ys[i].set(amp * 36);
        rs[i].set(amp * 8);
        ss[i].set(1 + Math.max(0, amp) * 0.14);
      }
    }
  };

  const triggerGravityBurst = () => {
    if (disableMotion) return;
    if (bounceTimerRef.current !== null) {
      window.clearTimeout(bounceTimerRef.current);
    }
    const len = Math.min(word.length, MAX_LEN);
    for (let i = 0; i < len; i += 1) {
      const spread = (i - (len - 1) / 2) * 24 + (Math.random() - 0.5) * 32;
      xs[i].set(spread);
      ys[i].set(58 + Math.random() * 52);
      rs[i].set((Math.random() - 0.5) * 44);
      ss[i].set(0.92 + Math.random() * 0.18);
    }
    bounceTimerRef.current = window.setTimeout(() => {
      settleAll();
      bounceTimerRef.current = null;
    }, 520);
  };

  const displayChars = (word.trim() ? word : 'AFLAN').slice(0, MAX_LEN).split('');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-full bg-[#211814] border border-[#453227] p-1">
            {PRESETS.map((item) => {
              const active = preset === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setPreset(item.id);
                    settleAll();
                  }}
                  aria-pressed={active}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-full font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#DFC8A6] text-[#211814] font-medium'
                      : 'text-[#EAE0D0]/78 hover:text-[#DFC8A6]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="kinetic-word-input">
            Ketik kata kustom
          </label>
          <input
            id="kinetic-word-input"
            type="text"
            maxLength={MAX_LEN}
            value={word}
            onChange={(e) => {
              setWord(e.target.value.toUpperCase());
              settleAll();
            }}
            placeholder="AFLAN"
            className="w-36 min-h-[40px] px-3.5 py-1.5 rounded-full bg-[#211814] border border-[#453227] focus:border-[#DFC8A6] focus:outline-none font-mono text-xs tracking-[0.2em] uppercase text-[#F6F1E9] text-center"
          />
          <button
            type="button"
            onClick={() => {
              setWord('AFLAN');
              settleAll();
            }}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full border border-[#453227] bg-[#211814] text-[#EAE0D0] hover:border-[#B08960] hover:text-[#DFC8A6] font-mono text-[10px] tracking-[0.15em] uppercase transition-colors cursor-pointer"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={settleAll}
        onClick={preset === 'gravity' ? triggerGravityBurst : undefined}
        className={`relative min-h-[340px] sm:min-h-[400px] rounded-2xl border border-[#453227] bg-[#211814] flex flex-col items-center justify-center p-6 sm:p-10 overflow-hidden select-none touch-none ${
          preset === 'gravity' ? 'cursor-pointer' : 'cursor-default'
        }`}
      >
        <div
          className="flex flex-wrap items-center justify-center leading-none"
          style={{ fontSize: 'clamp(3.25rem, 11vw, 7.6rem)' }}
        >
          {displayChars.map((char, idx) => (
            <PhysicsLetter
              key={idx}
              char={char}
              index={idx}
              registerNode={(el) => {
                letterNodesRef.current[idx] = el;
              }}
              tx={xs[idx]}
              ty={ys[idx]}
              rot={rs[idx]}
              sc={ss[idx]}
              disableMotion={disableMotion}
            />
          ))}
        </div>

        <p className="pointer-events-none absolute bottom-4 inset-x-4 text-center font-mono text-[10px] tracking-[0.18em] uppercase text-[#C2AA91]/75">
          {preset === 'gravity'
            ? 'Klik atau ketuk area kanvas untuk menjatuhkan huruf lalu memantul kembali'
            : 'Ketik kata apa saja (maks. 10 huruf), lalu gerakkan kursor melintasi huruf'}
        </p>
      </div>
    </div>
  );
};
