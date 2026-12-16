import assert from 'node:assert/strict';
import {
  createInitialChessState,
  getLegalMoves,
  getLegalMovesFromSquare,
  makeChessMove,
} from '../src/lib/games/chessEngine.ts';
import {
  applyCorridorAction,
  canPlaceWall,
  chooseCorridorAIMove,
  createInitialCorridorState,
  getLegalPawnMoves,
  getShortestPathLength,
} from '../src/lib/games/corridorEngine.ts';
import {
  RALLY_GOAL_MAX_Y,
  RALLY_GOAL_MIN_Y,
  RALLY_MAX_PUCK_SPEED,
  RALLY_PUCK_R,
  RALLY_TABLE_H,
  RALLY_TABLE_W,
  RALLY_WALL_PAD,
  RALLY_WIN_SCORE,
  computeRallyAITarget,
  createInitialRallyState,
  stepRallyPhysics,
} from '../src/lib/games/velvetRallyEngine.ts';
import {
  buildInviteUrl,
  buildPeerId,
  generateRoomCode,
  isOnlineMessage,
  isValidRoomCode,
  normalizeRoomCode,
  parseArcadeUrlParams,
} from '../src/lib/games/onlineRoom.ts';

// 1. ATELIER CHESS ENGINE SANITY PLAYTEST
{
  let s = createInitialChessState();
  const initialIds = new Set<string>();
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const p = s.board[r][c];
      if (p) initialIds.add(p.id);
    }
  }
  assert.equal(initialIds.size, 32, 'Chess starts with 32 unique persistent piece IDs');
  assert.equal(getLegalMoves(s).length, 20, 'Initial position has 20 legal moves');

  const playByCoords = (fr: number, fc: number, tr: number, tc: number) => {
    const move = getLegalMovesFromSquare(s, fr, fc).find(
      (m) => m.to.r === tr && m.to.c === tc,
    );
    assert.ok(move, `Expected legal move (${fr},${fc})->(${tr},${tc})`);
    s = makeChessMove(s, move);
  };
  playByCoords(6, 5, 5, 5); // f3
  playByCoords(1, 4, 3, 4); // e5
  playByCoords(6, 6, 4, 6); // g4
  playByCoords(0, 3, 4, 7); // Qh4#
  assert.equal(s.status, 'checkmate', 'Fools mate triggers checkmate');
  assert.equal(s.winner, 'b', 'Black wins Fools mate');

  s = createInitialChessState();
  const ePawnId = s.board[6][4]?.id;
  playByCoords(6, 4, 4, 4);
  playByCoords(1, 0, 2, 0);
  playByCoords(4, 4, 3, 4);
  playByCoords(1, 3, 3, 3);
  const epMove = getLegalMovesFromSquare(s, 3, 4).find(
    (m) => m.to.r === 2 && m.to.c === 3 && m.isEnPassant,
  );
  assert.ok(epMove, 'En passant move must be generated');
  s = makeChessMove(s, epMove);
  assert.equal(s.board[3][3], null, 'En passant captured pawn removed');
  assert.equal(s.board[2][3]?.id, ePawnId, 'Pawn retains persistent ID after en passant');
}

// 2. ATELIER CORRIDOR ENGINE SANITY PLAYTEST (BFS anti-trap + jumps + AI)
{
  let cState = createInitialCorridorState();
  assert.equal(getShortestPathLength(cState.walls, cState.pawns.p1, 0), 8);
  assert.equal(getShortestPathLength(cState.walls, cState.pawns.p2, 8), 8);
  assert.equal(getLegalPawnMoves(cState).length, 3, 'P1 starts with 3 legal moves');

  const seq: Array<{ r: number; c: number; orientation: 'h' | 'v' }> = [
    { r: 0, c: 0, orientation: 'h' },
    { r: 0, c: 2, orientation: 'h' },
    { r: 0, c: 4, orientation: 'h' },
    { r: 0, c: 6, orientation: 'h' },
  ];
  for (const w of seq) {
    assert.equal(canPlaceWall(cState, w.r, w.c, w.orientation), true);
    const next = applyCorridorAction(cState, { kind: 'wall', ...w });
    assert.ok(next);
    cState = next;
  }
  assert.equal(
    canPlaceWall(cState, 0, 7, 'v'),
    false,
    'BFS anti-trap MUST reject final wall that seals opponent off completely',
  );
  assert.equal(canPlaceWall(cState, 0, 1, 'h'), false, 'Partial overlap rejected');
  assert.equal(canPlaceWall(cState, 0, 0, 'v'), false, 'Perpendicular crossing rejected');

  const aiNormal = chooseCorridorAIMove(cState, 'normal');
  assert.ok(aiNormal && applyCorridorAction(cState, aiNormal), 'Corridor AI Normal valid');
  const aiHard = chooseCorridorAIMove(cState, 'hard');
  assert.ok(aiHard && applyCorridorAction(cState, aiHard), 'Corridor AI Hard valid');

  const jState = createInitialCorridorState();
  jState.pawns.p1 = { r: 4, c: 4 };
  jState.pawns.p2 = { r: 3, c: 4 };
  assert.ok(
    getLegalPawnMoves(jState, 'p1').some((m) => m.r === 2 && m.c === 4),
    'Straight jump over adjacent opponent allowed',
  );
}

