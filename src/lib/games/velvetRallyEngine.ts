export type RallySide = 'bottom' | 'top';
export type RallyAIDifficulty = 'normal' | 'hard';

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
  type: 'hit' | 'wall' | 'goal' | 'gameover';
  x: number;
  y: number;
  scorer?: RallySide;
}

export interface RallyState {
  bottom: RallyMallet;
  top: RallyMallet;
  puck: RallyPuck;
  score: Record<RallySide, number>;
  winner: RallySide | null;
  servePause: number;
  lastScorer: RallySide | null;
}

export const RALLY_TABLE_W = 500;
export const RALLY_TABLE_H = 800;
export const RALLY_GOAL_W = 192;
export const RALLY_GOAL_MIN_X = (RALLY_TABLE_W - RALLY_GOAL_W) / 2;
export const RALLY_GOAL_MAX_X = (RALLY_TABLE_W + RALLY_GOAL_W) / 2;
export const RALLY_MALLET_R = 34;
export const RALLY_PUCK_R = 20;
export const RALLY_WIN_SCORE = 7;
export const RALLY_MAX_PUCK_SPEED = 980;
export const RALLY_WALL_PAD = 8;

const SUBSTEPS = 4;
const PUCK_FRICTION_PER_FRAME = 0.9945;

export function createInitialRallyState(): RallyState {
  return {
    bottom: { x: RALLY_TABLE_W / 2, y: RALLY_TABLE_H - 110, vx: 0, vy: 0 },
    top: { x: RALLY_TABLE_W / 2, y: 110, vx: 0, vy: 0 },
    puck: { x: RALLY_TABLE_W / 2, y: RALLY_TABLE_H / 2, vx: 0, vy: 0 },
    score: { bottom: 0, top: 0 },
    winner: null,
    servePause: 0.45,
    lastScorer: null,
  };
}

export function clampMalletTarget(side: RallySide, x: number, y: number): Vec2 {
  const minX = RALLY_WALL_PAD + RALLY_MALLET_R;
  const maxX = RALLY_TABLE_W - RALLY_WALL_PAD - RALLY_MALLET_R;
  const clampedX = Math.max(minX, Math.min(maxX, x));

  if (side === 'bottom') {
    const minY = RALLY_TABLE_H / 2 + RALLY_MALLET_R + 4;
    const maxY = RALLY_TABLE_H - RALLY_WALL_PAD - RALLY_MALLET_R;
    return { x: clampedX, y: Math.max(minY, Math.min(maxY, y)) };
  }

  const minY = RALLY_WALL_PAD + RALLY_MALLET_R;
  const maxY = RALLY_TABLE_H / 2 - RALLY_MALLET_R - 4;
  return { x: clampedX, y: Math.max(minY, Math.min(maxY, y)) };
}

/**
 * Predicts puck X coordinate at target Y accounting for 1 side-wall reflection.
 */
function predictPuckXAtY(puck: RallyPuck, targetY: number): number {
  if (Math.abs(puck.vy) < 25) return puck.x;
  const time = (targetY - puck.y) / puck.vy;
  if (time <= 0 || time > 1.8) return puck.x;

  const minX = RALLY_WALL_PAD + RALLY_PUCK_R;
  const maxX = RALLY_TABLE_W - RALLY_WALL_PAD - RALLY_PUCK_R;
  const span = maxX - minX;

  let raw = puck.x + puck.vx * time - minX;
  while (raw < 0 || raw > span) {
    if (raw < 0) raw = -raw;
    if (raw > span) raw = 2 * span - raw;
  }
  return minX + raw;
}

