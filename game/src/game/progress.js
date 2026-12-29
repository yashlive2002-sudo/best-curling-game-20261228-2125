// What the player has earned, kept in this browser: achievements and which rivals have been beaten.
import { BEST_KEY } from '../config.js';

export function createProgress() {
  let data = { ach: {}, beaten: {} };
  try {
    const raw = window.localStorage.getItem(BEST_KEY);
    if (raw) data = { ...data, ...JSON.parse(raw) };
  } catch {
    // Storage can be off (private windows): progress then lasts this visit only.
  }
  function save() {
    try {
      window.localStorage.setItem(BEST_KEY, JSON.stringify(data));
    } catch {
      // ignored
    }
  }
  return {
    unlock(id) {
      if (data.ach[id]) return false;
      data.ach[id] = true;
      save();
      return true;
    },
    has: (id) => Boolean(data.ach[id]),
    count: () => Object.keys(data.ach).length,
    hasBeaten: (index) => Boolean(data.beaten[index]),
    recordWin(index, won) {
      if (won) data.beaten[index] = true;
      save();
    },
  };
}
