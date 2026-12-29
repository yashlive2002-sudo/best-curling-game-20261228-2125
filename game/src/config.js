// Every tuning number for the rink, the physics and the screen layout lives here.
// World units are metres: the tee (the middle of the house, the "button") is (0, 0), +x runs
// from the thrower's end toward the back line, +y runs down the screen.

export const FIELD = { width: 1280, height: 720 };

/** Fixed physics step in seconds (120 Hz); the solver, the rival's look-ahead and the live game share it. */
export const DT = 1 / 120;

export const STONE_R = 0.145;
export const HOUSE_R = 1.83;
export const RING_8 = 1.22;
export const RING_4 = 0.61;
export const BUTTON_R = 0.15;
/**
 * The centre disc: a glass turntable set into the middle of the house, its pivot a little behind the button.
 * Because the pivot is not the button, turning it moves the stones on it nearer to or farther from the button.
 */
export const DISC = { x: 0.42, y: 0, r: 1.0 };

export const START_X = -7.0;
export const HOG_X = -6.4;
export const BACK_X = HOUSE_R;
export const SIDE_Y = 2.375;
export const GUARD_X = -1.9;

export const STONES_PER_TEAM = 8;
export const SPINS_PER_END = 3;
export const SPIN_STEP = Math.PI / 3;
export const SPIN_SECONDS = 1.35;

/** Ice physics: deceleration (m/s^2), sideways pull (m/s^2) and what sweeping does to each. */
export const FRIC = 0.12;
export const CURL = 0.017;
export const SWEEP_FRIC = 0.78;
export const SWEEP_CURL = 0.3;
export const STOP_SPEED = 0.012;
export const RESTITUTION = 0.9;

/** Screen mapping of the sheet: 100 px a metre, the tee at (TEE_X, TEE_Y). */
export const VIEW = { scale: 100, teeX: 1020, teeY: 440, left: 320, right: 1250, top: 203, bottom: 677 };

export const TEAM_YOU = 0;
export const TEAM_RIVAL = 1;
export const TEAM_NAMES = ['RED', 'BLUE'];
export const TEAM_COLORS = ['#d8372f', '#2a6fd0'];
export const TEAM_DARK = ['#8f1d1a', '#173f86'];

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export const FONT_SERIF = 'Georgia, "Times New Roman", serif';

export const BEST_KEY = 'centre-disc.progress';

export const MATCH_LENGTHS = [2, 4, 6, 10];

export function worldToScreen(x, y) {
  return { x: VIEW.teeX + x * VIEW.scale, y: VIEW.teeY + y * VIEW.scale };
}

export function screenToWorld(px, py) {
  return { x: (px - VIEW.teeX) / VIEW.scale, y: (py - VIEW.teeY) / VIEW.scale };
}
