export type QuadraPlayer = 'p1' | 'p2';
export type QuadraCell = QuadraPlayer | null;
export type QuadraQuadrant = 0 | 1 | 2 | 3; // 0: TL, 1: TR, 2: BL, 3: BR
export type QuadraDirection = 'cw' | 'ccw';
export type QuadraAIDifficulty = 'normal' | 'hard';
export type QuadraStep = 'place' | 'rotate';

export interface QuadraCoord {
  r: number;
  c: number;
}

export interface QuadraTurnAction {
  row: number;
  col: number;
  quadrant: QuadraQuadrant;
  direction: QuadraDirection;
}

export interface QuadraState {
  board: QuadraCell[][];
  turn: QuadraPlayer;
  step: QuadraStep;
  winner: QuadraPlayer | 'draw' | null;
  winningCells: QuadraCoord[];
  lastPlaced: QuadraCoord | null;
  lastRotation: { quadrant: QuadraQuadrant; direction: QuadraDirection } | null;
  moveCount: number;
}

export const QUADRA_SIZE = 6;

const QUADRANT_ORIGINS: Record<QuadraQuadrant, { r0: number; c0: number }> = {
  0: { r0: 0, c0: 0 },
  1: { r0: 0, c0: 3 },
  2: { r0: 3, c0: 0 },
  3: { r0: 3, c0: 3 },
};

const LINE_DIRS: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
];

export function oppositeQuadraPlayer(player: QuadraPlayer): QuadraPlayer {
  return player === 'p1' ? 'p2' : 'p1';
}

export function createEmptyQuadraBoard(): QuadraCell[][] {
  return Array.from({ length: QUADRA_SIZE }, () =>
    Array.from({ length: QUADRA_SIZE }, () => null),
  );
}

export function cloneQuadraBoard(board: QuadraCell[][]): QuadraCell[][] {
  return board.map((row) => [...row]);
}

export function createInitialQuadraState(): QuadraState {
  return {
    board: createEmptyQuadraBoard(),
    turn: 'p1',
    step: 'place',
    winner: null,
    winningCells: [],
    lastPlaced: null,
    lastRotation: null,
    moveCount: 0,
  };
}

export function rotateBoardQuadrant(
  board: QuadraCell[][],
  quadrant: QuadraQuadrant,
  direction: QuadraDirection,
): QuadraCell[][] {
  const next = cloneQuadraBoard(board);
  const { r0, c0 } = QUADRANT_ORIGINS[quadrant];

  for (let dr = 0; dr < 3; dr += 1) {
    for (let dc = 0; dc < 3; dc += 1) {
      const val = board[r0 + dr][c0 + dc];
      if (direction === 'cw') {
        next[r0 + dc][c0 + (2 - dr)] = val;
      } else {
        next[r0 + (2 - dc)][c0 + dr] = val;
      }
    }
  }
  return next;
}

function findPlayerFiveLine(
  board: QuadraCell[][],
  player: QuadraPlayer,
): QuadraCoord[] | null {
  for (let r = 0; r < QUADRA_SIZE; r += 1) {
    for (let c = 0; c < QUADRA_SIZE; c += 1) {
      if (board[r][c] !== player) continue;
      for (const [dr, dc] of LINE_DIRS) {
        const line: QuadraCoord[] = [{ r, c }];
        for (let step = 1; step < 5; step += 1) {
          const nr = r + dr * step;
          const nc = c + dc * step;
          if (
            nr < 0 ||
            nr >= QUADRA_SIZE ||
            nc < 0 ||
            nc >= QUADRA_SIZE ||
            board[nr][nc] !== player
          ) {
            break;
          }
          line.push({ r: nr, c: nc });
        }
        if (line.length === 5) return line;
      }
    }
  }
  return null;
}

function isBoardFull(board: QuadraCell[][]): boolean {
  for (let r = 0; r < QUADRA_SIZE; r += 1) {
    for (let c = 0; c < QUADRA_SIZE; c += 1) {
      if (board[r][c] === null) return false;
    }
  }
  return true;
}

