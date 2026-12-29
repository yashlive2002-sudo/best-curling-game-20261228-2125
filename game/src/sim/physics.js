// Stone physics: sliding friction, the sideways pull of the curl, stone-on-stone collisions, and the
// rink's edges. Everything advances in fixed DT steps so the solver, the rival's look-ahead and the live
// game agree to the millimetre.
import { BACK_X, CURL, DT, FRIC, HOG_X, RESTITUTION, SIDE_Y, START_X, STONE_R, STOP_SPEED, SWEEP_CURL, SWEEP_FRIC } from '../config.js';

export const NO_SWEEP = -1;

export function makeStone(id, team) {
  return { id, team, x: 0, y: 0, vx: 0, vy: 0, curl: 0, alive: false, moving: false, rot: 0, thrown: false };
}

export function cloneStones(stones) {
  return stones.map((stone) => ({ ...stone }));
}

/** Put a stone on the ice at the release point, moving at `speed` along `angle` (radians from +x). */
export function launchStone(stone, speed, angle, curl) {
  stone.x = START_X;
  stone.y = 0;
  stone.vx = Math.cos(angle) * speed;
  stone.vy = Math.sin(angle) * speed;
  stone.curl = curl;
  stone.alive = true;
  stone.moving = true;
  stone.thrown = true;
}

function collide(a, b, hits) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const distance = Math.hypot(dx, dy);
  const minimum = STONE_R * 2;
  if (distance >= minimum || distance === 0) return;
  const nx = dx / distance;
  const ny = dy / distance;
  const overlap = (minimum - distance) / 2;
  a.x -= nx * overlap;
  a.y -= ny * overlap;
  b.x += nx * overlap;
  b.y += ny * overlap;
  const relative = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (relative >= 0) return;
  const impulse = (-(1 + RESTITUTION) * relative) / 2;
  a.vx -= impulse * nx;
  a.vy -= impulse * ny;
  b.vx += impulse * nx;
  b.vy += impulse * ny;
  a.moving = true;
  b.moving = true;
  if (hits) hits.push({ type: 'clack', a: a.id, b: b.id, force: -relative, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
}

/**
 * Advance every stone by one step. `ice` is { fric, curl } multipliers; `sweeping` is the id of the stone
 * being swept (or NO_SWEEP). `events` collects { type: 'clack' | 'out' } records. Returns true while any stone moves.
 */
export function stepStones(stones, ice, sweeping, events) {
  let anyMoving = false;
  for (let index = 0; index < stones.length; index += 1) {
    const stone = stones[index];
    if (!stone.alive || !stone.moving) continue;
    const speed = Math.hypot(stone.vx, stone.vy);
    if (speed < STOP_SPEED) {
      stone.vx = 0;
      stone.vy = 0;
      stone.moving = false;
      continue;
    }
    const swept = stone.id === sweeping;
    const slow = Math.max(0, 1 - speed / 1.6);
    const deceleration = FRIC * ice.fric * (swept ? SWEEP_FRIC : 1);
    const pull = CURL * ice.curl * stone.curl * (swept ? SWEEP_CURL : 1) * (1 + 0.8 * slow);
    const along = Math.max(0, speed - deceleration * DT) / speed;
    stone.vx *= along;
    stone.vy *= along;
    const now = Math.hypot(stone.vx, stone.vy);
    if (now > 0) {
      stone.vx += (-stone.vy / now) * pull * DT;
      stone.vy += (stone.vx / now) * pull * DT;
    }
    stone.x += stone.vx * DT;
    stone.y += stone.vy * DT;
    stone.rot += stone.curl * 0.9 * now * DT * 4;
    anyMoving = true;
  }
  for (let first = 0; first < stones.length; first += 1) {
    const a = stones[first];
    if (!a.alive) continue;
    for (let second = first + 1; second < stones.length; second += 1) {
      const b = stones[second];
      if (!b.alive || (!a.moving && !b.moving)) continue;
      collide(a, b, events);
    }
  }
  for (let index = 0; index < stones.length; index += 1) {
    const stone = stones[index];
    if (!stone.alive) continue;
    if (stone.x - STONE_R > BACK_X || Math.abs(stone.y) + STONE_R > SIDE_Y || stone.x < START_X - 0.9) {
      stone.alive = false;
      stone.moving = false;
      if (events) events.push({ type: 'out', id: stone.id, x: stone.x, y: stone.y });
    } else if (stone.moving) {
      anyMoving = true;
    }
  }
  return anyMoving;
}

/** After everything stops: a stone that rests short of the far hog line is taken off the ice. */
export function removeHogged(stones, events) {
  for (let index = 0; index < stones.length; index += 1) {
    const stone = stones[index];
    if (stone.alive && !stone.moving && stone.x - STONE_R < HOG_X) {
      stone.alive = false;
      if (events) events.push({ type: 'hog', id: stone.id, x: stone.x, y: stone.y });
    }
  }
}

/** Run the stones to rest with no sweeping (the rival's look-ahead). */
export function settleStones(stones, ice, events) {
  for (let step = 0; step < 5200; step += 1) if (!stepStones(stones, ice, NO_SWEEP, events)) break;
  removeHogged(stones, events);
}

export { DT };
