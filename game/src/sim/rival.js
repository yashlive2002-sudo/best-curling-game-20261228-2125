// The rival's head. A planner looks at the stones, tries a list of candidate shots (and, if it has a spin
// left, every turn of the disc) on a copy of the ice with the real physics, scores each result, and keeps the
// best for its style. It is a generator so the game can spread the work over several frames.
import { GUARD_X, HOUSE_R, STONE_R } from '../config.js';
import { SHOT_KINDS } from '../data/shotkinds.js';
import { cloneStones, launchStone, settleStones } from './physics.js';
import { previewSpin, lead, rotateStones, separateStones, stonesOnDisc } from './disc.js';
import { describeSpot, scoreEnd } from './scoring.js';
import { planThrow, resolveAim } from './shotplan.js';

const SPIN_CHOICES = [-Math.PI, -(Math.PI * 2) / 3, -Math.PI / 3, Math.PI / 3, (Math.PI * 2) / 3, Math.PI];

function countIn(stones, team, test) {
  let count = 0;
  for (let index = 0; index < stones.length; index += 1) {
    const stone = stones[index];
    if (stone.alive && stone.team === team && test(stone)) count += 1;
  }
  return count;
}

const inHouse = (stone) => Math.hypot(stone.x, stone.y) < HOUSE_R + STONE_R;
const inGuardZone = (stone) => stone.x < GUARD_X && stone.x > -5.2 && Math.abs(stone.y) < 1.7;

/** How good a finished position is for `team`; `stonesLeft` is how many stones that team still holds. */
function judgePosition(after, before, team, rival, stonesLeft, random) {
  const score = scoreEnd(after);
  let value = lead(score, team) * 10;
  value += 2 * (countIn(after, team, inHouse) - countIn(after, 1 - team, inHouse));
  const closest = (side) => {
    let best = 9;
    for (let index = 0; index < after.length; index += 1) {
      const stone = after[index];
      if (stone.alive && stone.team === side) best = Math.min(best, Math.hypot(stone.x, stone.y));
    }
    return best;
  };
  value += Math.max(-2, Math.min(2, closest(1 - team) - closest(team)));
  const guards = countIn(after, team, inGuardZone);
  const removed = countIn(before, 1 - team, () => true) - countIn(after, 1 - team, () => true);
  const lost = countIn(before, team, () => true) - countIn(after, team, () => true);
  value -= lost * 2.2;
  if (rival.style === 'hit') value += removed * 2.4;
  else if (rival.style === 'gamble') value += removed * 1.4 + random.range(-3.5, 3.5);
  else value += removed * 1.0;
  if (rival.style === 'guard' && stonesLeft >= 3) value += guards * 2.6;
  else if (stonesLeft >= 4) value += guards * 0.8;
  if (rival.style === 'draw') value += countIn(after, team, (stone) => Math.hypot(stone.x, stone.y) < 0.9) * 1.3;
  return value + random.range(-0.4, 0.4);
}

function candidateShots(stones, team, rival) {
  const list = [];
  const draws = [[0, 0], [0.25, 0.5], [0.25, -0.5], [-0.2, 0.95], [-0.2, -0.95], [0.7, 0]];
  for (const [x, y] of draws) list.push({ kind: 2, target: { x, y } });
  list.push({ kind: 0, target: { x: -3.4, y: 0 } });
  list.push({ kind: 1, target: { x: -3.2, y: 1.05 } });
  list.push({ kind: 1, target: { x: -3.2, y: -1.05 } });
  list.push({ kind: 3, target: { x: 0, y: 0 } });
  const foes = rival.noHits ? [] : stones
    .filter((stone) => stone.alive && stone.team !== team && stone.x > -4.4 && Math.abs(stone.y) < 2.1)
    .sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y))
    .slice(0, 4);
  const hitKind = rival.style === 'gamble' ? 9 : rival.style === 'hit' ? 10 : 7;
  for (const foe of foes) {
    list.push({ kind: 7, target: { x: foe.x, y: foe.y } });
    if (hitKind !== 7) list.push({ kind: hitKind, target: { x: foe.x, y: foe.y } });
  }
  return rival.only ? list.filter((candidate) => rival.only.includes(candidate.kind)) : list;
}

function describePlan(spec, stones, team) {
  const kind = SHOT_KINDS[spec.kind];
  if (kind.group === 'hit') {
    const stone = stones.find((candidate) => candidate.alive && candidate.team !== team && Math.hypot(candidate.x - spec.target.x, candidate.y - spec.target.y) < 0.2);
    if (stone) return `${kind.name}: remove your stone on ${describeSpot(stone.x, stone.y)}`;
  }
  if (kind.id === 3) return `FREEZE: stop against your stone on ${describeSpot(spec.target.x + 0.3, spec.target.y)}`;
  return `${kind.name}: stop on ${describeSpot(spec.target.x, spec.target.y)}`;
}

/**
 * A generator that yields once per candidate and finally returns
 * { spec, plan, spin, text, value }. `freeId` is the id of the stone it would throw.
 */
export function* planRivalTurn(stones, ice, team, freeId, stonesLeft, spinsLeft, rival, random) {
  let base = cloneStones(stones);
  let spin = null;
  if (spinsLeft > 0 && stonesOnDisc(base).length > 0) {
    const standing = lead(scoreEnd(base), team);
    let bestGain = rival.style === 'spin' ? 0 : 1;
    for (const angle of SPIN_CHOICES) {
      const gain = lead(previewSpin(base, angle), team) - standing;
      if (gain > bestGain || (gain === bestGain && spin === null && gain > 0)) {
        bestGain = gain;
        spin = angle;
      }
    }
    if (spin !== null) {
      rotateStones(base, stonesOnDisc(base), spin);
      separateStones(base);
    }
  }
  let best = null;
  const candidates = candidateShots(base, team, rival);
  for (const candidate of candidates) {
    const aim = resolveAim(candidate.kind, candidate.target, base, team);
    for (const handle of [-1, 1]) {
      const spec = { kind: candidate.kind, handle, target: { x: aim.x, y: aim.y } };
      const plan = planThrow(spec, ice);
      if (plan.ok) {
        const trial = cloneStones(base);
        launchStone(trial[freeId], plan.speed, plan.angle, plan.handle.curl);
        settleStones(trial, ice, null);
        const value = judgePosition(trial, base, team, rival, stonesLeft, random);
        if (best === null || value > best.value) best = { spec, plan, value };
      }
      yield;
    }
  }
  const text = best ? describePlan(best.spec, base, team) : 'DRAW to THE BUTTON';
  const discText = spin === null ? '' : ` after spinning the disc ${spin > 0 ? '+' : '-'}${Math.round((Math.abs(spin) * 180) / Math.PI)} deg`;
  return { spec: best ? best.spec : { kind: 2, handle: 1, target: { x: 0, y: 0 } }, plan: best ? best.plan : null, spin, text: text + discText, value: best ? best.value : 0 };
}

/** Run a planner for about `budgetMs`; returns the result when it is finished, else null. */
export function advancePlanner(planner, budgetMs) {
  const stopAt = performance.now() + budgetMs;
  for (;;) {
    const step = planner.next();
    if (step.done) return step.value;
    if (performance.now() >= stopAt) return null;
  }
}

