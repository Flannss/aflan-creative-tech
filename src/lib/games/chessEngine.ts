export type PieceColor = 'w' | 'b';
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export type PromotionType = 'q' | 'r' | 'b' | 'n';

export interface ChessPiece {
  id: string;
  color: PieceColor;
  type: PieceType;
}

export interface SquareCoord {
  r: number;
  c: number;
}

export interface CastlingRights {
  wK: boolean;
  wQ: boolean;
  bK: boolean;
  bQ: boolean;
}

export interface ChessMove {
  from: SquareCoord;
  to: SquareCoord;
  piece: ChessPiece;
  captured?: ChessPiece;
  capturedSquare?: SquareCoord;
  promotion?: PromotionType;
  isCastling?: 'king' | 'queen';
  castlingRookId?: string;
  isEnPassant?: boolean;
  notation: string;
}

export type ChessGameStatus =
  | 'playing'
  | 'check'
  | 'checkmate'
  | 'stalemate'
  | 'draw_insufficient';

export interface ChessState {
  board: Array<Array<ChessPiece | null>>;
  turn: PieceColor;
  castling: CastlingRights;
  enPassantTarget: SquareCoord | null;
  halfMoveClock: number;
  fullMoveNumber: number;
  lastMove: ChessMove | null;
  capturedByWhite: ChessPiece[];
  capturedByBlack: ChessPiece[];
  moveHistory: ChessMove[];
  status: ChessGameStatus;
  winner: PieceColor | null;
}

const FILES = 'abcdefgh';
const PROMOTION_TYPES: readonly PromotionType[] = ['q', 'r', 'b', 'n'];

export const PIECE_MATERIAL_VALUE: Record<PieceType, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

function makeBackRank(color: PieceColor): Array<ChessPiece> {
  const order: PieceType[] = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
  return order.map((type, idx) => ({ id: `${color}-${type}-${idx}`, color, type }));
}

export function cloneBoard(
  board: Array<Array<ChessPiece | null>>,
): Array<Array<ChessPiece | null>> {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

export function createInitialChessState(): ChessState {
  const board: Array<Array<ChessPiece | null>> = Array.from({ length: 8 }, () =>
    Array.from({ length: 8 }, () => null),
  );

  board[0] = makeBackRank('b');
  board[1] = Array.from({ length: 8 }, (_, idx) => ({ id: `b-p-${idx}`, color: 'b', type: 'p' }));
  board[6] = Array.from({ length: 8 }, (_, idx) => ({ id: `w-p-${idx}`, color: 'w', type: 'p' }));
  board[7] = makeBackRank('w');

  return {
    board,
    turn: 'w',
    castling: { wK: true, wQ: true, bK: true, bQ: true },
    enPassantTarget: null,
    halfMoveClock: 0,
    fullMoveNumber: 1,
    lastMove: null,
    capturedByWhite: [],
    capturedByBlack: [],
    moveHistory: [],
    status: 'playing',
    winner: null,
  };
}

export function coordToAlgebraic(r: number, c: number): string {
  return `${FILES[c]}${8 - r}`;
}

export function oppositeColor(color: PieceColor): PieceColor {
  return color === 'w' ? 'b' : 'w';
}

function insideBoard(r: number, c: number): boolean {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

export function findKing(
  board: Array<Array<ChessPiece | null>>,
  color: PieceColor,
): SquareCoord | null {
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const piece = board[r][c];
      if (piece && piece.color === color && piece.type === 'k') {
        return { r, c };
      }
    }
  }
  return null;
}