export function computeRallyAITarget(
  state: RallyState,
  difficulty: RallyAIDifficulty,
): Vec2 {
  const { puck, top } = state;
  const homeY = difficulty === 'hard' ? 112 : 98;
  const puckInTopHalf = puck.y < RALLY_TABLE_H / 2 + 24;
  const puckMovingUp = puck.vy < -15;

  if (!puckInTopHalf && !puckMovingUp) {
    return clampMalletTarget('top', RALLY_TABLE_W / 2 + (puck.x - RALLY_TABLE_W / 2) * 0.35, homeY);
  }

  if (puckInTopHalf) {
    const leadX =
      difficulty === 'hard'
        ? predictPuckXAtY(puck, Math.max(70, puck.y - 26))
        : puck.x;

    // If puck gets trapped behind AI mallet, pull back slightly to clear
    if (puck.y < top.y - 12) {
      return clampMalletTarget('top', leadX, Math.max(RALLY_WALL_PAD + RALLY_MALLET_R, puck.y - 28));
    }

    const attackY =
      difficulty === 'hard'
        ? Math.min(RALLY_TABLE_H / 2 - RALLY_MALLET_R - 8, puck.y + 8)
        : Math.min(RALLY_TABLE_H / 2 - RALLY_MALLET_R - 20, puck.y - 6);

    return clampMalletTarget('top', leadX, attackY);
  }

  // Puck heading upward from bottom half: position on intercept line
  const interceptY = difficulty === 'hard' ? 132 : 108;
  const predictedX =
    difficulty === 'hard' ? predictPuckXAtY(puck, interceptY) : puck.x;
  return clampMalletTarget('top', predictedX, interceptY);
}

