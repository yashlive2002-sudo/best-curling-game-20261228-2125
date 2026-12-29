// The centre disc: a turntable set into the house. Every stone whose middle lies on it swings round the disc's
// pivot with it; the pivot is not the button, so the order of the stones (and the score) changes with no stone thrown.
import { DISC, STONE_R } from '../config.js';
import { cloneStones } from './physics.js';
import { scoreEnd } from './scoring.js';

/** Ids of the resting stones that sit on the disc. */
export function stonesOnDisc(stones) {
  const ids = [];
  for (let index = 0; index < stones.length; index += 1) {
    const stone = stones[index];
    if (stone.alive && Math.hypot(stone.x - DISC.x, stone.y - DISC.y) <= DISC.r) ids.push(stone.id);
  }
  return ids;
}

export function rotateStones(stones, ids, angle) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  for (let index = 0; index < stones.length; index += 1) {
    const stone = stones[index];
    if (!ids.includes(stone.id)) continue;
    const dx = stone.x - DISC.x;
    const dy = stone.y - DISC.y;
    stone.x = DISC.x + dx * cos - dy * sin;
    stone.y = DISC.y + dx * sin + dy * cos;
    stone.rot += angle;
  }
}

/** After a spin, stones that landed on top of each other are eased apart. */
export function separateStones(stones) {
  for (let pass = 0; pass < 6; pass += 1) {
    for (let first = 0; first < stones.length; first += 1) {
      const a = stones[first];
      if (!a.alive) continue;
      for (let second = first + 1; second < stones.length; second += 1) {
        const b = stones[second];
        if (!b.alive) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const distance = Math.hypot(dx, dy) || 0.0001;
        if (distance >= STONE_R * 2) continue;
        const push = (STONE_R * 2 - distance) / 2 + 0.002;
        a.x -= (dx / distance) * push;
        a.y -= (dy / distance) * push;
        b.x += (dx / distance) * push;
        b.y += (dy / distance) * push;
      }
    }
  }
}

/** What the score would be if the disc turned by `angle`, without touching the real stones. */
export function previewSpin(stones, angle) {
  const copy = cloneStones(stones);
  rotateStones(copy, stonesOnDisc(copy), angle);
  separateStones(copy);
  return scoreEnd(copy);
}

/** Net lead for `team` (points for them, minus points for the other side) in a score record. */
export function lead(score, team) {
  if (score.team < 0) return 0;
  return score.team === team ? score.points : -score.points;
}
