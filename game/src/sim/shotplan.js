// Turning a chosen shot (kind, turn, aim point) into a real throw, and carrying it out with a release that
// wobbles a little: the heavier the shot and the flatter the release, the bigger the wobble.
import { STONE_R } from '../config.js';
import { SHOT_KINDS, handleById } from '../data/shotkinds.js';
import { solveShot } from './solver.js';

/** The aim point a shot really uses: Freeze snaps to the best rival stone, hits snap to a stone near the cursor. */
export function resolveAim(kindId, cursor, stones, team) {
  const kind = SHOT_KINDS[kindId];
  const others = stones.filter((stone) => stone.alive && !stone.moving);
  if (kind.id === 3) {
    const foes = others.filter((stone) => stone.team !== team && stone.x > -2.2).sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y));
    if (foes.length > 0) return { x: foes[0].x - STONE_R * 2 - 0.012, y: foes[0].y, snapped: foes[0].id };
  }
  if (kind.group === 'hit') {
    let best = null;
    let bestDistance = 0.34;
    for (let index = 0; index < others.length; index += 1) {
      const distance = Math.hypot(others[index].x - cursor.x, others[index].y - cursor.y);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = others[index];
      }
    }
    if (best) return { x: best.x, y: best.y, snapped: best.id };
  }
  return { x: cursor.x, y: cursor.y, snapped: -1 };
}

/** Solve a shot spec { kind, handle, target } on the given ice. */
export function planThrow(spec, ice) {
  const kind = SHOT_KINDS[spec.kind];
  const handle = handleById(spec.handle);
  const solved = solveShot(spec.target, handle.curl, kind.arrive, ice);
  return { ...solved, kind, handle, target: spec.target };
}

/** The speed and angle actually thrown: the solved ones plus a wobble scaled by `skill` (1 is an average player). */
export function wobbleThrow(plan, skill, random) {
  const wobble = skill * plan.handle.wobble * (1 + plan.kind.arrive * 0.12);
  return {
    speed: plan.speed * (1 + random.normal() * 0.0075 * wobble),
    angle: plan.angle + random.normal() * 0.0016 * wobble,
  };
}