// 3. VELVET RALLY PHYSICS & 120-FRAME CORNER-PINNING STRESS TEST
{
  // 3A. Top Wall Reflection & Speed Clamp
  const wallState = createInitialRallyState();
  wallState.servePause = 0;
  wallState.puck = { x: 400, y: 36, vx: 220, vy: -1800 };
  const wallRes = stepRallyPhysics(
    wallState,
    0.03,
    { x: 112, y: RALLY_TABLE_H / 2 },
    computeRallyAITarget(wallState, 'hard'),
  );
  assert.ok(
    wallRes.nextState.puck.y >= RALLY_WALL_PAD + RALLY_PUCK_R - 0.1,
    'Puck never tunnels through top wall',
  );
  assert.ok(wallRes.nextState.puck.vy > 0, 'Puck reflects cleanly off top wall');
  assert.ok(
    Math.hypot(wallRes.nextState.puck.vx, wallRes.nextState.puck.vy) <=
      RALLY_MAX_PUCK_SPEED + 1,
    'Puck speed clamped under max speed',
  );

  // 3B. 120-Frame (2-second) AI Corner-Pinning Stress Test (Top-Right Corner)
  let aiStress = createInitialRallyState();
  aiStress.servePause = 0;
  aiStress.puck = { x: RALLY_TABLE_W - 42, y: 42, vx: 40, vy: -40 };
  aiStress.right = { x: RALLY_TABLE_W - 88, y: 88, vx: 0, vy: 0 };

  let maxEscapeDistAI = 0;
  for (let frame = 0; frame < 120; frame += 1) {
    const aiTarget = computeRallyAITarget(aiStress, 'hard');
    const step = stepRallyPhysics(
      aiStress,
      1 / 60,
      { x: 112, y: RALLY_TABLE_H / 2 },
      aiTarget,
      790,
    );
    aiStress = step.nextState;

    assert.ok(Number.isFinite(aiStress.puck.x) && Number.isFinite(aiStress.puck.y), 'No NaN puck pos');
    assert.ok(
      aiStress.puck.y >= RALLY_WALL_PAD && aiStress.puck.y <= RALLY_TABLE_H - RALLY_WALL_PAD,
      'Puck stays within vertical stadium bounds during AI stress test',
    );
    const distFromCorner = Math.hypot(RALLY_TABLE_W - aiStress.puck.x, aiStress.puck.y);
    if (distFromCorner > maxEscapeDistAI) maxEscapeDistAI = distFromCorner;
  }
  assert.ok(
    maxEscapeDistAI > 140,
    `Puck must escape top-right AI corner cleanly (maxDist=${Math.round(maxEscapeDistAI)})`,
  );

  // 3C. 120-Frame (2-second) Player Push-Pinning Stress Test (Top-Left Corner)
  let pinStress = createInitialRallyState();
  pinStress.servePause = 0;
  pinStress.puck = { x: 48, y: 48, vx: -120, vy: -120 };
  pinStress.left = { x: 95, y: 95, vx: 0, vy: 0 };

  let maxEscapeDistPin = 0;
  for (let frame = 0; frame < 120; frame += 1) {
    // Player tries aggressively to shove mallet right into top-left corner
    const step = stepRallyPhysics(
      pinStress,
      1 / 60,
      { x: 20, y: 20 },
      { x: RALLY_TABLE_W - 112, y: RALLY_TABLE_H / 2 },
    );
    pinStress = step.nextState;

    assert.ok(Number.isFinite(pinStress.puck.x) && Number.isFinite(pinStress.puck.y), 'No NaN in pin stress');
    const distFromCorner = Math.hypot(pinStress.puck.x, pinStress.puck.y);
    if (distFromCorner > maxEscapeDistPin) maxEscapeDistPin = distFromCorner;
  }
  assert.ok(
    maxEscapeDistPin > 140,
    `Puck must escape aggressive top-left player pin cleanly (maxDist=${Math.round(maxEscapeDistPin)})`,
  );

  // 3D. Right Goal & Win Detection at 7 Points
  const goalState = createInitialRallyState();
  goalState.servePause = 0;
  goalState.score.left = RALLY_WIN_SCORE - 1;
  goalState.puck = {
    x: RALLY_TABLE_W - 4,
    y: (RALLY_GOAL_MIN_Y + RALLY_GOAL_MAX_Y) / 2,
    vx: 620,
    vy: 0,
  };
  const goalRes = stepRallyPhysics(
    goalState,
    0.03,
    { x: 112, y: RALLY_TABLE_H / 2 },
    { x: RALLY_TABLE_W - 112, y: RALLY_TABLE_H / 2 },
  );
  assert.equal(goalRes.nextState.score.left, RALLY_WIN_SCORE, 'Left reaches winning score 7');
  assert.equal(goalRes.nextState.winner, 'left', 'Left declared winner');
  assert.ok(goalRes.events.some((e) => e.type === 'gameover'), 'Gameover emitted on winning goal');
}

// 4. ONLINE ROOM PROTOCOL SANITY PLAYTEST
{
  const code = generateRoomCode();
  assert.equal(isValidRoomCode(code), true, `Generated room code valid: ${code}`);
  assert.equal(normalizeRoomCode('7429'), 'AMDZ-7429');
  assert.equal(normalizeRoomCode('amdz-7429'), 'AMDZ-7429');
  assert.equal(buildPeerId('rally', 'AMDZ-7429'), 'aflan-rally-amdz7429');

  const url = buildInviteUrl('rally', 'AMDZ-7429');
  assert.ok(url.includes('/games?game=rally&room=AMDZ-7429'));
  assert.deepEqual(parseArcadeUrlParams('?game=rally&room=amdz-7429'), {
    game: 'rally',
    room: 'AMDZ-7429',
  });
  assert.equal(isOnlineMessage({ type: 'hello', name: 'Aflan', role: 'host' }), true);
  assert.equal(isOnlineMessage({ type: 'invalid' }), false);
}

process.stdout.write('ALL_PLAYTEST_AND_STRESS_ASSERTIONS_PASSED\n');
