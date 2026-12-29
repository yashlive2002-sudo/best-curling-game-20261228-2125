// A small seeded random generator (mulberry32) so a seed always replays the same rival, ice and shot noise.

export function createRandom(seed) {
  let state = seed >>> 0;
  function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next,
    range: (low, high) => low + (high - low) * next(),
    int: (count) => Math.floor(next() * count),
    pick: (list) => list[Math.floor(next() * list.length)],
    /** A roughly normal number (mean 0, deviation 1) from twelve uniform draws. */
    normal() {
      let sum = 0;
      for (let index = 0; index < 12; index += 1) sum += next();
      return sum - 6;
    },
  };
}