export function evaluateQuadraOutcome(board: QuadraCell[][]): {
  winner: QuadraPlayer | 'draw' | null;
  winningCells: QuadraCoord[];
} {
  const p1Line = findPlayerFiveLine(board, 'p1');
  const p2Line = findPlayerFiveLine(board, 'p2');

  if (p1Line && p2Line) {
    return { winner: 'draw', winningCells: [...p1Line, ...p2Line] };
  }
  if (p1Line) {
    return { winner: 'p1', winningCells: p1Line };
  }
  if (p2Line) {
    return { winner: 'p2', winningCells: p2Line };
  }
  if (isBoardFull(board)) {
    return { winner: 'draw', winningCells: [] };
  }
  return { winner: null, winningCells: [] };
}

/**
 * Step 1 of a turn: place 1 sculpted orb on any empty cell.
 * If placement immediately produces 5-in-a-row, the game ends cleanly;
 * otherwise transitions to Step 2 (`rotate`).
 */
export function applyQuadraPlacement(
  state: QuadraState,
  row: number,
  col: number,
): QuadraState | null {
  if (state.winner !== null || state.step !== 'place') return null;
  if (row < 0 || row >= QUADRA_SIZE || col < 0 || col >= QUADRA_SIZE) return null;
  if (state.board[row][col] !== null) return null;

  const nextBoard = cloneQuadraBoard(state.board);
  nextBoard[row][col] = state.turn;

  const outcome = evaluateQuadraOutcome(nextBoard);
  if (outcome.winner !== null) {
    return {
      ...state,
      board: nextBoard,
      winner: outcome.winner,
      winningCells: outcome.winningCells,
      lastPlaced: { r: row, c: col },
      moveCount: state.moveCount + 1,
    };
  }

  return {
    ...state,
    board: nextBoard,
    step: 'rotate',
    lastPlaced: { r: row, c: col },
  };
}

/**
 * Step 2 of a turn: rotate any 3x3 quadrant 90 degrees CW or CCW and pass turn.
 */
export function applyQuadraRotation(
  state: QuadraState,
  quadrant: QuadraQuadrant,
  direction: QuadraDirection,
): QuadraState | null {
  if (state.winner !== null || state.step !== 'rotate') return null;

  const rotatedBoard = rotateBoardQuadrant(state.board, quadrant, direction);
  const outcome = evaluateQuadraOutcome(rotatedBoard);

  return {
    board: rotatedBoard,
    turn: outcome.winner ? state.turn : oppositeQuadraPlayer(state.turn),
    step: 'place',
    winner: outcome.winner,
    winningCells: outcome.winningCells,
    lastPlaced: state.lastPlaced,
    lastRotation: { quadrant, direction },
    moveCount: state.moveCount + 1,
  };
}

/**
 * Atomic complete turn application used by AI & Online 1v1 sync.
 */
export function applyQuadraTurn(
  state: QuadraState,
  action: QuadraTurnAction,
): QuadraState | null {
  const placed = applyQuadraPlacement(state, action.row, action.col);
  if (!placed) return null;
  if (placed.winner !== null) return placed;
  return applyQuadraRotation(placed, action.quadrant, action.direction);
}

const ALL_FIVE_WINDOWS: QuadraCoord[][] = (() => {
  const windows: QuadraCoord[][] = [];
  for (let r = 0; r < QUADRA_SIZE; r += 1) {
    for (let c = 0; c < QUADRA_SIZE; c += 1) {
      for (const [dr, dc] of LINE_DIRS) {
        const endR = r + dr * 4;
        const endC = c + dc * 4;
        if (endR < 0 || endR >= QUADRA_SIZE || endC < 0 || endC >= QUADRA_SIZE) {
          continue;
        }
        const cells: QuadraCoord[] = [];
        for (let k = 0; k < 5; k += 1) {
          cells.push({ r: r + dr * k, c: c + dc * k });
        }
        windows.push(cells);
      }
    }
  }
  return windows;
})();

