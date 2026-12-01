import {
  getLegalMoves,
  makeChessMove,
  oppositeColor,
  type ChessMove,
  type ChessState,
  type PieceColor,
  type PieceType,
} from '@/lib/games/chessEngine';

export type ChessAIDifficulty = 'normal' | 'hard';

const PIECE_VALUES: Record<PieceType, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

const PAWN_PST: readonly number[][] = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [50, 50, 50, 50, 50, 50, 50, 50],
  [10, 10, 20, 30, 30, 20, 10, 10],
  [5, 5, 10, 27, 27, 10, 5, 5],
  [0, 0, 0, 24, 24, 0, 0, 0],
  [5, -5, -10, 0, 0, -10, -5, 5],
  [5, 10, 10, -22, -22, 10, 10, 5],
  [0, 0, 0, 0, 0, 0, 0, 0],
];

const KNIGHT_PST: readonly number[][] = [
  [-50, -40, -30, -30, -30, -30, -40, -50],
  [-40, -20, 0, 0, 0, 0, -20, -40],
  [-30, 0, 10, 15, 15, 10, 0, -30],
  [-30, 5, 15, 20, 20, 15, 5, -30],
  [-30, 0, 15, 20, 20, 15, 0, -30],
  [-30, 5, 10, 15, 15, 10, 5, -30],
  [-40, -20, 0, 5, 5, 0, -20, -40],
  [-50, -40, -30, -30, -30, -30, -40, -50],
];

const BISHOP_PST: readonly number[][] = [
  [-20, -10, -10, -10, -10, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 5, 10, 10, 5, 0, -10],
  [-10, 5, 5, 10, 10, 5, 5, -10],
  [-10, 0, 10, 10, 10, 10, 0, -10],
  [-10, 10, 10, 10, 10, 10, 10, -10],
  [-10, 5, 0, 0, 0, 0, 5, -10],
  [-20, -10, -10, -10, -10, -10, -10, -20],
];

const ROOK_PST: readonly number[][] = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [5, 10, 10, 10, 10, 10, 10, 5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [0, 0, 0, 5, 5, 0, 0, 0],
];

const QUEEN_PST: readonly number[][] = [
  [-20, -10, -10, -5, -5, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 5, 5, 5, 5, 0, -10],
  [-5, 0, 5, 5, 5, 5, 0, -5],
  [0, 0, 5, 5, 5, 5, 0, -5],
  [-10, 5, 5, 5, 5, 5, 0, -10],
  [-10, 0, 5, 0, 0, 0, 0, -10],
  [-20, -10, -10, -5, -5, -10, -10, -20],
];

const KING_MID_PST: readonly number[][] = [
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-20, -30, -30, -40, -40, -30, -30, -20],
  [-10, -20, -20, -20, -20, -20, -20, -10],
  [20, 20, 0, 0, 0, 0, 20, 20],
  [20, 30, 10, 0, 0, 10, 30, 20],
];

function getPstBonus(type: PieceType, color: PieceColor, r: number, c: number): number {
  const row = color === 'w' ? r : 7 - r;
  switch (type) {
    case 'p':
      return PAWN_PST[row][c];
    case 'n':
      return KNIGHT_PST[row][c];
    case 'b':
      return BISHOP_PST[row][c];
    case 'r':
      return ROOK_PST[row][c];
    case 'q':
      return QUEEN_PST[row][c];
    case 'k':
      return KING_MID_PST[row][c];
  }
}

export function evaluateChessState(state: ChessState, perspective: PieceColor): number {
  if (state.status === 'checkmate') {
    return state.winner === perspective ? 100000 : -100000;
  }
  if (state.status === 'stalemate' || state.status === 'draw_insufficient') {
    return 0;
  }

  let score = 0;
  let whiteBishops = 0;
  let blackBishops = 0;

  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const piece = state.board[r][c];
      if (!piece) continue;

      if (piece.type === 'b') {
        if (piece.color === 'w') whiteBishops += 1;
        else blackBishops += 1;
      }

      const value = PIECE_VALUES[piece.type] + getPstBonus(piece.type, piece.color, r, c);
      score += piece.color === perspective ? value : -value;
    }
  }

  if (whiteBishops >= 2) {
    score += perspective === 'w' ? 28 : -28;
  }
  if (blackBishops >= 2) {
    score += perspective === 'b' ? 28 : -28;
  }

  if (state.status === 'check') {
    score += state.turn === perspective ? -35 : 35;
  }

  return score;
}

function moveHeuristicPriority(move: ChessMove): number {
  let priority = 0;
  if (move.captured) {
    priority += 1000 + PIECE_VALUES[move.captured.type] * 10 - PIECE_VALUES[move.piece.type];
  }
  if (move.promotion) {
    priority += 900 + PIECE_VALUES[move.promotion];
  }
  if (move.isCastling) {
    priority += 140;
  }
  const centerBonus = 3.5 - Math.abs(move.to.c - 3.5) + (3.5 - Math.abs(move.to.r - 3.5));
  return priority + centerBonus;
}

function orderMoves(moves: ChessMove[]): ChessMove[] {
  return [...moves].sort((a, b) => moveHeuristicPriority(b) - moveHeuristicPriority(a));
}

