export type ConnectFourPlayer = 1 | 2;
export type ConnectFourDifficulty = 'normal' | 'hard';
export type ConnectFourCell = ConnectFourPlayer | null;

export interface ConnectFourState {
  board: ConnectFourCell[][];
  turn: ConnectFourPlayer;
  winner: ConnectFourPlayer | null;
  isDraw: boolean;
  winningCells: Array<[number, number]>;
  lastMove: [number, number] | null;
  moveCount: number;
}

export const C4_ROWS = 6;
export const C4_COLS = 7;

const CENTER_FIRST_COLS = [3, 2, 4, 1, 5, 0, 6] as const;

export function createConnectFourState(): ConnectFourState {
  return {
    board: Array.from({ length: C4_ROWS }, () =>
      Array.from({ length: C4_COLS }, () => null),
    ),
    turn: 1,
    winner: null,
    isDraw: false,
    winningCells: [],
    lastMove: null,
    moveCount: 0,
  };
}

export function getAvailableDropRow(
  board: ConnectFourCell[][],
  col: number,
): number {
  if (col < 0 || col >= C4_COLS) return -1;
  for (let r = C4_ROWS - 1; r >= 0; r -= 1) {
    if (board[r][col] === null) return r;
  }
  return -1;
}

export function findWinningLine(
  board: ConnectFourCell[][],
  player: ConnectFourPlayer,
): Array<[number, number]> | null {
  const dirs: Array<[number, number]> = [
    [0, 1],
    [1, 0],
    [1, 1],
    [-1, 1],
  ];

  for (let r = 0; r < C4_ROWS; r += 1) {
    for (let c = 0; c < C4_COLS; c += 1) {
      if (board[r][c] !== player) continue;
      for (const [dr, dc] of dirs) {
        const line: Array<[number, number]> = [[r, c]];
        for (let k = 1; k < 4; k += 1) {
          const nr = r + dr * k;
          const nc = c + dc * k;
          if (
            nr < 0 ||
            nr >= C4_ROWS ||
            nc < 0 ||
            nc >= C4_COLS ||
            board[nr][nc] !== player
          ) {
            break;
          }
          line.push([nr, nc]);
        }
        if (line.length === 4) {
          return line;
        }
      }
    }
  }
  return null;
}

export function dropConnectFourDisc(
  state: ConnectFourState,
  col: number,
): ConnectFourState | null {
  if (state.winner !== null || state.isDraw) return null;
  const row = getAvailableDropRow(state.board, col);
  if (row < 0) return null;

  const nextBoard = state.board.map((line) => [...line]);
  nextBoard[row][col] = state.turn;

  const winningCells = findWinningLine(nextBoard, state.turn) ?? [];
  const winner = winningCells.length === 4 ? state.turn : null;
  const moveCount = state.moveCount + 1;
  const isDraw = winner === null && moveCount >= C4_ROWS * C4_COLS;

  return {
    board: nextBoard,
    turn: state.turn === 1 ? 2 : 1,
    winner,
    isDraw,
    winningCells,
    lastMove: [row, col],
    moveCount,
  };
}

function scoreWindow(
  windowCells: ConnectFourCell[],
  aiPlayer: ConnectFourPlayer,
): number {
  const opp: ConnectFourPlayer = aiPlayer === 1 ? 2 : 1;
  let aiCount = 0;
  let oppCount = 0;
  let emptyCount = 0;

  for (const cell of windowCells) {
    if (cell === aiPlayer) aiCount += 1;
    else if (cell === opp) oppCount += 1;
    else emptyCount += 1;
  }

  if (aiCount === 4) return 10000;
  if (oppCount === 4) return -10000;
  if (aiCount === 3 && emptyCount === 1) return 18;
  if (aiCount === 2 && emptyCount === 2) return 4;
  if (oppCount === 3 && emptyCount === 1) return -24;
  if (oppCount === 2 && emptyCount === 2) return -3;
  return 0;
}