const QUADRANT_CENTERS: ReadonlyArray<readonly [number, number]> = [
  [1, 1],
  [1, 4],
  [4, 1],
  [4, 4],
];

function scoreQuadraBoard(board: QuadraCell[][], ai: QuadraPlayer): number {
  const opp = oppositeQuadraPlayer(ai);
  let score = 0;

  for (const win of ALL_FIVE_WINDOWS) {
    let aiCount = 0;
    let oppCount = 0;
    for (const cell of win) {
      const v = board[cell.r][cell.c];
      if (v === ai) aiCount += 1;
      else if (v === opp) oppCount += 1;
    }

    if (aiCount > 0 && oppCount > 0) continue;
    if (aiCount === 5) return 100_000;
    if (oppCount === 5) return -100_000;
    if (aiCount === 4) score += 2_200;
    else if (aiCount === 3) score += 160;
    else if (aiCount === 2) score += 22;
    else if (aiCount === 1) score += 3;

    if (oppCount === 4) score -= 3_100;
    else if (oppCount === 3) score -= 240;
    else if (oppCount === 2) score -= 28;
  }

  for (const [r, c] of QUADRANT_CENTERS) {
    if (board[r][c] === ai) score += 18;
    else if (board[r][c] === opp) score -= 18;
  }

  return score;
}

/**
 * Tactical AI for Atelier Quadra (`Normal` & `Hard`):
 * - Evaluates immediate winning placements/twists and blocks 4-in-a-row threats.
 */
export function chooseQuadraAIMove(
  state: QuadraState,
  difficulty: QuadraAIDifficulty,
): QuadraTurnAction | null {
  if (state.winner !== null || state.step !== 'place') return null;

  const ai = state.turn;
  const emptyCells: QuadraCoord[] = [];
  for (let r = 0; r < QUADRA_SIZE; r += 1) {
    for (let c = 0; c < QUADRA_SIZE; c += 1) {
      if (state.board[r][c] === null) emptyCells.push({ r, c });
    }
  }
  if (emptyCells.length === 0) return null;

  // Opening heuristic: prioritize quadrant centers on early turns
  if (state.moveCount <= 1) {
    const openCenters = QUADRANT_CENTERS.filter(([r, c]) => state.board[r][c] === null);
    if (openCenters.length > 0) {
      const [row, col] = openCenters[Math.floor(Math.random() * openCenters.length)];
      return { row, col, quadrant: 0, direction: 'cw' };
    }
  }

  const quadrants: readonly QuadraQuadrant[] = [0, 1, 2, 3];
  const directions: readonly QuadraDirection[] = ['cw', 'ccw'];

  // Candidate pruning on large empty boards for ultra-fast responsiveness
  let candidates = emptyCells;
  if (difficulty === 'normal' && emptyCells.length > 14) {
    candidates = emptyCells
      .slice()
      .sort(() => Math.random() - 0.5)
      .slice(0, 14);
  }

  let bestScore = -Infinity;
  let bestAction: QuadraTurnAction = {
    row: candidates[0].r,
    col: candidates[0].c,
    quadrant: 0,
    direction: 'cw',
  };

  for (const cell of candidates) {
    const placed = cloneQuadraBoard(state.board);
    placed[cell.r][cell.c] = ai;

    // Immediate win before rotation
    if (findPlayerFiveLine(placed, ai)) {
      return { row: cell.r, col: cell.c, quadrant: 0, direction: 'cw' };
    }

    for (const q of quadrants) {
      for (const dir of directions) {
        const rotated = rotateBoardQuadrant(placed, q, dir);
        let evalScore = scoreQuadraBoard(rotated, ai);
        if (difficulty === 'normal') {
          evalScore += (Math.random() - 0.5) * 45;
        }
        if (evalScore > bestScore) {
          bestScore = evalScore;
          bestAction = { row: cell.r, col: cell.c, quadrant: q, direction: dir };
        }
      }
    }
  }

  return bestAction;
}
