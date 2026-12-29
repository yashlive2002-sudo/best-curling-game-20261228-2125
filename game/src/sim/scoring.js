// End scoring: the team with the stone nearest the button scores one point for every stone of theirs
// that is nearer than the other team's best. Only stones touching the house count.
import { HOUSE_R, STONE_R } from '../config.js';

/** Stones in the house, nearest first, each { stone, distance }. */
export function houseStones(stones) {
  const list = [];
  for (let index = 0; index < stones.length; index += 1) {
    const stone = stones[index];
    if (!stone.alive) continue;
    const distance = Math.hypot(stone.x, stone.y);
    if (distance < HOUSE_R + STONE_R) list.push({ stone, distance });
  }
  return list.sort((a, b) => a.distance - b.distance);
}

/** { team, points } where team is -1 when no stone is in the house. */
export function scoreEnd(stones) {
  const list = houseStones(stones);
  if (list.length === 0) return { team: -1, points: 0 };
  const team = list[0].stone.team;
  let points = 0;
  for (let index = 0; index < list.length && list[index].stone.team === team; index += 1) points += 1;
  return { team, points };
}

/** Which stones are scoring right now (by id), for the highlight ring drawn under them. */
export function scoringIds(stones) {
  const list = houseStones(stones);
  const ids = new Set();
  if (list.length === 0) return ids;
  const team = list[0].stone.team;
  for (let index = 0; index < list.length && list[index].stone.team === team; index += 1) ids.add(list[index].stone.id);
  return ids;
}

export function describeScore(score) {
  if (score.team < 0) return 'NO STONES IN THE HOUSE';
  return `${score.team === 0 ? 'RED' : 'BLUE'} ${score.points}`;
}

/** Plain words for a spot on the sheet, used in plans and in the rival's announced intent. */
export function describeSpot(x, y) {
  const distance = Math.hypot(x, y);
  if (distance < 0.16) return 'THE BUTTON';
  if (distance < 0.61) return 'THE 4-FOOT';
  if (distance < 1.22) return 'THE 8-FOOT';
  if (distance < HOUSE_R + 0.1) return 'THE 12-FOOT';
  const side = Math.abs(y) < 0.45 ? 'CENTRE' : y < 0 ? 'UPPER' : 'LOWER';
  return `THE ${side} GUARD ZONE`;
}
