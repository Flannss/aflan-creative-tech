import { useEffect, useState } from 'react';

export interface ArcadeScoreState {
  points: number;
  wins: number;
  draws: number;
  streak: number;
  bestStreak: number;
}

export interface ArcadeScoreDelta {
  state: ArcadeScoreState;
  delta: number;
  multiplier: number;
}

const STORAGE_KEY = 'aflan_arcade_score_v1';
const SCORE_EVENT = 'aflan-arcade-score-updated';

const DEFAULT_STATE: ArcadeScoreState = {
  points: 0,
  wins: 0,
  draws: 0,
  streak: 0,
  bestStreak: 0,
};

let memoryFallback: ArcadeScoreState = { ...DEFAULT_STATE };

export function readArcadeScore(): ArcadeScoreState {
  if (typeof window === 'undefined') return { ...memoryFallback };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...memoryFallback };
    const parsed = JSON.parse(raw) as Partial<ArcadeScoreState>;
    const normalized: ArcadeScoreState = {
      points: typeof parsed.points === 'number' && Number.isFinite(parsed.points) ? parsed.points : 0,
      wins: typeof parsed.wins === 'number' && Number.isFinite(parsed.wins) ? parsed.wins : 0,
      draws: typeof parsed.draws === 'number' && Number.isFinite(parsed.draws) ? parsed.draws : 0,
      streak: typeof parsed.streak === 'number' && Number.isFinite(parsed.streak) ? parsed.streak : 0,
      bestStreak:
        typeof parsed.bestStreak === 'number' && Number.isFinite(parsed.bestStreak)
          ? parsed.bestStreak
          : 0,
    };
    memoryFallback = normalized;
    return normalized;
  } catch {
    return { ...memoryFallback };
  }
}

function writeArcadeScore(next: ArcadeScoreState): void {
  memoryFallback = next;
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota/privacy mode restrictions
  }
  window.dispatchEvent(new CustomEvent<ArcadeScoreState>(SCORE_EVENT, { detail: next }));
}

export function recordArcadeResult(
  outcome: 'win' | 'draw' | 'loss',
): ArcadeScoreDelta {
  const current = readArcadeScore();

  if (outcome === 'win') {
    const nextStreak = current.streak + 1;
    const multiplier = nextStreak >= 3 ? 2 : nextStreak === 2 ? 1.5 : 1;
    const delta = Math.round(100 * multiplier);
    const next: ArcadeScoreState = {
      points: current.points + delta,
      wins: current.wins + 1,
      draws: current.draws,
      streak: nextStreak,
      bestStreak: Math.max(current.bestStreak, nextStreak),
    };
    writeArcadeScore(next);
    return { state: next, delta, multiplier };
  }

  if (outcome === 'draw') {
    const delta = 40;
    const next: ArcadeScoreState = {
      ...current,
      points: current.points + delta,
      draws: current.draws + 1,
    };
    writeArcadeScore(next);
    return { state: next, delta, multiplier: 1 };
  }

  const next: ArcadeScoreState = {
    ...current,
    streak: 0,
  };
  writeArcadeScore(next);
  return { state: next, delta: 0, multiplier: 1 };
}

export function useArcadeScore(): ArcadeScoreState {
  const [score, setScore] = useState<ArcadeScoreState>(() => readArcadeScore());

  useEffect(() => {
    const handleUpdate = () => setScore(readArcadeScore());
    window.addEventListener(SCORE_EVENT, handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener(SCORE_EVENT, handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  return score;
}
