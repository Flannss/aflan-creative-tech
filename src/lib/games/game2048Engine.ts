export type SwipeDirection = 'up' | 'down' | 'left' | 'right';

export interface Game2048Snapshot {
  board: number[][];
  score: number;
}

export interface Game2048State {
  board: number[][];
  score: number;
  bestScore: number;
  won: boolean;
  hasAcknowledgedWin: boolean;
  over: boolean;
  mergedPositions: boolean[][];
  previousSnapshot: Game2048Snapshot | null;
}

const BEST_SCORE_STORAGE_KEY = 'aflan-atelier-2048-best';
export const GRID_SIZE_2048 = 4;

export function readStored2048Best(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_STORAGE_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function writeStored2048Best(score: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BEST_SCORE_STORAGE_KEY, String(score));
  } catch {
    // Ignore restricted storage mode
  }
}

function emptyBoard2048(): number[][] {
  return Array.from({ length: GRID_SIZE_2048 }, () =>
    Array.from({ length: GRID_SIZE_2048 }, () => 0),
  );
}

function emptyMergedMask(): boolean[][] {
  return Array.from({ length: GRID_SIZE_2048 }, () =>
    Array.from({ length: GRID_SIZE_2048 }, () => false),
  );
}

function clone2048Board(board: number[][]): number[][] {
  return board.map((row) => [...row]);
}

function spawnRandomTile(board: number[][]): boolean {
  const emptyCells: Array<[number, number]> = [];
  for (let r = 0; r < GRID_SIZE_2048; r += 1) {
    for (let c = 0; c < GRID_SIZE_2048; c += 1) {
      if (board[r][c] === 0) emptyCells.push([r, c]);
    }
  }
  if (emptyCells.length === 0) return false;
  const [r, c] = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  board[r][c] = Math.random() < 0.9 ? 2 : 4;
  return true;
}

export function canMove2048(board: number[][]): boolean {
  for (let r = 0; r < GRID_SIZE_2048; r += 1) {
    for (let c = 0; c < GRID_SIZE_2048; c += 1) {
      const val = board[r][c];
      if (val === 0) return true;
      if (r + 1 < GRID_SIZE_2048 && board[r + 1][c] === val) return true;
      if (c + 1 < GRID_SIZE_2048 && board[r][c + 1] === val) return true;
    }
  }
  return false;
}

export function createInitial2048State(bestScore = readStored2048Best()): Game2048State {
  const board = emptyBoard2048();
  spawnRandomTile(board);
  spawnRandomTile(board);

  return {
    board,
    score: 0,
    bestScore,
    won: false,
    hasAcknowledgedWin: false,
    over: false,
    mergedPositions: emptyMergedMask(),
    previousSnapshot: null,
  };
}

function slideLineLeft(line: number[]): {
  result: number[];
  gained: number;
  mergedIndices: boolean[];
} {
  const nonZero = line.filter((n) => n !== 0);
  const result: number[] = [];
  const mergedIndices: boolean[] = Array(GRID_SIZE_2048).fill(false);
  let gained = 0;

  let i = 0;
  while (i < nonZero.length) {
    if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
      const mergedValue = nonZero[i] * 2;
      const targetIdx = result.length;
      result.push(mergedValue);
      mergedIndices[targetIdx] = true;
      gained += mergedValue;
      i += 2;
    } else {
      result.push(nonZero[i]);
      i += 1;
    }
  }

  while (result.length < GRID_SIZE_2048) {
    result.push(0);
  }

  return { result, gained, mergedIndices };
}

export function slide2048(
  state: Game2048State,
  direction: SwipeDirection,
): Game2048State {
  if (state.over) return state;

  const nextBoard = emptyBoard2048();
  const mergedMask = emptyMergedMask();
  let gained = 0;
  let moved = false;

  for (let i = 0; i < GRID_SIZE_2048; i += 1) {
    const extracted: number[] = [];
    for (let j = 0; j < GRID_SIZE_2048; j += 1) {
      if (direction === 'left') extracted.push(state.board[i][j]);
      else if (direction === 'right') extracted.push(state.board[i][GRID_SIZE_2048 - 1 - j]);
      else if (direction === 'up') extracted.push(state.board[j][i]);
      else extracted.push(state.board[GRID_SIZE_2048 - 1 - j][i]);
    }

    const { result, gained: lineGain, mergedIndices } = slideLineLeft(extracted);
    gained += lineGain;

    for (let j = 0; j < GRID_SIZE_2048; j += 1) {
      if (result[j] !== extracted[j]) moved = true;
      if (direction === 'left') {
        nextBoard[i][j] = result[j];
        mergedMask[i][j] = mergedIndices[j];
      } else if (direction === 'right') {
        nextBoard[i][GRID_SIZE_2048 - 1 - j] = result[j];
        mergedMask[i][GRID_SIZE_2048 - 1 - j] = mergedIndices[j];
      } else if (direction === 'up') {
        nextBoard[j][i] = result[j];
        mergedMask[j][i] = mergedIndices[j];
      } else {
        nextBoard[GRID_SIZE_2048 - 1 - j][i] = result[j];
        mergedMask[GRID_SIZE_2048 - 1 - j][i] = mergedIndices[j];
      }
    }
  }

  if (!moved) return state;

  spawnRandomTile(nextBoard);
  const nextScore = state.score + gained;
  const nextBest = Math.max(state.bestScore, nextScore);
  if (nextBest > state.bestScore) {
    writeStored2048Best(nextBest);
  }

  let reached2048 = state.won;
  if (!reached2048) {
    for (let r = 0; r < GRID_SIZE_2048; r += 1) {
      for (let c = 0; c < GRID_SIZE_2048; c += 1) {
        if (nextBoard[r][c] >= 2048) {
          reached2048 = true;
          break;
        }
      }
    }
  }

  return {
    board: nextBoard,
    score: nextScore,
    bestScore: nextBest,
    won: reached2048,
    hasAcknowledgedWin: state.hasAcknowledgedWin,
    over: !canMove2048(nextBoard),
    mergedPositions: mergedMask,
    previousSnapshot: {
      board: clone2048Board(state.board),
      score: state.score,
    },
  };
}

export function undo2048Move(state: Game2048State): Game2048State {
  if (!state.previousSnapshot) return state;
  return {
    ...state,
    board: clone2048Board(state.previousSnapshot.board),
    score: state.previousSnapshot.score,
    over: false,
    mergedPositions: emptyMergedMask(),
    previousSnapshot: null,
  };
}
