// The aim solver: given where the stone should be (and how fast it should still be moving there), find
// the release speed and angle that do it on this ice with this turn, by running the real physics on a lone
// stone. This is what makes "the weight set matches the shot played": the weight is worked out, not guessed.
import { START_X } from '../config.js';
import { launchStone, makeStone, NO_SWEEP, stepStones } from './physics.js';

const MAX_STEPS = 4200;
const MAX_SPEED = 5.2;

/** Fly a lone stone until it reaches x = targetX or stops; report where, how fast, and the path. */
export function flyLone(speed, angle, curl, ice, targetX, wantPath) {
  const stone = makeStone(0, 0);
  launchStone(stone, speed, angle, curl);
  const list = [stone];
  const path = wantPath ? [{ x: stone.x, y: stone.y }] : null;
  let previousSpeed = speed;
  for (let step = 0; step < MAX_STEPS; step += 1) {
    previousSpeed = Math.hypot(stone.vx, stone.vy);
    stepStones(list, ice, NO_SWEEP, null);
    if (path && step % 8 === 0) path.push({ x: stone.x, y: stone.y });
    if (stone.x >= targetX) return { crossed: true, speed: previousSpeed, x: stone.x, y: stone.y, path };
    if (!stone.moving || !stone.alive) break;
  }
  return { crossed: false, speed: 0, x: stone.x, y: stone.y, path };
}

function arrivalScore(result, targetX) {
  return result.crossed ? result.speed : -(targetX - result.x);
}

function solveSpeed(angle, curl, ice, target, arrive) {
  let low = 0.25;
  let high = MAX_SPEED;
  for (let round = 0; round < 22; round += 1) {
    const middle = (low + high) / 2;
    const result = flyLone(middle, angle, curl, ice, target.x, false);
    if (arrivalScore(result, target.x) < arrive) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

function solveAngle(speed, curl, ice, target) {
  let low = -0.2;
  let high = 0.2;
  for (let round = 0; round < 16; round += 1) {
    const middle = (low + high) / 2;
    const result = flyLone(speed, middle, curl, ice, target.x, false);
    if (result.y < target.y) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

/**
 * Solve the throw. `curl` is the turn (-1, 0 or 1) and `arrive` the speed wanted at the aim point.
 * Returns { speed, angle, path, endX, endY, ok }.
 */
export function solveShot(target, curl, arrive, ice) {
  let angle = Math.atan2(target.y, target.x - START_X);
  let speed = solveSpeed(angle, curl, ice, target, arrive);
  angle = solveAngle(speed, curl, ice, target);
  speed = solveSpeed(angle, curl, ice, target, arrive);
  angle = solveAngle(speed, curl, ice, target);
  const check = flyLone(speed, angle, curl, ice, target.x, true);
  const ok = Math.abs(check.y - target.y) < 0.25 && speed < MAX_SPEED - 0.05 && Math.abs(angle) < 0.19;
  return { speed, angle, path: check.path, endX: check.x, endY: check.y, ok };
}