export function isSquareAttacked(
  board: Array<Array<ChessPiece | null>>,
  targetR: number,
  targetC: number,
  attackerColor: PieceColor,
): boolean {
  // Pawns attacking target square
  const pawnDir = attackerColor === 'w' ? 1 : -1;
  const pawnRow = targetR + pawnDir;
  if (insideBoard(pawnRow, targetC - 1)) {
    const p = board[pawnRow][targetC - 1];
    if (p && p.color === attackerColor && p.type === 'p') return true;
  }
  if (insideBoard(pawnRow, targetC + 1)) {
    const p = board[pawnRow][targetC + 1];
    if (p && p.color === attackerColor && p.type === 'p') return true;
  }

  // Knights
  const knightOffsets = [
    [-2, -1],
    [-2, 1],
    [-1, -2],
    [-1, 2],
    [1, -2],
    [1, 2],
    [2, -1],
    [2, 1],
  ];
  for (const [dr, dc] of knightOffsets) {
    const nr = targetR + dr;
    const nc = targetC + dc;
    if (!insideBoard(nr, nc)) continue;
    const p = board[nr][nc];
    if (p && p.color === attackerColor && p.type === 'n') return true;
  }

  // Adjacent king
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      if (dr === 0 && dc === 0) continue;
      const nr = targetR + dr;
      const nc = targetC + dc;
      if (!insideBoard(nr, nc)) continue;
      const p = board[nr][nc];
      if (p && p.color === attackerColor && p.type === 'k') return true;
    }
  }

  // Orthogonal rays (rook & queen)
  const orthoDirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];
  for (const [dr, dc] of orthoDirs) {
    let nr = targetR + dr;
    let nc = targetC + dc;
    while (insideBoard(nr, nc)) {
      const p = board[nr][nc];
      if (p) {
        if (p.color === attackerColor && (p.type === 'r' || p.type === 'q')) {
          return true;
        }
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  // Diagonal rays (bishop & queen)
  const diagDirs = [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ];
  for (const [dr, dc] of diagDirs) {
    let nr = targetR + dr;
    let nc = targetC + dc;
    while (insideBoard(nr, nc)) {
      const p = board[nr][nc];
      if (p) {
        if (p.color === attackerColor && (p.type === 'b' || p.type === 'q')) {
          return true;
        }
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  return false;
}

export function isInCheck(
  board: Array<Array<ChessPiece | null>>,
  color: PieceColor,
): boolean {
  const kingCoord = findKing(board, color);
  if (!kingCoord) return false;
  return isSquareAttacked(board, kingCoord.r, kingCoord.c, oppositeColor(color));
}

function generatePseudoMovesForSquare(
  state: ChessState,
  fromR: number,
  fromC: number,
): ChessMove[] {
  const piece = state.board[fromR][fromC];
  if (!piece || piece.color !== state.turn) return [];

  const moves: ChessMove[] = [];
  const enemy = oppositeColor(piece.color);

  const pushMove = (
    toR: number,
    toC: number,
    extra: Partial<Omit<ChessMove, 'from' | 'to' | 'piece' | 'notation'>> = {},
  ) => {
    const targetPiece = state.board[toR][toC];
    moves.push({
      from: { r: fromR, c: fromC },
      to: { r: toR, c: toC },
      piece: { ...piece },
      captured: targetPiece ? { ...targetPiece } : undefined,
      capturedSquare: targetPiece ? { r: toR, c: toC } : undefined,
      notation: '',
      ...extra,
    });
  };

  if (piece.type === 'p') {
    const dir = piece.color === 'w' ? -1 : 1;
    const startRow = piece.color === 'w' ? 6 : 1;
    const promoRow = piece.color === 'w' ? 0 : 7;

    const oneStepR = fromR + dir;
    if (insideBoard(oneStepR, fromC) && !state.board[oneStepR][fromC]) {
      if (oneStepR === promoRow) {
        for (const promo of PROMOTION_TYPES) {
          pushMove(oneStepR, fromC, { promotion: promo });
        }
      } else {
        pushMove(oneStepR, fromC);
        const twoStepR = fromR + dir * 2;
        if (fromR === startRow && !state.board[twoStepR][fromC]) {
          pushMove(twoStepR, fromC);
        }
      }
    }

    for (const dc of [-1, 1]) {
      const capR = fromR + dir;
      const capC = fromC + dc;
      if (!insideBoard(capR, capC)) continue;

      const target = state.board[capR][capC];
      if (target && target.color === enemy) {
        if (capR === promoRow) {
          for (const promo of PROMOTION_TYPES) {
            pushMove(capR, capC, { promotion: promo });
          }
        } else {
          pushMove(capR, capC);
        }
      } else if (
        state.enPassantTarget &&
        state.enPassantTarget.r === capR &&
        state.enPassantTarget.c === capC
      ) {
        const passedPawn = state.board[fromR][capC];
        if (passedPawn && passedPawn.color === enemy && passedPawn.type === 'p') {
          pushMove(capR, capC, {
            captured: { ...passedPawn },
            capturedSquare: { r: fromR, c: capC },
            isEnPassant: true,
          });
        }
      }
    }
    return moves;
  }

  if (piece.type === 'n') {
    const jumps = [
      [-2, -1],
      [-2, 1],
      [-1, -2],
      [-1, 2],
      [1, -2],
      [1, 2],
      [2, -1],
      [2, 1],
    ];
    for (const [dr, dc] of jumps) {
      const nr = fromR + dr;
      const nc = fromC + dc;
      if (!insideBoard(nr, nc)) continue;
      const occupant = state.board[nr][nc];
      if (!occupant || occupant.color === enemy) {
        pushMove(nr, nc);
      }
    }
    return moves;
  }

  if (piece.type === 'b' || piece.type === 'r' || piece.type === 'q') {
    const dirs: Array<[number, number]> = [];
    if (piece.type === 'b' || piece.type === 'q') {
      dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
    }
    if (piece.type === 'r' || piece.type === 'q') {
      dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
    }
    for (const [dr, dc] of dirs) {
      let nr = fromR + dr;
      let nc = fromC + dc;
      while (insideBoard(nr, nc)) {
        const occupant = state.board[nr][nc];
        if (!occupant) {
          pushMove(nr, nc);
        } else {
          if (occupant.color === enemy) {
            pushMove(nr, nc);
          }
          break;
        }
        nr += dr;
        nc += dc;
      }
    }
    return moves;
  }

  // King standard steps
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      if (dr === 0 && dc === 0) continue;
      const nr = fromR + dr;
      const nc = fromC + dc;
      if (!insideBoard(nr, nc)) continue;
      const occupant = state.board[nr][nc];
      if (!occupant || occupant.color === enemy) {
        pushMove(nr, nc);
      }
    }
  }

  // Castling (only from home square when rights & safety hold)
  const homeRow = piece.color === 'w' ? 7 : 0;
  if (fromR === homeRow && fromC === 4 && !isSquareAttacked(state.board, homeRow, 4, enemy)) {
    const canKingSide = piece.color === 'w' ? state.castling.wK : state.castling.bK;
    const rookKingSide = state.board[homeRow][7];
    if (
      canKingSide &&
      rookKingSide &&
      rookKingSide.color === piece.color &&
      rookKingSide.type === 'r' &&
      !state.board[homeRow][5] &&
      !state.board[homeRow][6] &&
      !isSquareAttacked(state.board, homeRow, 5, enemy) &&
      !isSquareAttacked(state.board, homeRow, 6, enemy)
    ) {
      pushMove(homeRow, 6, {
        isCastling: 'king',
        castlingRookId: rookKingSide.id,
      });
    }

    const canQueenSide = piece.color === 'w' ? state.castling.wQ : state.castling.bQ;
    const rookQueenSide = state.board[homeRow][0];
    if (
      canQueenSide &&
      rookQueenSide &&
      rookQueenSide.color === piece.color &&
      rookQueenSide.type === 'r' &&
      !state.board[homeRow][1] &&
      !state.board[homeRow][2] &&
      !state.board[homeRow][3] &&
      !isSquareAttacked(state.board, homeRow, 3, enemy) &&
      !isSquareAttacked(state.board, homeRow, 2, enemy)
    ) {
      pushMove(homeRow, 2, {
        isCastling: 'queen',
        castlingRookId: rookQueenSide.id,
      });
    }
  }

  return moves;
}

function applyRawBoardTransition(
  state: ChessState,
  move: ChessMove,
): {
  nextBoard: Array<Array<ChessPiece | null>>;
  nextCastling: CastlingRights;
  nextEnPassant: SquareCoord | null;
} {
  const nextBoard = cloneBoard(state.board);
  const { from, to, piece } = move;

  nextBoard[from.r][from.c] = null;

  if (move.isEnPassant) {
    nextBoard[from.r][to.c] = null;
  }

  if (move.isCastling === 'king') {
    const rook = nextBoard[from.r][7];
    nextBoard[from.r][7] = null;
    nextBoard[from.r][5] = rook;
  } else if (move.isCastling === 'queen') {
    const rook = nextBoard[from.r][0];
    nextBoard[from.r][0] = null;
    nextBoard[from.r][3] = rook;
  }

  nextBoard[to.r][to.c] = {
    id: piece.id,
    color: piece.color,
    type: move.promotion ?? piece.type,
  };

  const nextCastling: CastlingRights = { ...state.castling };
  if (piece.type === 'k') {
    if (piece.color === 'w') {
      nextCastling.wK = false;
      nextCastling.wQ = false;
    } else {
      nextCastling.bK = false;
      nextCastling.bQ = false;
    }
  } else if (piece.type === 'r') {
    if (from.r === 7 && from.c === 0) nextCastling.wQ = false;
    if (from.r === 7 && from.c === 7) nextCastling.wK = false;
    if (from.r === 0 && from.c === 0) nextCastling.bQ = false;
    if (from.r === 0 && from.c === 7) nextCastling.bK = false;
  }

  // Revoke opponent castling rights if corner rook is captured
  if (to.r === 7 && to.c === 0) nextCastling.wQ = false;
  if (to.r === 7 && to.c === 7) nextCastling.wK = false;
  if (to.r === 0 && to.c === 0) nextCastling.bQ = false;
  if (to.r === 0 && to.c === 7) nextCastling.bK = false;

  const nextEnPassant =
    piece.type === 'p' && Math.abs(to.r - from.r) === 2
      ? { r: (from.r + to.r) / 2, c: from.c }
      : null;

  return { nextBoard, nextCastling, nextEnPassant };
}

function formatBaseNotation(move: ChessMove): string {
  if (move.isCastling === 'king') return 'O-O';
  if (move.isCastling === 'queen') return 'O-O-O';

  const piecePrefix =
    move.piece.type === 'p'
      ? move.captured
        ? FILES[move.from.c]
        : ''
      : move.piece.type.toUpperCase();
  const captureSign = move.captured ? 'x' : '';
  const targetSq = coordToAlgebraic(move.to.r, move.to.c);
  const promoSuffix = move.promotion ? `=${move.promotion.toUpperCase()}` : '';

  return `${piecePrefix}${captureSign}${targetSq}${promoSuffix}`;
}

export function getLegalMoves(state: ChessState): ChessMove[] {
  if (
    state.status === 'checkmate' ||
    state.status === 'stalemate' ||
    state.status === 'draw_insufficient'
  ) {
    return [];
  }

  const legalMoves: ChessMove[] = [];
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const piece = state.board[r][c];
      if (!piece || piece.color !== state.turn) continue;
      const pseudoMoves = generatePseudoMovesForSquare(state, r, c);
      for (const candidate of pseudoMoves) {
        const { nextBoard } = applyRawBoardTransition(state, candidate);
        if (!isInCheck(nextBoard, state.turn)) {
          legalMoves.push({
            ...candidate,
            notation: formatBaseNotation(candidate),
          });
        }
      }
    }
  }
  return legalMoves;
}

export function getLegalMovesFromSquare(
  state: ChessState,
  r: number,
  c: number,
): ChessMove[] {
  const piece = state.board[r][c];
  if (!piece || piece.color !== state.turn) return [];

  const legalMoves: ChessMove[] = [];
  const pseudoMoves = generatePseudoMovesForSquare(state, r, c);
  for (const candidate of pseudoMoves) {
    const { nextBoard } = applyRawBoardTransition(state, candidate);
    if (!isInCheck(nextBoard, state.turn)) {
      legalMoves.push({
        ...candidate,
        notation: formatBaseNotation(candidate),
      });
    }
  }
  return legalMoves;
}

export function hasInsufficientMaterial(
  board: Array<Array<ChessPiece | null>>,
): boolean {
  const minorPieces: Array<{ color: PieceColor; type: PieceType; squareColor: number }> = [];

  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const p = board[r][c];
      if (!p || p.type === 'k') continue;
      if (p.type === 'p' || p.type === 'r' || p.type === 'q') return false;
      minorPieces.push({
        color: p.color,
        type: p.type,
        squareColor: (r + c) % 2,
      });
    }
  }

  if (minorPieces.length <= 1) return true;
  if (
    minorPieces.length === 2 &&
    minorPieces[0].type === 'b' &&
    minorPieces[1].type === 'b' &&
    minorPieces[0].color !== minorPieces[1].color &&
    minorPieces[0].squareColor === minorPieces[1].squareColor
  ) {
    return true;
  }

  return false;
}

