export type CorridorPlayer = 'p1' | 'p2';
export type WallOrientation = 'h' | 'v';
export type CorridorAIDifficulty = 'normal' | 'hard';

export interface GridPos {
  r: number;
  c: number;
}

export interface CorridorWall {
  id: string;
  r: number; // 0..7 intersection row
  c: number; // 0..7 intersection col
  orientation: WallOrientation;
  owner: CorridorPlayer;
}

export type CorridorAction =
  | { kind: 'move'; to: GridPos }
  | { kind: 'wall'; r: number; c: number; orientation: WallOrientation };

export interface CorridorState {
  pawns: Record<CorridorPlayer, GridPos>;
  wallsLeft: Record<CorridorPlayer, number>;
  walls: CorridorWall[];
  turn: CorridorPlayer;
  winner: CorridorPlayer | null;
  moveCount: number;
  lastAction: CorridorAction | null;
}

export const CORRIDOR_SIZE = 9;
export const CORRIDOR_WALL_SLOTS = 8;
export const INITIAL_WALLS_PER_PLAYER = 10;

const ORTHO_DIRS: ReadonlyArray<readonly [number, number]> = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

export function oppositeCorridorPlayer(player: CorridorPlayer): CorridorPlayer {
  return player === 'p1' ? 'p2' : 'p1';
}

export function goalRowForPlayer(player: CorridorPlayer): number {
  return player === 'p1' ? 0 : CORRIDOR_SIZE - 1;
}

export function createInitialCorridorState(): CorridorState {
  return {
    pawns: {
      p1: { r: 8, c: 4 },
      p2: { r: 0, c: 4 },
    },
    wallsLeft: {
      p1: INITIAL_WALLS_PER_PLAYER,
      p2: INITIAL_WALLS_PER_PLAYER,
    },
    walls: [],
    turn: 'p1',
    winner: null,
    moveCount: 0,
    lastAction: null,
  };
}

function insideGrid(r: number, c: number): boolean {
  return r >= 0 && r < CORRIDOR_SIZE && c >= 0 && c < CORRIDOR_SIZE;
}

/**
 * Checks if a single orthogonal step between adjacent cells `(r1, c1)` and `(r2, c2)`
 * is blocked by any placed wall.
 */
export function isEdgeBlocked(
  walls: ReadonlyArray<CorridorWall>,
  r1: number,
  c1: number,
  r2: number,
  c2: number,
): boolean {
  if (r1 === r2) {
    const minC = Math.min(c1, c2);
    for (const w of walls) {
      if (w.orientation === 'v' && w.c === minC && (w.r === r1 || w.r === r1 - 1)) {
        return true;
      }
    }
    return false;
  }

  if (c1 === c2) {
    const minR = Math.min(r1, r2);
    for (const w of walls) {
      if (w.orientation === 'h' && w.r === minR && (w.c === c1 || w.c === c1 - 1)) {
        return true;
      }
    }
    return false;
  }

  return true;
}

/**
 * Breadth-First Search returning the shortest path step count from `start` to `goalRow`,
 * or `null` if completely walled off.
 */
export function getShortestPathLength(
  walls: ReadonlyArray<CorridorWall>,
  start: GridPos,
  goalRow: number,
): number | null {
  if (start.r === goalRow) return 0;

  const visited = new Uint8Array(CORRIDOR_SIZE * CORRIDOR_SIZE);
  const queueR = new Int8Array(CORRIDOR_SIZE * CORRIDOR_SIZE);
  const queueC = new Int8Array(CORRIDOR_SIZE * CORRIDOR_SIZE);
  const queueD = new Int16Array(CORRIDOR_SIZE * CORRIDOR_SIZE);

  let head = 0;
  let tail = 0;

  visited[start.r * CORRIDOR_SIZE + start.c] = 1;
  queueR[tail] = start.r;
  queueC[tail] = start.c;
  queueD[tail] = 0;
  tail += 1;

  while (head < tail) {
    const r = queueR[head];
    const c = queueC[head];
    const dist = queueD[head];
    head += 1;

    for (const [dr, dc] of ORTHO_DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (!insideGrid(nr, nc)) continue;
      const idx = nr * CORRIDOR_SIZE + nc;
      if (visited[idx]) continue;
      if (isEdgeBlocked(walls, r, c, nr, nc)) continue;

      if (nr === goalRow) {
        return dist + 1;
      }

      visited[idx] = 1;
      queueR[tail] = nr;
      queueC[tail] = nc;
      queueD[tail] = dist + 1;
      tail += 1;
    }
  }

  return null;
}