function quiescenceSearch(
  state: ChessState,
  alpha: number,
  beta: number,
  maximizing: boolean,
  perspective: PieceColor,
  qDepth: number,
): number {
  const standPat = evaluateChessState(state, perspective);
  if (
    qDepth <= 0 ||
    state.status === 'checkmate' ||
    state.status === 'stalemate' ||
    state.status === 'draw_insufficient'
  ) {
    return standPat;
  }

  let localAlpha = alpha;
  let localBeta = beta;

  if (maximizing) {
    if (standPat >= localBeta) return localBeta;
    if (standPat > localAlpha) localAlpha = standPat;

    const tactical = orderMoves(getLegalMoves(state)).filter(
      (m) => m.captured || m.promotion === 'q',
    );
    for (const move of tactical) {
      const next = makeChessMove(state, move);
      const val = quiescenceSearch(next, localAlpha, localBeta, false, perspective, qDepth - 1);
      if (val > localAlpha) localAlpha = val;
      if (localAlpha >= localBeta) break;
    }
    return localAlpha;
  }

  if (standPat <= localAlpha) return localAlpha;
  if (standPat < localBeta) localBeta = standPat;

  const tactical = orderMoves(getLegalMoves(state)).filter(
    (m) => m.captured || m.promotion === 'q',
  );
  for (const move of tactical) {
    const next = makeChessMove(state, move);
    const val = quiescenceSearch(next, localAlpha, localBeta, true, perspective, qDepth - 1);
    if (val < localBeta) localBeta = val;
    if (localBeta <= localAlpha) break;
  }
  return localBeta;
}

function alphaBeta(
  state: ChessState,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean,
  perspective: PieceColor,
  enableQuiescence: boolean,
): number {
  if (state.status === 'checkmate') {
    const mateBonus = 100000 + depth * 120;
    return state.winner === perspective ? mateBonus : -mateBonus;
  }
  if (state.status === 'stalemate' || state.status === 'draw_insufficient') {
    return 0;
  }
  if (depth <= 0) {
    return enableQuiescence
      ? quiescenceSearch(state, alpha, beta, maximizing, perspective, 2)
      : evaluateChessState(state, perspective);
  }

  const legalMoves = orderMoves(getLegalMoves(state));
  if (legalMoves.length === 0) {
    return evaluateChessState(state, perspective);
  }

  let localAlpha = alpha;
  let localBeta = beta;

  if (maximizing) {
    let best = -Infinity;
    for (const move of legalMoves) {
      const next = makeChessMove(state, move);
      const val = alphaBeta(
        next,
        depth - 1,
        localAlpha,
        localBeta,
        false,
        perspective,
        enableQuiescence,
      );
      if (val > best) best = val;
      if (val > localAlpha) localAlpha = val;
      if (localAlpha >= localBeta) break;
    }
    return best;
  }

  let best = Infinity;
  for (const move of legalMoves) {
    const next = makeChessMove(state, move);
    const val = alphaBeta(
      next,
      depth - 1,
      localAlpha,
      localBeta,
      true,
      perspective,
      enableQuiescence,
    );
    if (val < best) best = val;
    if (val < localBeta) localBeta = val;
    if (localBeta <= localAlpha) break;
  }
  return best;
}

/**
 * Selects a strictly legal move for the active side:
 * - `'normal'`: shallow 2-ply lookahead with controlled variety among close top moves.
 * - `'hard'`: 3-ply Alpha-Beta + 2-ply tactical quiescence + Piece-Square evaluation.
 */
export function chooseChessAIMove(
  state: ChessState,
  difficulty: ChessAIDifficulty,
): ChessMove | null {
  const aiColor = state.turn;
  const legalMoves = orderMoves(getLegalMoves(state));
  if (legalMoves.length === 0) return null;

  const searchDepth = difficulty === 'hard' ? 2 : 1;
  const useQuiescence = difficulty === 'hard';
  const scored: Array<{ move: ChessMove; score: number }> = [];

  for (const move of legalMoves) {
    const next = makeChessMove(state, move);
    let score = alphaBeta(
      next,
      searchDepth,
      -Infinity,
      Infinity,
      false,
      aiColor,
      useQuiescence,
    );
    // Slight edge preference against opposite side only when tied cleanly
    if (next.status === 'checkmate' && next.winner === oppositeColor(aiColor)) {
      score -= 100000;
    }
    scored.push({ move, score });
  }

  scored.sort((a, b) => b.score - a.score);

  if (difficulty === 'hard') {
    const topScore = scored[0].score;
    const tiedBest = scored.filter((item) => item.score >= topScore - 4);
    const picked = tiedBest[Math.floor(Math.random() * tiedBest.length)];
    return picked?.move ?? scored[0].move;
  }

  // Normal mode: stay smart enough to avoid blunders while picking naturally among close top moves
  const topScore = scored[0].score;
  const nearBest = scored.filter((item) => item.score >= topScore - 55).slice(0, 3);
  const picked = nearBest[Math.floor(Math.random() * nearBest.length)];
  return picked?.move ?? scored[0].move;
}