function evaluateBoard(
  board: ConnectFourCell[][],
  aiPlayer: ConnectFourPlayer,
): number {
  let score = 0;
  // Center column preference
  for (let r = 0; r < C4_ROWS; r += 1) {
    if (board[r][3] === aiPlayer) score += 6;
  }

  // Horizontal
  for (let r = 0; r < C4_ROWS; r += 1) {
    for (let c = 0; c <= C4_COLS - 4; c += 1) {
      score += scoreWindow(
        [board[r][c], board[r][c + 1], board[r][c + 2], board[r][c + 3]],
        aiPlayer,
      );
    }
  }
  // Vertical
  for (let c = 0; c < C4_COLS; c += 1) {
    for (let r = 0; r <= C4_ROWS - 4; r += 1) {
      score += scoreWindow(
        [board[r][c], board[r + 1][c], board[r + 2][c], board[r + 3][c]],
        aiPlayer,
      );
    }
  }
  // Diagonal down-right
  for (let r = 0; r <= C4_ROWS - 4; r += 1) {
    for (let c = 0; c <= C4_COLS - 4; c += 1) {
      score += scoreWindow(
        [board[r][c], board[r + 1][c + 1], board[r + 2][c + 2], board[r + 3][c + 3]],
        aiPlayer,
      );
    }
  }
  // Diagonal up-right
  for (let r = 3; r < C4_ROWS; r += 1) {
    for (let c = 0; c <= C4_COLS - 4; c += 1) {
      score += scoreWindow(
        [board[r][c], board[r - 1][c + 1], board[r - 2][c + 2], board[r - 3][c + 3]],
        aiPlayer,
      );
    }
  }

  return score;
}

function getValidCols(board: ConnectFourCell[][]): number[] {
  return CENTER_FIRST_COLS.filter((c) => getAvailableDropRow(board, c) >= 0);
}

function minimaxC4(
  state: ConnectFourState,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean,
  aiPlayer: ConnectFourPlayer,
): number {
  if (state.winner !== null) {
    const bonus = 100000 + depth * 50;
    return state.winner === aiPlayer ? bonus : -bonus;
  }
  if (state.isDraw) return 0;
  if (depth <= 0) return evaluateBoard(state.board, aiPlayer);

  const cols = getValidCols(state.board);
  let localAlpha = alpha;
  let localBeta = beta;

  if (maximizing) {
    let best = -Infinity;
    for (const col of cols) {
      const next = dropConnectFourDisc(state, col);
      if (!next) continue;
      const val = minimaxC4(next, depth - 1, localAlpha, localBeta, false, aiPlayer);
      if (val > best) best = val;
      if (val > localAlpha) localAlpha = val;
      if (localAlpha >= localBeta) break;
    }
    return best;
  }

  let best = Infinity;
  for (const col of cols) {
    const next = dropConnectFourDisc(state, col);
    if (!next) continue;
    const val = minimaxC4(next, depth - 1, localAlpha, localBeta, true, aiPlayer);
    if (val < best) best = val;
    if (val < localBeta) localBeta = val;
    if (localBeta <= localAlpha) break;
  }
  return best;
}

export function chooseConnectFourAIMove(
  state: ConnectFourState,
  difficulty: ConnectFourDifficulty,
): number | null {
  const aiPlayer = state.turn;
  const oppPlayer: ConnectFourPlayer = aiPlayer === 1 ? 2 : 1;
  const validCols = getValidCols(state.board);
  if (validCols.length === 0) return null;

  // Immediate win check
  for (const col of validCols) {
    const next = dropConnectFourDisc(state, col);
    if (next?.winner === aiPlayer) return col;
  }

  // Immediate threat block check
  const simulatedOppState: ConnectFourState = { ...state, turn: oppPlayer };
  for (const col of validCols) {
    const next = dropConnectFourDisc(simulatedOppState, col);
    if (next?.winner === oppPlayer) return col;
  }

  const depth = difficulty === 'hard' ? 4 : 2;
  const candidates: Array<{ col: number; score: number }> = [];

  for (const col of validCols) {
    const next = dropConnectFourDisc(state, col);
    if (!next) continue;
    const score = minimaxC4(next, depth, -Infinity, Infinity, false, aiPlayer);
    candidates.push({ col, score });
  }

  candidates.sort((a, b) => b.score - a.score);
  if (difficulty === 'hard') {
    const topScore = candidates[0].score;
    const tied = candidates.filter((c) => c.score >= topScore - 2);
    return tied[Math.floor(Math.random() * tied.length)]?.col ?? candidates[0].col;
  }

  const topScore = candidates[0].score;
  const nearTop = candidates.filter((c) => c.score >= topScore - 16).slice(0, 3);
  return nearTop[Math.floor(Math.random() * nearTop.length)]?.col ?? candidates[0].col;
}