export function doesWallOverlap(
  walls: ReadonlyArray<CorridorWall>,
  r: number,
  c: number,
  orientation: WallOrientation,
): boolean {
  for (const existing of walls) {
    // Exact center intersection collision (including perpendicular crossing)
    if (existing.r === r && existing.c === c) return true;
    // Partial segment overlap along same orientation
    if (orientation === 'h' && existing.orientation === 'h' && existing.r === r) {
      if (Math.abs(existing.c - c) <= 1) return true;
    }
    if (orientation === 'v' && existing.orientation === 'v' && existing.c === c) {
      if (Math.abs(existing.r - r) <= 1) return true;
    }
  }
  return false;
}

export function canPlaceWall(
  state: CorridorState,
  r: number,
  c: number,
  orientation: WallOrientation,
  player: CorridorPlayer = state.turn,
): boolean {
  if (state.winner !== null) return false;
  if (state.wallsLeft[player] <= 0) return false;
  if (r < 0 || r >= CORRIDOR_WALL_SLOTS || c < 0 || c >= CORRIDOR_WALL_SLOTS) {
    return false;
  }
  if (doesWallOverlap(state.walls, r, c, orientation)) {
    return false;
  }

  const candidateWalls: CorridorWall[] = [
    ...state.walls,
    { id: `test-${r}-${c}-${orientation}`, r, c, orientation, owner: player },
  ];

  // BFS Flood-Fill: BOTH players must retain at least 1 unobstructed path to their goal row
  const p1Path = getShortestPathLength(candidateWalls, state.pawns.p1, goalRowForPlayer('p1'));
  if (p1Path === null) return false;

  const p2Path = getShortestPathLength(candidateWalls, state.pawns.p2, goalRowForPlayer('p2'));
  return p2Path !== null;
}

export function getLegalPawnMoves(
  state: CorridorState,
  player: CorridorPlayer = state.turn,
): GridPos[] {
  if (state.winner !== null) return [];

  const me = state.pawns[player];
  const opp = state.pawns[oppositeCorridorPlayer(player)];
  const moves: GridPos[] = [];

  const pushUnique = (r: number, c: number) => {
    if (!moves.some((m) => m.r === r && m.c === c)) {
      moves.push({ r, c });
    }
  };

  for (const [dr, dc] of ORTHO_DIRS) {
    const nr = me.r + dr;
    const nc = me.c + dc;
    if (!insideGrid(nr, nc)) continue;
    if (isEdgeBlocked(state.walls, me.r, me.c, nr, nc)) continue;

    if (nr === opp.r && nc === opp.c) {
      // Straight jump over opponent pawn
      const jr = opp.r + dr;
      const jc = opp.c + dc;
      if (insideGrid(jr, jc) && !isEdgeBlocked(state.walls, opp.r, opp.c, jr, jc)) {
        pushUnique(jr, jc);
      } else {
        // Blocked behind opponent -> diagonal side-steps allowed if unobstructed
        const sideDirs: ReadonlyArray<readonly [number, number]> =
          dr !== 0
            ? [
                [0, -1],
                [0, 1],
              ]
            : [
                [-1, 0],
                [1, 0],
              ];
        for (const [sdr, sdc] of sideDirs) {
          const sr = opp.r + sdr;
          const sc = opp.c + sdc;
          if (insideGrid(sr, sc) && !isEdgeBlocked(state.walls, opp.r, opp.c, sr, sc)) {
            pushUnique(sr, sc);
          }
        }
      }
    } else {
      pushUnique(nr, nc);
    }
  }

  return moves;
}

export function applyCorridorAction(
  state: CorridorState,
  action: CorridorAction,
): CorridorState | null {
  if (state.winner !== null) return null;
  const active = state.turn;

  if (action.kind === 'move') {
    const legal = getLegalPawnMoves(state, active);
    const valid = legal.some((m) => m.r === action.to.r && m.c === action.to.c);
    if (!valid) return null;

    const nextPawns: Record<CorridorPlayer, GridPos> = {
      p1: active === 'p1' ? { ...action.to } : { ...state.pawns.p1 },
      p2: active === 'p2' ? { ...action.to } : { ...state.pawns.p2 },
    };
    const reachedGoal = action.to.r === goalRowForPlayer(active);

    return {
      ...state,
      pawns: nextPawns,
      turn: reachedGoal ? active : oppositeCorridorPlayer(active),
      winner: reachedGoal ? active : null,
      moveCount: state.moveCount + 1,
      lastAction: action,
    };
  }

  if (!canPlaceWall(state, action.r, action.c, action.orientation, active)) {
    return null;
  }

  const nextWall: CorridorWall = {
    id: `w-${state.walls.length + 1}-${action.r}-${action.c}-${action.orientation}`,
    r: action.r,
    c: action.c,
    orientation: action.orientation,
    owner: active,
  };

  return {
    ...state,
    walls: [...state.walls, nextWall],
    wallsLeft: {
      ...state.wallsLeft,
      [active]: state.wallsLeft[active] - 1,
    },
    turn: oppositeCorridorPlayer(active),
    winner: null,
    moveCount: state.moveCount + 1,
    lastAction: action,
  };
}

