// The screenshot scenes behind ?shot=play|rivals|shots|end. Each plays the real rules (the same rival planner
// throws both sides' stones) to a fixed point, so the same seed always paints the same frame.
import { PHASE_AIM, PHASE_END, createMatch } from './match.js';

const HUMAN_PROFILE = { name: 'You', style: 'hit', skill: 1.0, fav: 7 };

function fakeProgress() {
  const got = new Set(['first-end', 'steal', 'two-with-hammer', 'blank', 'button', 'freeze', 'double', 'first-spin', 'disc-swing', 'sweep-save', 'win-match']);
  return {
    unlock: () => false,
    has: (id) => got.has(id),
    count: () => got.size,
    hasBeaten: (index) => index < 8 && index !== 5,
    recordWin: () => {},
  };
}

/** Play turns with the rival planner for both sides; `soft` stops either side from throwing hits, so stones pile up. */
function playTo(match, count, soft) {
  while (match.thrown < count && match.phase !== PHASE_END) {
    const profile = match.turnTeam === 0 ? HUMAN_PROFILE : match.rival;
    const guarding = soft && match.thrown < 4;
    match.autoplayTurn(soft ? { ...profile, noHits: true, only: guarding ? [0, 1] : null } : profile);
  }
  match.floaters.length = 0;
}

export function stageMatch(name, seed) {
  const match = createMatch({ rivalIndex: 9, ends: 10, seed, progress: fakeProgress() });
  if (name === 'end') {
    match.setupEnd(7, [[0, 2, 0, 1, 0, 0], [1, 0, 3, 0, 0, 2]], 1);
    playTo(match, 12, true);
    playTo(match, 16, false);
    match.update(0.2, {});
    match.phaseTime = 3;
    return match;
  }
  match.setupEnd(5, [[0, 2, 0, 1], [1, 0, 3, 0]], 0);
  playTo(match, 8, true);
  match.autoplayTurn({ ...match.rival, noHits: true, sweepAlways: true });
  match.floaters.length = 0;
  if (match.phase !== PHASE_AIM) return match;
  // choose a take-out at the rival stone nearest the button and let the planner finish its read of the position
  const foes = match.stones.filter((stone) => stone.alive && stone.team === 1).sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y));
  match.setKind(7);
  if (foes[0]) match.setCursor(foes[0].x, foes[0].y);
  for (let step = 0; step < 900 && (match.hintPlanner || !match.aim.plan); step += 1) match.update(0.016, {});
  match.update(0.2, {});
  return match;
}

export function stageTitleState(progressStore) {
  return { selected: 11, lengthIndex: 3, progress: progressStore ?? fakeProgress() };
}

export { fakeProgress };