function hasAnyLegalMove(state: ChessState): boolean {
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const piece = state.board[r][c];
      if (!piece || piece.color !== state.turn) continue;
      const pseudoMoves = generatePseudoMovesForSquare(state, r, c);
      for (const candidate of pseudoMoves) {
        const { nextBoard } = applyRawBoardTransition(state, candidate);
        if (!isInCheck(nextBoard, state.turn)) {
          return true;
        }
      }
    }
  }
  return false;
}

export function makeChessMove(state: ChessState, move: ChessMove): ChessState {
  const { nextBoard, nextCastling, nextEnPassant } = applyRawBoardTransition(
    state,
    move,
  );
  const nextTurn = oppositeColor(state.turn);
  const opponentInCheck = isInCheck(nextBoard, nextTurn);

  const baseState: ChessState = {
    board: nextBoard,
    turn: nextTurn,
    castling: nextCastling,
    enPassantTarget: nextEnPassant,
    halfMoveClock:
      move.piece.type === 'p' || move.captured ? 0 : state.halfMoveClock + 1,
    fullMoveNumber:
      state.turn === 'b' ? state.fullMoveNumber + 1 : state.fullMoveNumber,
    lastMove: move,
    capturedByWhite:
      state.turn === 'w' && move.captured
        ? [...state.capturedByWhite, move.captured]
        : state.capturedByWhite,
    capturedByBlack:
      state.turn === 'b' && move.captured
        ? [...state.capturedByBlack, move.captured]
        : state.capturedByBlack,
    moveHistory: state.moveHistory,
    status: opponentInCheck ? 'check' : 'playing',
    winner: null,
  };

  const opponentHasLegal = hasAnyLegalMove(baseState);
  const insufficient = hasInsufficientMaterial(nextBoard);

  let status: ChessGameStatus = 'playing';
  let winner: PieceColor | null = null;
  let suffix = '';

  if (!opponentHasLegal) {
    if (opponentInCheck) {
      status = 'checkmate';
      winner = state.turn;
      suffix = '#';
    } else {
      status = 'stalemate';
    }
  } else if (insufficient) {
    status = 'draw_insufficient';
  } else if (opponentInCheck) {
    status = 'check';
    suffix = '+';
  }

  const finalNotation = `${move.notation || formatBaseNotation(move)}${suffix}`;
  const recordedMove: ChessMove = { ...move, notation: finalNotation };

  return {
    ...baseState,
    lastMove: recordedMove,
    moveHistory: [...state.moveHistory, recordedMove],
    status,
    winner,
  };
}

export function computeMaterialBalance(state: ChessState): {
  whiteScore: number;
  blackScore: number;
  whiteAdvantage: number;
} {
  let whiteScore = 0;
  let blackScore = 0;
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const piece = state.board[r][c];
      if (!piece) continue;
      const val = PIECE_MATERIAL_VALUE[piece.type];
      if (piece.color === 'w') whiteScore += val;
      else blackScore += val;
    }
  }
  return {
    whiteScore,
    blackScore,
    whiteAdvantage: whiteScore - blackScore,
  };
}