/**
 * Shortest-path BFS tactical AI for Atelier Corridor:
 * - `'normal'`: prioritizes clean shortest-path progression with occasional defensive walls.
 * - `'hard'`: evaluates candidate walls near opponent & pawn steps to maximize `oppDist - aiDist`.
 */
export function chooseCorridorAIMove(
  state: CorridorState,
  difficulty: CorridorAIDifficulty,
): CorridorAction | null {
  if (state.winner !== null) return null;
  const ai = state.turn;
  const opp = oppositeCorridorPlayer(ai);

  const aiGoal = goalRowForPlayer(ai);
  const oppGoal = goalRowForPlayer(opp);

  const legalSteps = getLegalPawnMoves(state, ai);
  if (legalSteps.length === 0) return null;

  // Immediate win check
  for (const step of legalSteps) {
    if (step.r === aiGoal) {
      return { kind: 'move', to: step };
    }
  }

  const currentAiDist = getShortestPathLength(state.walls, state.pawns[ai], aiGoal) ?? 99;
  const currentOppDist = getShortestPathLength(state.walls, state.pawns[opp], oppGoal) ?? 99;

  // Score all pawn moves
  const scoredPawnMoves = legalSteps
    .map((step) => {
      const nextDist = getShortestPathLength(state.walls, step, aiGoal) ?? 99;
      const centerBias = 0.08 * (4 - Math.abs(step.c - 4));
      return {
        action: { kind: 'move' as const, to: step },
        score: (currentOppDist - nextDist) * 10 + centerBias,
        nextDist,
      };
    })
    .sort((a, b) => b.score - a.score);

  const bestMove = scoredPawnMoves[0];

  // Decide whether to consider placing a tactical wall
  const shouldConsiderWall =
    state.wallsLeft[ai] > 0 &&
    (difficulty === 'hard'
      ? currentOppDist <= currentAiDist + 2 || currentOppDist <= 5
      : currentOppDist <= 4 && Math.random() < 0.55);

  if (!shouldConsiderWall) {
    if (difficulty === 'normal' && scoredPawnMoves.length > 1 && Math.random() < 0.18) {
      return scoredPawnMoves[1].action;
    }
    return bestMove.action;
  }

  // Evaluate candidate wall placements around opponent's immediate zone
  const oppPos = state.pawns[opp];
  let bestWallAction: CorridorAction | null = null;
  let bestWallGain = difficulty === 'hard' ? 1.5 : 2.2;

  const rMin = Math.max(0, oppPos.r - 2);
  const rMax = Math.min(CORRIDOR_WALL_SLOTS - 1, oppPos.r + 2);
  const cMin = Math.max(0, oppPos.c - 2);
  const cMax = Math.min(CORRIDOR_WALL_SLOTS - 1, oppPos.c + 2);

  for (let r = rMin; r <= rMax; r += 1) {
    for (let c = cMin; c <= cMax; c += 1) {
      for (const orientation of ['h', 'v'] as const) {
        if (!canPlaceWall(state, r, c, orientation, ai)) continue;

        const nextWalls: CorridorWall[] = [
          ...state.walls,
          { id: 'sim', r, c, orientation, owner: ai },
        ];
        const simOppDist = getShortestPathLength(nextWalls, oppPos, oppGoal);
        const simAiDist = getShortestPathLength(nextWalls, state.pawns[ai], aiGoal);
        if (simOppDist === null || simAiDist === null) continue;

        const oppDelta = simOppDist - currentOppDist;
        const aiDelta = simAiDist - currentAiDist;
        const netGain = oppDelta - aiDelta * 1.15;

        if (netGain > bestWallGain) {
          bestWallGain = netGain;
          bestWallAction = { kind: 'wall', r, c, orientation };
        }
      }
    }
  }

  if (bestWallAction) {
    return bestWallAction;
  }

  return bestMove.action;
}