function clampPuckSpeed(puck: RallyPuck): void {
  const speed = Math.hypot(puck.vx, puck.vy);
  if (speed > RALLY_MAX_PUCK_SPEED) {
    const scale = RALLY_MAX_PUCK_SPEED / speed;
    puck.vx *= scale;
    puck.vy *= scale;
  }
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

  // Separate puck strictly outside mallet radius
  const overlap = minDist - dist + 0.5;
  puck.x += nx * overlap;
  puck.y += ny * overlap;

  // Relative velocity along normal
  const rvx = puck.vx - mallet.vx;
  const rvy = puck.vy - mallet.vy;
  const velAlongNormal = rvx * nx + rvy * ny;

  if (velAlongNormal < 0) {
    const restitution = 0.92;
    const impulse = -(1 + restitution) * velAlongNormal;
    puck.vx += nx * impulse + mallet.vx * 0.42;
    puck.vy += ny * impulse + mallet.vy * 0.42;
  } else {
    puck.vx += nx * 180 + mallet.vx * 0.55;
    puck.vy += ny * 180 + mallet.vy * 0.55;
  }

  // Ensure crisp rebound feel even on gentle touches
  const speed = Math.hypot(puck.vx, puck.vy);
  if (speed < 280) {
    puck.vx = nx * 320;
    puck.vy = ny * 320;
  }

  clampPuckSpeed(puck);

  return {
    type: 'hit',
    x: mallet.x + nx * RALLY_MALLET_R,
    y: mallet.y + ny * RALLY_MALLET_R,
  };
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
 * Advances Velvet Rally physics by `rawDt` seconds using 4 substeps to prevent tunneling.
 * Mutates a cloned state cleanly or returns updated state + collision/goal events.
 */
export function stepRallyPhysics(
  state: RallyState,
  rawDt: number,
  bottomTarget: Vec2,
  topTarget: Vec2,
  topMaxSpeed = 1650,
  bottomMaxSpeed = 1850,
): { nextState: RallyState; events: RallyImpactEvent[] } {
  const dt = Math.min(0.033, Math.max(0.001, rawDt));
  const events: RallyImpactEvent[] = [];

  const next: RallyState = {
    bottom: { ...state.bottom },
    top: { ...state.top },
    puck: { ...state.puck },
    score: { ...state.score },
    winner: state.winner,
    servePause: state.servePause,
    lastScorer: state.lastScorer,
  };

  if (next.winner !== null) {
    return { nextState: next, events };
  }

  if (next.servePause > 0) {
    next.servePause = Math.max(0, next.servePause - dt);
    moveMalletTowards(next.bottom, 'bottom', bottomTarget, bottomMaxSpeed, dt);
    moveMalletTowards(next.top, 'top', topTarget, topMaxSpeed, dt);
    return { nextState: next, events };
  }

  const subDt = dt / SUBSTEPS;
  const subFriction = Math.pow(PUCK_FRICTION_PER_FRAME, (subDt * 60));

  for (let step = 0; step < SUBSTEPS; step += 1) {
    moveMalletTowards(next.bottom, 'bottom', bottomTarget, bottomMaxSpeed, subDt);
    moveMalletTowards(next.top, 'top', topTarget, topMaxSpeed, subDt);

    next.puck.x += next.puck.vx * subDt;
    next.puck.y += next.puck.vy * subDt;
    next.puck.vx *= subFriction;
    next.puck.vy *= subFriction;

    // Left / right boundary walls
    const minPuckX = RALLY_WALL_PAD + RALLY_PUCK_R;
    const maxPuckX = RALLY_TABLE_W - RALLY_WALL_PAD - RALLY_PUCK_R;
    if (next.puck.x < minPuckX) {
      next.puck.x = minPuckX;
      next.puck.vx = Math.abs(next.puck.vx) * 0.94;
      events.push({ type: 'wall', x: RALLY_WALL_PAD, y: next.puck.y });
    } else if (next.puck.x > maxPuckX) {
      next.puck.x = maxPuckX;
      next.puck.vx = -Math.abs(next.puck.vx) * 0.94;
      events.push({ type: 'wall', x: RALLY_TABLE_W - RALLY_WALL_PAD, y: next.puck.y });
    }

    // Top / bottom boundary walls vs goal mouths
    const inGoalX =
      next.puck.x > RALLY_GOAL_MIN_X + RALLY_PUCK_R * 0.35 &&
      next.puck.x < RALLY_GOAL_MAX_X - RALLY_PUCK_R * 0.35;

    const minPuckY = RALLY_WALL_PAD + RALLY_PUCK_R;
    const maxPuckY = RALLY_TABLE_H - RALLY_WALL_PAD - RALLY_PUCK_R;

    if (!inGoalX) {
      if (next.puck.y < minPuckY) {
        next.puck.y = minPuckY;
        next.puck.vy = Math.abs(next.puck.vy) * 0.94;
        events.push({ type: 'wall', x: next.puck.x, y: RALLY_WALL_PAD });
      } else if (next.puck.y > maxPuckY) {
        next.puck.y = maxPuckY;
        next.puck.vy = -Math.abs(next.puck.vy) * 0.94;
        events.push({ type: 'wall', x: next.puck.x, y: RALLY_TABLE_H - RALLY_WALL_PAD });
      }
    } else {
      // Check goal scored
      if (next.puck.y < -RALLY_PUCK_R * 0.55) {
        next.score.bottom += 1;
        next.lastScorer = 'bottom';
        const won = next.score.bottom >= RALLY_WIN_SCORE;
        next.winner = won ? 'bottom' : null;
        events.push({
          type: won ? 'gameover' : 'goal',
          x: next.puck.x,
          y: 12,
          scorer: 'bottom',
        });
        next.puck = { x: RALLY_TABLE_W / 2, y: RALLY_TABLE_H * 0.38, vx: 0, vy: 0 };
        next.bottom = { x: RALLY_TABLE_W / 2, y: RALLY_TABLE_H - 110, vx: 0, vy: 0 };
        next.top = { x: RALLY_TABLE_W / 2, y: 110, vx: 0, vy: 0 };
        next.servePause = 0.72;
        break;
      }

      if (next.puck.y > RALLY_TABLE_H + RALLY_PUCK_R * 0.55) {
        next.score.top += 1;
        next.lastScorer = 'top';
        const won = next.score.top >= RALLY_WIN_SCORE;
        next.winner = won ? 'top' : null;
        events.push({
          type: won ? 'gameover' : 'goal',
          x: next.puck.x,
          y: RALLY_TABLE_H - 12,
          scorer: 'top',
        });
        next.puck = { x: RALLY_TABLE_W / 2, y: RALLY_TABLE_H * 0.62, vx: 0, vy: 0 };
        next.bottom = { x: RALLY_TABLE_W / 2, y: RALLY_TABLE_H - 110, vx: 0, vy: 0 };
        next.top = { x: RALLY_TABLE_W / 2, y: 110, vx: 0, vy: 0 };
        next.servePause = 0.72;
        break;
      }
    }

    // Mallet collisions
    const hitBottom = resolveMalletPuckCollision(next.bottom, next.puck);
    if (hitBottom) events.push(hitBottom);

    const hitTop = resolveMalletPuckCollision(next.top, next.puck);
    if (hitTop) events.push(hitTop);

    // Re-clamp inside side walls in case mallet pushed puck against wall
    if (next.puck.x < minPuckX) next.puck.x = minPuckX;
    if (next.puck.x > maxPuckX) next.puck.x = maxPuckX;
    clampPuckSpeed(next.puck);
  }

  return { nextState: next, events };
}
