// The twelve shot kinds. `arrive` is the speed (m/s) the stone should still have when it reaches the aim
// point: 0 means it stops there (guards and draws), more means it hits whatever stands there harder.
// Each kind can be thrown with three releases (HANDLES), so the game has 12 x 3 = 36 shots.

export const SHOT_KINDS = [
  { id: 0, name: 'GUARD', arrive: 0, group: 'guard', hint: 'Stop in front of the house to shield a stone.' },
  { id: 1, name: 'CORNER GUARD', arrive: 0, group: 'guard', hint: 'A guard off the centre line, for the wide angle.' },
  { id: 2, name: 'DRAW', arrive: 0, group: 'draw', hint: 'Come to rest exactly where you aim.' },
  { id: 3, name: 'FREEZE', arrive: 0, group: 'draw', hint: 'Snaps the aim to the best rival stone and stops against its face.' },
  { id: 4, name: 'TAP-BACK', arrive: 0.35, group: 'hit', hint: 'Nudges a stone back and stays close.' },
  { id: 5, name: 'RAISE', arrive: 0.6, group: 'hit', hint: 'Pushes one of your own stones forward.' },
  { id: 6, name: 'HIT AND STAY', arrive: 0.9, group: 'hit', hint: 'Takes out and tries to stay on the spot.' },
  { id: 7, name: 'TAKE-OUT', arrive: 1.2, group: 'hit', hint: 'Clears the stone you aim at.' },
  { id: 8, name: 'ROLL-OUT', arrive: 1.4, group: 'hit', hint: 'Takes out and rolls off to the side.' },
  { id: 9, name: 'DOUBLE', arrive: 1.7, group: 'hit', hint: 'Hits hard enough to carry on into a second stone.' },
  { id: 10, name: 'PEEL', arrive: 2.1, group: 'hit', hint: 'Removes the guard and your own stone with it.' },
  { id: 11, name: 'BLAST', arrive: 2.7, group: 'hit', hint: 'Throws everything: the whole house may scatter.' },
];

/** The three releases: sideways pull multiplier and a wobble multiplier (a flat release is harder to place). */
export const HANDLES = [
  { id: -1, name: 'OUT-TURN', short: 'OUT', curl: -1, wobble: 1.0 },
  { id: 1, name: 'IN-TURN', short: 'IN', curl: 1, wobble: 1.0 },
  { id: 0, name: 'FLAT', short: 'FLAT', curl: 0, wobble: 1.6 },
];

export const SHOT_COUNT = SHOT_KINDS.length * HANDLES.length;

export function handleById(id) {
  return HANDLES.find((entry) => entry.id === id) ?? HANDLES[1];
}
