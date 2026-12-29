// Boot and the one loop. Scenes: title (rival ladder), codex, play, result. ?shot=play|rivals|shots|end stages a
// fixed scene for a screenshot and sets window.__shotReady instead of running the loop.
import { FIELD, MATCH_LENGTHS, VIEW, screenToWorld } from './config.js';
import { RIVALS } from './data/rivals.js';
import { SHOT_KINDS } from './data/shotkinds.js';
import { playSound, setRumble, wake } from './game/audio.js';
import { createInput } from './input.js';
import { PHASE_AIM, PHASE_END, PHASE_OVER, PHASE_SPIN, PHASE_TRAVEL, createMatch } from './game/match.js';
import { createProgress } from './game/progress.js';
import { stageMatch, stageTitleState } from './game/stage.js';
import { drawMatch } from './render/renderer.js';
import { START_BUTTON, drawCodex, drawResult, drawTitle, ladderTileAt } from './render/screens.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ratio = Math.min(2, window.devicePixelRatio || 1);
canvas.width = FIELD.width * ratio;
canvas.height = FIELD.height * ratio;
const ctx = canvas.getContext('2d');
ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

function announce(text) {
  status.textContent = text;
}

function runShot(name) {
  let draw;
  if (name === 'rivals' || name === 'start') {
    const state = stageTitleState();
    draw = (time) => drawTitle(ctx, state, time);
  } else if (name === 'shots') {
    const state = stageTitleState();
    draw = (time) => drawCodex(ctx, state, time);
  } else {
    const match = stageMatch(name === 'end' ? 'end' : 'play', seed);
    draw = (time) => drawMatch(ctx, match, time);
  }
  let painted = 0;
  function paint() {
    draw(2.3);
    painted += 1;
    if (painted < 3) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  const progress = createProgress();
  const app = { scene: 'title', selected: 0, lengthIndex: 1, match: null, progress };
  let last = performance.now();
  let clock = 0;

  function startMatch() {
    app.match = createMatch({ rivalIndex: app.selected, ends: MATCH_LENGTHS[app.lengthIndex], seed: Math.floor(Math.random() * 1e9), progress });
    app.scene = 'play';
    announce(`Match against ${RIVALS[app.selected].name} started.`);
  }

  function onTitle(action) {
    if (action.type === 'click') {
      const tile = ladderTileAt(action.x, action.y);
      if (tile >= 0) app.selected = tile;
      const b = START_BUTTON;
      if (action.x >= b.x && action.x <= b.x + b.w && action.y >= b.y && action.y <= b.y + b.h) startMatch();
    } else if (action.type === 'confirm' || (action.type === 'key' && action.code === 'Enter')) startMatch();
    else if (action.type === 'key') {
      const moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 };
      if (moves[action.code]) app.selected = (app.selected + moves[action.code] + RIVALS.length) % RIVALS.length;
      if (action.code === 'KeyL') app.lengthIndex = (app.lengthIndex + 1) % MATCH_LENGTHS.length;
      if (action.code === 'KeyC') app.scene = 'codex';
    }
  }

  function onBenchClick(match, x, y) {
    if (x > 300) return false;
    if (y >= 330 && y < 330 + SHOT_KINDS.length * 18.5) {
      match.setKind(Math.floor((y - 330) / 18.5));
      return true;
    }
    if (y >= 566 && y <= 606) {
      const index = Math.floor((x - 18) / 96);
      if (index >= 0 && index < 3) match.setHandle([-1, 1, 0][index]);
      return true;
    }
    return false;
  }

  function onPlay(action) {
    const match = app.match;
    if (match.phase === PHASE_OVER) {
      if (action.type === 'click' || action.type === 'confirm' || (action.type === 'key' && action.code === 'Enter')) app.scene = 'title';
      return;
    }
    if (action.type === 'click') {
      if (match.phase === PHASE_END) match.continueMatch();
      else if (match.phase === PHASE_AIM && !onBenchClick(match, action.x, action.y) && action.x > VIEW.left) match.humanThrow();
      return;
    }
    if (action.type === 'confirm') {
      if (match.phase === PHASE_END) match.continueMatch();
      else match.humanThrow();
      return;
    }
    if (action.type !== 'key') return;
    const code = action.code;
    if (code === 'Escape') app.scene = 'title';
    else if (code === 'Enter') match.continueMatch();
    else if (code === 'ArrowUp') match.setKind(match.aim.kind - 1);
    else if (code === 'ArrowDown') match.setKind(match.aim.kind + 1);
    else if (/^Digit[1-9]$/.test(code)) match.setKind(Number(code.slice(5)) - 1);
    else if (code === 'Digit0') match.setKind(9);
    else if (code === 'Minus') match.setKind(10);
    else if (code === 'Equal') match.setKind(11);
    else if (code === 'KeyQ') match.setHandle(-1);
    else if (code === 'KeyE') match.setHandle(1);
    else if (code === 'KeyR') match.setHandle(0);
    else if (code === 'KeyA') match.humanSpin(action.shift ? 2 : 0);
    else if (code === 'KeyD') match.humanSpin(action.shift ? 2 : 1);
    else if (code === 'ArrowLeft') match.humanSpin(action.shift ? 2 : 0);
    else if (code === 'ArrowRight') match.humanSpin(action.shift ? 2 : 1);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += dt;
    for (const action of input.takeActions()) {
      wake();
      if (app.scene === 'title') onTitle(action);
      else if (app.scene === 'codex') {
        if (action.type === 'click' || action.type === 'confirm' || (action.type === 'key' && (action.code === 'KeyC' || action.code === 'Escape' || action.code === 'Enter'))) app.scene = 'title';
      } else if (app.scene === 'play') onPlay(action);
    }
    if (app.scene === 'title') drawTitle(ctx, app, clock);
    else if (app.scene === 'codex') drawCodex(ctx, app, clock);
    else {
      const match = app.match;
      const world = screenToWorld(input.state.x, input.state.y);
      if (input.state.x > VIEW.left && input.state.y > VIEW.top - 20 && input.state.y < VIEW.bottom + 20) match.setCursor(world.x, world.y);
      match.update(dt, { sweep: input.sweeping() });
      for (const sound of match.sounds.splice(0)) playSound(sound);
      if (match.phase === PHASE_TRAVEL && match.flight) {
        const stone = match.stones[match.flight.id];
        setRumble(Math.hypot(stone.vx, stone.vy), match.flight.sweeping);
      } else setRumble(0, false);
      if (match.phase === PHASE_SPIN) status.textContent = 'The disc turns.';
      if (match.phase === PHASE_OVER) drawResult(ctx, match, clock);
      else drawMatch(ctx, match, clock);
    }
  }

  announce('Centre Disc. Choose a rival and press Enter.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
