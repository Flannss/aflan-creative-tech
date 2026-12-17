export type RallySide = 'left' | 'right';
export type RallyAIDifficulty = 'normal' | 'hard';
export type RallyArenaVariant = 'classic' | 'pillars' | 'overdrive';
export type CornerIndex = 0 | 1 | 2 | 3; // 0: TL, 1: TR, 2: BL, 3: BR

export interface Vec2 {
  x: number;
  y: number;
}

export interface RallyMallet {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface RallyPuck {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface RallyImpactEvent {
  type: 'hit' | 'wall' | 'bumper' | 'goal' | 'gameover';
  x: number;
  y: number;
  speed?: number;
  cornerIndex?: CornerIndex;
  scorer?: RallySide;
}

export interface RallyState {
  left: RallyMallet;
  right: RallyMallet;
  puck: RallyPuck;
  score: Record<RallySide, number>;
  winner: RallySide | null;
  servePause: number;
  lastScorer: RallySide | null;
  stuckTimer: number;
  sparkCooldown: number;
  rallyCombo: number;
}

/**
 * Canonical Widescreen Stadium Logical Coordinates (16:10 landscape):
 * - Left side (`'left'`): Champagne Gold (Host / Local Player 1)
 * - Right side (`'right'`): Royal Burgundy (AI / Guest / Local Player 2)
 */
export const RALLY_TABLE_W = 800;
export const RALLY_TABLE_H = 500;
export const RALLY_WALL_PAD = 10;
export const RALLY_CORNER_CHAMFER = 64;
export const RALLY_GOAL_H = 192;
export const RALLY_GOAL_MIN_Y = (RALLY_TABLE_H - RALLY_GOAL_H) / 2;
export const RALLY_GOAL_MAX_Y = (RALLY_TABLE_H + RALLY_GOAL_H) / 2;
export const RALLY_MALLET_R = 32;
export const RALLY_PUCK_R = 19;
export const RALLY_WIN_SCORE = 7;
export const RALLY_MAX_PUCK_SPEED = 1060;
export const RALLY_OVERDRIVE_MAX_SPEED = 1260;
export const RALLY_OVERDRIVE_MIN_X = 335;
export const RALLY_OVERDRIVE_MAX_X = 465;
export const RALLY_PILLARS: ReadonlyArray<{ x: number; y: number; r: number }> = [
  { x: RALLY_TABLE_W / 2, y: 148, r: 24 },
  { x: RALLY_TABLE_W / 2, y: 352, r: 24 },
];

const SUBSTEPS = 4;
const PUCK_DRAG_RATE = 0.33; // Frame-rate independent exponential drag (~0.9945/frame at 60Hz)
const INV_SQRT2 = Math.SQRT1_2;
const INNER_L = RALLY_WALL_PAD;
const INNER_R = RALLY_TABLE_W - RALLY_WALL_PAD;
const INNER_T = RALLY_WALL_PAD;
const INNER_B = RALLY_TABLE_H - RALLY_WALL_PAD;

interface CornerPlane {
  index: CornerIndex;
  nx: number;
  ny: number;
  signedDist: (x: number, y: number) => number;
}

const CORNER_PLANES: readonly CornerPlane[] = [
  {
    index: 0, // Top-Left
    nx: INV_SQRT2,
    ny: INV_SQRT2,
    signedDist: (x, y) => (x - INNER_L + (y - INNER_T) - RALLY_CORNER_CHAMFER) * INV_SQRT2,
  },
  {
    index: 1, // Top-Right
    nx: -INV_SQRT2,
    ny: INV_SQRT2,
    signedDist: (x, y) => (INNER_R - x + (y - INNER_T) - RALLY_CORNER_CHAMFER) * INV_SQRT2,
  },
  {
    index: 2, // Bottom-Left
    nx: INV_SQRT2,
    ny: -INV_SQRT2,
    signedDist: (x, y) => (x - INNER_L + (INNER_B - y) - RALLY_CORNER_CHAMFER) * INV_SQRT2,
  },
  {
    index: 3, // Bottom-Right
    nx: -INV_SQRT2,
    ny: -INV_SQRT2,
    signedDist: (x, y) => (INNER_R - x + (INNER_B - y) - RALLY_CORNER_CHAMFER) * INV_SQRT2,
  },
];

export function createInitialRallyState(): RallyState {
  return {
    left: { x: 112, y: RALLY_TABLE_H / 2, vx: 0, vy: 0 },
    right: { x: RALLY_TABLE_W - 112, y: RALLY_TABLE_H / 2, vx: 0, vy: 0 },
    puck: { x: RALLY_TABLE_W / 2, y: RALLY_TABLE_H / 2, vx: 0, vy: 0 },
    score: { left: 0, right: 0 },
    winner: null,
    servePause: 0.42,
    lastScorer: null,
    stuckTimer: 0,
    sparkCooldown: 0,
    rallyCombo: 0,
  };
}

function clampPointOutOfCorners(x: number, y: number, radius: number): Vec2 {
  let px = x;
  let py = y;
  for (const plane of CORNER_PLANES) {
    const d = plane.signedDist(px, py);
    if (d < radius) {
      const push = radius - d;
      px += plane.nx * push;
      py += plane.ny * push;
    }
  }
  return { x: px, y: py };
}

export function clampMalletTarget(side: RallySide, x: number, y: number): Vec2 {
  const minY = INNER_T + RALLY_MALLET_R;
  const maxY = INNER_B - RALLY_MALLET_R;
  let clampedY = Math.max(minY, Math.min(maxY, y));

  let clampedX: number;
  if (side === 'left') {
    const minX = INNER_L + RALLY_MALLET_R;
    const maxX = RALLY_TABLE_W / 2 - RALLY_MALLET_R - 4;
    clampedX = Math.max(minX, Math.min(maxX, x));
  } else {
    const minX = RALLY_TABLE_W / 2 + RALLY_MALLET_R + 4;
    const maxX = INNER_R - RALLY_MALLET_R;
    clampedX = Math.max(minX, Math.min(maxX, x));
  }

  // Keep mallets outside 45-degree corner bumpers so they can never wedge into corner pockets
  const cornerSafe = clampPointOutOfCorners(clampedX, clampedY, RALLY_MALLET_R + 4);
  clampedY = Math.max(minY, Math.min(maxY, cornerSafe.y));
  if (side === 'left') {
    clampedX = Math.max(
      INNER_L + RALLY_MALLET_R,
      Math.min(RALLY_TABLE_W / 2 - RALLY_MALLET_R - 4, cornerSafe.x),
    );
  } else {
    clampedX = Math.max(
      RALLY_TABLE_W / 2 + RALLY_MALLET_R + 4,
      Math.min(INNER_R - RALLY_MALLET_R, cornerSafe.x),
    );
  }

  return { x: clampedX, y: clampedY };
}

/**
 * Predicts puck Y coordinate when reaching `targetX` accounting for top/bottom wall bounces.
 */
function predictPuckYAtX(puck: RallyPuck, targetX: number): number {
  if (Math.abs(puck.vx) < 28) return puck.y;
  const time = (targetX - puck.x) / puck.vx;
  if (time <= 0 || time > 1.8) return puck.y;

  const minY = INNER_T + RALLY_PUCK_R;
  const maxY = INNER_B - RALLY_PUCK_R;
  const span = maxY - minY;

  let raw = puck.y + puck.vy * time - minY;
  while (raw < 0 || raw > span) {
    if (raw < 0) raw = -raw;
    if (raw > span) raw = 2 * span - raw;
  }
  return minY + raw;
}

/**
 * Smart Anti-Pinning AI for the Right Side (`'right'`):
 * Retreats cleanly to defensive goal center whenever puck enters extreme right corners
 * or slips behind the AI mallet, preventing corner-pinning deadlocks completely.
 */
export function computeRallyAITarget(
  state: RallyState,
  difficulty: RallyAIDifficulty,
): Vec2 {
  const { puck, right } = state;
  const homeX = difficulty === 'hard' ? RALLY_TABLE_W - 118 : RALLY_TABLE_W - 102;
  const inExtremeRightCorner =
    puck.x > RALLY_TABLE_W - 115 && (puck.y < 115 || puck.y > RALLY_TABLE_H - 115);
  const puckBehindMallet = puck.x > right.x + 8;

  // Anti-pinning retreat: give the puck open room to bounce off the 45-degree corner bumper
  if (inExtremeRightCorner || puckBehindMallet) {
    const guardY = RALLY_TABLE_H / 2 + (puck.y - RALLY_TABLE_H / 2) * 0.28;
    return clampMalletTarget('right', RALLY_TABLE_W - 135, guardY);
  }

  const puckInRightHalf = puck.x > RALLY_TABLE_W / 2 - 22;
  const puckMovingRight = puck.vx > 18;

  if (!puckInRightHalf && !puckMovingRight) {
    return clampMalletTarget(
      'right',
      homeX,
      RALLY_TABLE_H / 2 + (puck.y - RALLY_TABLE_H / 2) * 0.36,
    );
  }

  if (puckInRightHalf) {
    const leadY =
      difficulty === 'hard'
        ? predictPuckYAtX(puck, Math.min(RALLY_TABLE_W - 76, puck.x + 24))
        : puck.y;

    const strikeX =
      difficulty === 'hard'
        ? Math.max(RALLY_TABLE_W / 2 + RALLY_MALLET_R + 10, puck.x - 10)
        : Math.max(RALLY_TABLE_W / 2 + RALLY_MALLET_R + 22, puck.x + 8);

    return clampMalletTarget('right', strikeX, leadY);
  }

  // Puck heading right from left half: align on intercept line
  const interceptX = difficulty === 'hard' ? RALLY_TABLE_W - 136 : RALLY_TABLE_W - 112;
  const predictedY =
    difficulty === 'hard' ? predictPuckYAtX(puck, interceptX) : puck.y;
  return clampMalletTarget('right', interceptX, predictedY);
}

function clampPuckSpeed(
  puck: RallyPuck,
  maxSpeed = RALLY_MAX_PUCK_SPEED,
): void {
  const speed = Math.hypot(puck.vx, puck.vy);
  if (!Number.isFinite(speed) || speed === 0) {
    if (!Number.isFinite(puck.vx)) puck.vx = 0;
    if (!Number.isFinite(puck.vy)) puck.vy = 0;
    return;
  }
  if (speed > maxSpeed) {
    const scale = maxSpeed / speed;
    puck.vx *= scale;
    puck.vy *= scale;
  }
}

function resolvePillarCollisions(
  puck: RallyPuck,
  maxSpeed: number,
): RallyImpactEvent | null {
  for (const pillar of RALLY_PILLARS) {
    const dx = puck.x - pillar.x;
    const dy = puck.y - pillar.y;
    const minDist = pillar.r + RALLY_PUCK_R;
    const distSq = dx * dx + dy * dy;
    if (distSq < minDist * minDist) {
      const dist = Math.sqrt(distSq) || 0.001;
      const nx = dx / dist;
      const ny = dy / dist;
      const overlap = minDist - dist + 0.6;
      puck.x += nx * overlap;
      puck.y += ny * overlap;

      const vn = puck.vx * nx + puck.vy * ny;
      if (vn < 0) {
        const restitution = 1.08;
        puck.vx -= (1 + restitution) * vn * nx;
        puck.vy -= (1 + restitution) * vn * ny;
      }

      const newVn = puck.vx * nx + puck.vy * ny;
      if (newVn < 260) {
        const boost = 260 - newVn;
        puck.vx += nx * boost;
        puck.vy += ny * boost;
      }

      clampPuckSpeed(puck, maxSpeed);
      return {
        type: 'bumper',
        x: pillar.x + nx * pillar.r,
        y: pillar.y + ny * pillar.r,
        speed: Math.hypot(puck.vx, puck.vy),
      };
    }
  }
  return null;
}

function nearestCornerIndex(x: number, y: number): CornerIndex {
  const isRight = x >= RALLY_TABLE_W / 2;
  const isBottom = y >= RALLY_TABLE_H / 2;
  if (!isRight && !isBottom) return 0;
  if (isRight && !isBottom) return 1;
  if (!isRight && isBottom) return 2;
  return 3;
}

function resolveCornerBumpersForPuck(puck: RallyPuck): RallyImpactEvent | null {
  for (const plane of CORNER_PLANES) {
    const d = plane.signedDist(puck.x, puck.y);
    if (d < RALLY_PUCK_R) {
      const push = RALLY_PUCK_R - d + 0.6;
      puck.x += plane.nx * push;
      puck.y += plane.ny * push;

      const vn = puck.vx * plane.nx + puck.vy * plane.ny;
      if (vn < 0) {
        // Active corner bumper bounce (restitution = 1.08) guarantees energetic escape
        const restitution = 1.08;
        puck.vx -= (1 + restitution) * vn * plane.nx;
        puck.vy -= (1 + restitution) * vn * plane.ny;
      }

      // Enforce minimum outward normal velocity so puck never rolls dead along bumper
      const newVn = puck.vx * plane.nx + puck.vy * plane.ny;
      if (newVn < 245) {
        const boost = 245 - newVn;
        puck.vx += plane.nx * boost;
        puck.vy += plane.ny * boost;
      }

      clampPuckSpeed(puck);
      return {
        type: 'bumper',
        cornerIndex: plane.index,
        x: puck.x - plane.nx * RALLY_PUCK_R,
        y: puck.y - plane.ny * RALLY_PUCK_R,
        speed: Math.hypot(puck.vx, puck.vy),
      };
    }
  }
  return null;
}

function resolveMalletPuckCollision(
  mallet: RallyMallet,
  puck: RallyPuck,
): RallyImpactEvent | null {
  const dx = puck.x - mallet.x;
  const dy = puck.y - mallet.y;
  const minDist = RALLY_MALLET_R + RALLY_PUCK_R;
  const distSq = dx * dx + dy * dy;

  if (distSq >= minDist * minDist) return null;

  const dist = Math.sqrt(distSq) || 0.001;
  const nx = dx / dist;
  const ny = dy / dist;

  const overlap = minDist - dist + 0.5;
  puck.x += nx * overlap;
  puck.y += ny * overlap;

  const rvx = puck.vx - mallet.vx;
  const rvy = puck.vy - mallet.vy;
  const velAlongNormal = rvx * nx + rvy * ny;

  if (velAlongNormal < 0) {
    const restitution = 0.94;
    const impulse = -(1 + restitution) * velAlongNormal;
    puck.vx += nx * impulse + mallet.vx * 0.44;
    puck.vy += ny * impulse + mallet.vy * 0.44;
  } else {
    puck.vx += nx * 195 + mallet.vx * 0.55;
    puck.vy += ny * 195 + mallet.vy * 0.55;
  }

  const speed = Math.hypot(puck.vx, puck.vy);
  if (speed < 290) {
    puck.vx = nx * 330;
    puck.vy = ny * 330;
  }

  clampPuckSpeed(puck);

  return {
    type: 'hit',
    x: mallet.x + nx * RALLY_MALLET_R,
    y: mallet.y + ny * RALLY_MALLET_R,
    speed: Math.hypot(puck.vx, puck.vy),
  };
}

/**
 * Anti-pinning safety resolver: if wall/bumper clamping forced the puck back into
 * residual overlap (> 0.5px) with a mallet, separate the mallet back and fire an
 * inward escape impulse toward table center so pinning is physically impossible.
 */
function resolveAntiPinning(
  side: RallySide,
  mallet: RallyMallet,
  puck: RallyPuck,
): boolean {
  const dx = puck.x - mallet.x;
  const dy = puck.y - mallet.y;
  const minDist = RALLY_MALLET_R + RALLY_PUCK_R;
  const dist = Math.hypot(dx, dy);
  const residualOverlap = minDist - dist;

  if (residualOverlap <= 0.5) return false;

  // Direction strictly inward toward stadium center
  const toCenterX = RALLY_TABLE_W / 2 - puck.x;
  const toCenterY = RALLY_TABLE_H / 2 - puck.y;
  const centerDist = Math.hypot(toCenterX, toCenterY) || 1;
  const cx = toCenterX / centerDist;
  const cy = toCenterY / centerDist;

  // Push mallet back slightly and propel puck cleanly inward
  const pushedMallet = clampMalletTarget(
    side,
    mallet.x - cx * (residualOverlap + 6),
    mallet.y - cy * (residualOverlap + 6),
  );
  mallet.x = pushedMallet.x;
  mallet.y = pushedMallet.y;

  puck.x += cx * (residualOverlap + 4);
  puck.y += cy * (residualOverlap + 4);
  puck.vx = cx * 420;
  puck.vy = cy * 420;
  clampPuckSpeed(puck);
  return true;
}

function moveMalletTowards(
  mallet: RallyMallet,
  side: RallySide,
  target: Vec2,
  maxSpeed: number,
  dt: number,
): void {
  const clamped = clampMalletTarget(side, target.x, target.y);
  const dx = clamped.x - mallet.x;
  const dy = clamped.y - mallet.y;
  const dist = Math.hypot(dx, dy);
  const maxStep = maxSpeed * dt;

  const prevX = mallet.x;
  const prevY = mallet.y;

  if (dist <= maxStep || maxStep <= 0) {
    mallet.x = clamped.x;
    mallet.y = clamped.y;
  } else {
    mallet.x += (dx / dist) * maxStep;
    mallet.y += (dy / dist) * maxStep;
  }

  mallet.vx = dt > 0 ? (mallet.x - prevX) / dt : 0;
  mallet.vy = dt > 0 ? (mallet.y - prevY) / dt : 0;
}

/**
 * Advances Velvet Rally physics by `rawDt` seconds using 4 substeps,
 * 45-degree active corner bumpers, anti-pinning impulse, and a corner-unstuck watchdog.
 */
export function stepRallyPhysics(
  state: RallyState,
  rawDt: number,
  leftTarget: Vec2,
  rightTarget: Vec2,
  rightMaxSpeed = 1650,
  leftMaxSpeed = 1850,
  arenaVariant: RallyArenaVariant = 'classic',
): { nextState: RallyState; events: RallyImpactEvent[] } {
  const dt = Math.min(0.05, Math.max(0.001, rawDt));
  const maxSpeed =
    arenaVariant === 'overdrive' ? RALLY_OVERDRIVE_MAX_SPEED : RALLY_MAX_PUCK_SPEED;
  const events: RallyImpactEvent[] = [];

  const next: RallyState = {
    left: { ...state.left },
    right: { ...state.right },
    puck: { ...state.puck },
    score: { ...state.score },
    winner: state.winner,
    servePause: state.servePause,
    lastScorer: state.lastScorer,
    stuckTimer: state.stuckTimer,
    sparkCooldown: Math.max(0, state.sparkCooldown - dt),
    rallyCombo: state.rallyCombo,
  };

  if (next.winner !== null) {
    return { nextState: next, events };
  }

  const pushThrottledEvent = (ev: RallyImpactEvent | null) => {
    if (!ev) return;
    if (ev.type === 'goal' || ev.type === 'gameover') {
      events.push(ev);
      return;
    }
    if (next.sparkCooldown <= 0) {
      events.push(ev);
      next.sparkCooldown = 0.055;
    }
  };

  if (next.servePause > 0) {
    next.servePause = Math.max(0, next.servePause - dt);
    next.stuckTimer = 0;
    moveMalletTowards(next.left, 'left', leftTarget, leftMaxSpeed, dt);
    moveMalletTowards(next.right, 'right', rightTarget, rightMaxSpeed, dt);
    return { nextState: next, events };
  }

  const subDt = dt / SUBSTEPS;
  const subFriction = Math.exp(-PUCK_DRAG_RATE * subDt);

  for (let step = 0; step < SUBSTEPS; step += 1) {
    moveMalletTowards(next.left, 'left', leftTarget, leftMaxSpeed, subDt);
    moveMalletTowards(next.right, 'right', rightTarget, rightMaxSpeed, subDt);

    next.puck.x += next.puck.vx * subDt;
    next.puck.y += next.puck.vy * subDt;
    next.puck.vx *= subFriction;
    next.puck.vy *= subFriction;

    // Mallet impacts first
    const leftHit = resolveMalletPuckCollision(next.left, next.puck);
    if (leftHit) {
      next.rallyCombo += 1;
      if (arenaVariant === 'overdrive') {
        next.puck.vx *= 1.06;
        next.puck.vy *= 1.06;
        clampPuckSpeed(next.puck, maxSpeed);
      }
      pushThrottledEvent(leftHit);
    }

    const rightHit = resolveMalletPuckCollision(next.right, next.puck);
    if (rightHit) {
      next.rallyCombo += 1;
      if (arenaVariant === 'overdrive') {
        next.puck.vx *= 1.06;
        next.puck.vy *= 1.06;
        clampPuckSpeed(next.puck, maxSpeed);
      }
      pushThrottledEvent(rightHit);
    }

    // Arena-specific dynamics
    if (arenaVariant === 'pillars') {
      pushThrottledEvent(resolvePillarCollisions(next.puck, maxSpeed));
    } else if (
      arenaVariant === 'overdrive' &&
      next.puck.x >= RALLY_OVERDRIVE_MIN_X &&
      next.puck.x <= RALLY_OVERDRIVE_MAX_X
    ) {
      const boost = 1 + 0.55 * subDt;
      next.puck.vx *= boost;
      next.puck.vy *= boost;
      clampPuckSpeed(next.puck, maxSpeed);
    }

    // Top / Bottom boundary walls
    const minPuckY = INNER_T + RALLY_PUCK_R;
    const maxPuckY = INNER_B - RALLY_PUCK_R;
    if (next.puck.y < minPuckY) {
      next.puck.y = minPuckY;
      next.puck.vy = Math.abs(next.puck.vy) * 0.95;
      pushThrottledEvent({ type: 'wall', x: next.puck.x, y: INNER_T });
    } else if (next.puck.y > maxPuckY) {
      next.puck.y = maxPuckY;
      next.puck.vy = -Math.abs(next.puck.vy) * 0.95;
      pushThrottledEvent({ type: 'wall', x: next.puck.x, y: INNER_B });
    }

    // Left / Right boundary walls vs Goal Mouths
    const inGoalY =
      next.puck.y > RALLY_GOAL_MIN_Y + RALLY_PUCK_R * 0.35 &&
      next.puck.y < RALLY_GOAL_MAX_Y - RALLY_PUCK_R * 0.35;

    const minPuckX = INNER_L + RALLY_PUCK_R;
    const maxPuckX = INNER_R - RALLY_PUCK_R;

    if (!inGoalY) {
      if (next.puck.x < minPuckX) {
        next.puck.x = minPuckX;
        next.puck.vx = Math.abs(next.puck.vx) * 0.95;
        pushThrottledEvent({ type: 'wall', x: INNER_L, y: next.puck.y });
      } else if (next.puck.x > maxPuckX) {
        next.puck.x = maxPuckX;
        next.puck.vx = -Math.abs(next.puck.vx) * 0.95;
        pushThrottledEvent({ type: 'wall', x: INNER_R, y: next.puck.y });
      }
    } else {
      // Right goal scored by Left player (Champagne)
      if (next.puck.x > RALLY_TABLE_W + RALLY_PUCK_R * 0.55) {
        next.score.left += 1;
        next.lastScorer = 'left';
        const won = next.score.left >= RALLY_WIN_SCORE;
        next.winner = won ? 'left' : null;
        events.push({
          type: won ? 'gameover' : 'goal',
          x: RALLY_TABLE_W - 14,
          y: next.puck.y,
          scorer: 'left',
        });
        next.puck = { x: RALLY_TABLE_W * 0.62, y: RALLY_TABLE_H / 2, vx: 0, vy: 0 };
        next.left = { x: 112, y: RALLY_TABLE_H / 2, vx: 0, vy: 0 };
        next.right = { x: RALLY_TABLE_W - 112, y: RALLY_TABLE_H / 2, vx: 0, vy: 0 };
        next.servePause = 0.72;
        next.stuckTimer = 0;
        next.rallyCombo = 0;
        break;
      }

      // Left goal scored by Right player (Burgundy)
      if (next.puck.x < -RALLY_PUCK_R * 0.55) {
        next.score.right += 1;
        next.lastScorer = 'right';
        const won = next.score.right >= RALLY_WIN_SCORE;
        next.winner = won ? 'right' : null;
        events.push({
          type: won ? 'gameover' : 'goal',
          x: 14,
          y: next.puck.y,
          scorer: 'right',
        });
        next.puck = { x: RALLY_TABLE_W * 0.38, y: RALLY_TABLE_H / 2, vx: 0, vy: 0 };
        next.left = { x: 112, y: RALLY_TABLE_H / 2, vx: 0, vy: 0 };
        next.right = { x: RALLY_TABLE_W - 112, y: RALLY_TABLE_H / 2, vx: 0, vy: 0 };
        next.servePause = 0.72;
        next.stuckTimer = 0;
        next.rallyCombo = 0;
        break;
      }
    }

    // 45-degree Active Corner Bumpers
    pushThrottledEvent(resolveCornerBumpersForPuck(next.puck));

    // Anti-Pinning check: if clamping pushed puck back into mallet, fire escape impulse
    const unpinnedL = resolveAntiPinning('left', next.left, next.puck);
    const unpinnedR = resolveAntiPinning('right', next.right, next.puck);
    if (unpinnedL || unpinnedR) {
      pushThrottledEvent({
        type: 'bumper',
        cornerIndex: nearestCornerIndex(next.puck.x, next.puck.y),
        x: next.puck.x,
        y: next.puck.y,
      });
    }

    // Final safety bounds clamp outside goals
    if (!inGoalY) {
      next.puck.x = Math.max(minPuckX, Math.min(maxPuckX, next.puck.x));
    }
    next.puck.y = Math.max(minPuckY, Math.min(maxPuckY, next.puck.y));
    clampPuckSpeed(next.puck, maxSpeed);
  }

  // Corner-Unstuck Watchdog: if puck stalls near any edge/corner > 0.35s, trigger Corner Kicker Pulse
  const puckSpeed = Math.hypot(next.puck.vx, next.puck.vy);
  const nearEdgeOrCorner =
    next.puck.x < 105 ||
    next.puck.x > RALLY_TABLE_W - 105 ||
    next.puck.y < 95 ||
    next.puck.y > RALLY_TABLE_H - 95;

  if (nearEdgeOrCorner && puckSpeed < 120) {
    next.stuckTimer += dt;
    if (next.stuckTimer >= 0.35) {
      next.stuckTimer = 0;
      const toCX = RALLY_TABLE_W / 2 - next.puck.x;
      const toCY = RALLY_TABLE_H / 2 - next.puck.y;
      const len = Math.hypot(toCX, toCY) || 1;
      next.puck.vx = (toCX / len) * 390;
      next.puck.vy = (toCY / len) * 390;
      events.push({
        type: 'bumper',
        cornerIndex: nearestCornerIndex(next.puck.x, next.puck.y),
        x: next.puck.x,
        y: next.puck.y,
        speed: 390,
      });
    }
  } else {
    next.stuckTimer = Math.max(0, next.stuckTimer - dt * 2.5);
  }

  return { nextState: next, events };
}
