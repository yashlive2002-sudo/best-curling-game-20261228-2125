// The match: ends, hammer, turn order, the rival's turns, throwing, sweeping, the centre-disc spin and
// the end scoring. It owns no drawing; render/ reads its state, main.js feeds it input.
import { DT, FRIC, SPINS_PER_END, SPIN_SECONDS, SPIN_STEP, STONES_PER_TEAM, STONE_R, TEAM_NAMES } from '../config.js';
import { ICE_CONDITIONS } from '../data/ice.js';
import { RIVALS } from '../data/rivals.js';
import { SHOT_KINDS, handleById } from '../data/shotkinds.js';
import { venueForRival } from '../data/venues.js';
import { createRandom } from '../random.js';
import { lead, previewSpin, rotateStones, separateStones, stonesOnDisc } from '../sim/disc.js';
import { launchStone, makeStone, NO_SWEEP, removeHogged, stepStones } from '../sim/physics.js';
import { advancePlanner, planRivalTurn } from '../sim/rival.js';
import { describeSpot, scoreEnd, scoringIds } from '../sim/scoring.js';
import { planThrow, resolveAim, wobbleThrow } from '../sim/shotplan.js';

export const PHASE_INTRO = 'intro';
export const PHASE_AIM = 'aim';
export const PHASE_THINK = 'think';
export const PHASE_SPIN = 'spin';
export const PHASE_TRAVEL = 'travel';
export const PHASE_SETTLE = 'settle';
export const PHASE_END = 'endscore';
export const PHASE_OVER = 'over';

const TRAVEL_SPEED = 1.7;
const SPIN_CHOICES = [-SPIN_STEP, SPIN_STEP, Math.PI];

/** Who throws the k-th stone of an end: the team without the hammer first, then they alternate. */
export function throwerAt(hammer, index) {
  return index % 2 === 0 ? 1 - hammer : hammer;
}

export function createMatch({ rivalIndex, ends, seed, progress }) {
  const rival = RIVALS[rivalIndex];
  const random = createRandom(seed);
  const m = {
    rivalIndex,
    rival,
    venue: venueForRival(rivalIndex),
    ends,
    endNo: 0,
    hammer: 0,
    rows: [[], []],
    stones: [],
    thrown: 0,
    thrownBy: [0, 0],
    ice: ICE_CONDITIONS[0],
    spinsLeft: [SPINS_PER_END, SPINS_PER_END],
    discAngle: 0,
    spin: null,
    phase: PHASE_INTRO,
    phaseTime: 0,
    banner: '',
    floaters: [],
    aim: { kind: 2, handle: 1, cursor: { x: 0, y: 0 }, plan: null, spec: null, dirtyAt: 0, snapped: -1 },
    flight: null,
    hint: null,
    hintPlanner: null,
    planner: null,
    pending: null,
    previews: [],
    toast: [],
    shake: 0,
    result: null,
    winStreak: 0,
    endWins: 0,
    endLosses: 0,
    sounds: [],
  };
  for (let id = 0; id < STONES_PER_TEAM * 2; id += 1) m.stones.push(makeStone(id, id < STONES_PER_TEAM ? 0 : 1));

  const unlock = (id) => {
    if (progress && progress.unlock(id)) m.toast.push({ id, time: 4 });
  };

  function floater(text, x, y, color) {
    m.floaters.push({ text, x, y, color: color ?? '#fff6dc', time: 2.4 });
  }

  function freeStoneFor(team) {
    return team * STONES_PER_TEAM + m.thrownBy[team];
  }

  function stonesLeft(team) {
    return STONES_PER_TEAM - m.thrownBy[team];
  }

  function beginEnd() {
    m.endNo += 1;
    for (const stone of m.stones) {
      stone.alive = false;
      stone.moving = false;
      stone.thrown = false;
      stone.vx = 0;
      stone.vy = 0;
    }
    m.thrown = 0;
    m.thrownBy = [0, 0];
    m.spinsLeft = [SPINS_PER_END, SPINS_PER_END];
    m.ice = ICE_CONDITIONS[(seed + m.endNo * 5 + rivalIndex) % ICE_CONDITIONS.length];
    m.flight = null;
    m.phase = PHASE_INTRO;
    m.phaseTime = 0;
    m.banner = `END ${m.endNo} OF ${m.ends} - ${TEAM_NAMES[m.hammer]} HAS THE HAMMER`;
  }

  function startHint() {
    const free = freeStoneFor(1);
    if (m.thrownBy[1] >= STONES_PER_TEAM) {
      m.hint = null;
      m.hintPlanner = null;
      return;
    }
    m.hint = null;
    m.hintPlanner = planRivalTurn(m.stones, m.ice, 1, free, stonesLeft(1), m.spinsLeft[1], m.rival, createRandom(seed + m.thrown * 31));
  }

  function refreshPreviews() {
    const standing = scoreEnd(m.stones);
    m.previews = SPIN_CHOICES.map((angle) => {
      const after = previewSpin(m.stones, angle);
      return { angle, after, gain: lead(after, 0) - lead(standing, 0) };
    });
    m.standing = standing;
  }

  function beginTurn() {
    if (m.thrown >= STONES_PER_TEAM * 2) {
      finishEnd();
      return;
    }
    const team = throwerAt(m.hammer, m.thrown);
    m.turnTeam = team;
    m.phaseTime = 0;
    refreshPreviews();
    if (team === 0) {
      m.phase = PHASE_AIM;
      m.aim.dirtyAt = 0;
      startHint();
    } else {
      m.phase = PHASE_THINK;
      m.hintPlanner = null;
      m.planner = planRivalTurn(m.stones, m.ice, 1, freeStoneFor(1), stonesLeft(1), m.spinsLeft[1], m.rival, createRandom(seed * 7 + m.thrown * 13 + m.endNo));
      m.pending = null;
    }
  }

  function startSpin(team, angle) {
    if (m.spinsLeft[team] <= 0) return false;
    const ids = stonesOnDisc(m.stones);
    if (ids.length === 0) {
      floater('NO STONE ON THE DISC', -0.2, -1.5, '#ffd9a0');
      return false;
    }
    m.spinsLeft[team] -= 1;
    m.spin = { ids, total: angle, time: 0, done: 0, team, before: lead(scoreEnd(m.stones), team), resume: m.phase };
    m.phase = PHASE_SPIN;
    m.sounds.push({ type: 'spin' });
    unlock('first-spin');
    return true;
  }

  function finishSpin() {
    separateStones(m.stones);
    const after = lead(scoreEnd(m.stones), m.spin.team);
    const gain = after - m.spin.before;
    if (m.spin.team === 0) {
      if (gain >= 1 && after > 0) unlock('disc-swing');
      if (m.spin.before < 0 && after > 0) unlock('disc-steal');
      if (gain >= 2) unlock('disc-two');
    }
    const who = TEAM_NAMES[m.spin.team];
    floater(gain === 0 ? `${who} SPINS: NOTHING CHANGES` : `${who} SPINS THE DISC: ${gain > 0 ? '+' : ''}${gain} POINT${Math.abs(gain) === 1 ? '' : 'S'}`, -0.6, -1.9, gain > 0 === (m.spin.team === 0) ? '#b7ffb0' : '#ffb0a8');
    const resume = m.spin.resume;
    m.spin = null;
    refreshPreviews();
    if (resume === PHASE_THINK) {
      m.phase = PHASE_THINK;
      m.phaseTime = 99;
    } else {
      m.phase = PHASE_AIM;
      startHint();
    }
  }

  function throwStone(spec, plan, skill) {
    const team = m.turnTeam;
    const stone = m.stones[freeStoneFor(team)];
    const wobble = wobbleThrow(plan, skill, random);
    launchStone(stone, wobble.speed, wobble.angle, plan.handle.curl);
    m.flight = {
      id: stone.id,
      team,
      kind: plan.kind,
      handle: plan.handle,
      target: spec.target,
      trail: [{ x: stone.x, y: stone.y, swept: false }],
      sweeping: false,
      sweptTime: 0,
      plannedSpeed: plan.speed,
      thrownSpeed: wobble.speed,
      beforeFoes: m.stones.filter((other) => other.alive && other.team !== team).length,
      beforeOwn: m.stones.filter((other) => other.alive && other.team === team).length,
      distanceMark: 0,
    };
    m.thrownBy[team] += 1;
    m.thrown += 1;
    m.phase = PHASE_TRAVEL;
    m.phaseTime = 0;
    m.hint = null;
    m.hintPlanner = null;
    m.sounds.push({ type: 'throw' });
  }

  function evaluateThrow() {
    const flight = m.flight;
    const stone = m.stones[flight.id];
    const foesAfter = m.stones.filter((other) => other.alive && other.team !== flight.team).length;
    const ownAfter = m.stones.filter((other) => other.alive && other.team === flight.team).length;
    const removedFoes = flight.beforeFoes - foesAfter;
    if (flight.team === 0) {
      if (removedFoes >= 3) unlock('triple');
      if (removedFoes >= 2) unlock('double');
      if (flight.kind.id === 10 && removedFoes >= 1) unlock('peel');
      if (stone.alive && Math.hypot(stone.x, stone.y) < 0.1) unlock('button');
      if (stone.alive && flight.kind.id === 3) {
        const touching = m.stones.some((other) => other.alive && other.team !== 0 && Math.hypot(other.x - stone.x, other.y - stone.y) < STONE_R * 2 + 0.03);
        if (touching) unlock('freeze');
      }
      if (flight.sweptTime > 8) unlock('sweep-save');
    }
    if (!stone.alive) {
      floater(flight.team === 0 ? 'YOUR STONE IS OUT' : 'RIVAL STONE IS OUT', stone.x, stone.y, '#ffd9a0');
    } else if (removedFoes > 0) {
      floater(`${removedFoes} STONE${removedFoes === 1 ? '' : 'S'} CLEARED`, stone.x, stone.y - 0.4, '#fff6dc');
    }
    void ownAfter;
  }

  function finishEnd() {
    const score = scoreEnd(m.stones);
    m.rows[0].push(score.team === 0 ? score.points : 0);
    m.rows[1].push(score.team === 1 ? score.points : 0);
    m.endScore = score;
    if (score.team === 0) {
      unlock('first-end');
      if (m.hammer !== 0) unlock('steal');
      if (m.hammer === 0 && score.points >= 2) unlock('two-with-hammer');
      if (score.points >= 4) unlock('four-ender');
      m.endWins += 1;
      m.winStreak += 1;
      if (m.winStreak >= 3) unlock('run-three');
    } else {
      m.winStreak = 0;
      if (score.team === 1) m.endLosses += 1;
    }
    if (score.team < 0) unlock('blank');
    if (score.team >= 0) m.hammer = 1 - score.team;
    m.phase = PHASE_END;
    m.phaseTime = 0;
    m.ending = true;
    m.sounds.push({ type: score.team === 0 ? 'cheer' : 'groan' });
  }

  function endMatch() {
    const you = m.rows[0].reduce((a, b) => a + b, 0);
    const them = m.rows[1].reduce((a, b) => a + b, 0);
    m.result = { you, them, won: you > them, draw: you === them };
    m.phase = PHASE_OVER;
    if (m.result.won) {
      unlock('win-match');
      if (m.rivalIndex >= 12) unlock('win-hard');
      if (m.endLosses === 0) unlock('sweep-match');
    }
    if (m.ends >= 10) unlock('ten-ends');
    if (progress) progress.recordWin(m.rivalIndex, m.result.won);
  }

  /** Called when the player clicks past the end-score screen. */
  m.continueMatch = () => {
    if (m.phase === PHASE_OVER) return;
    if (m.phase !== PHASE_END || m.phaseTime < 0.8) return;
    if (m.endNo >= m.ends) endMatch();
    else beginEnd();
  };

  m.setKind = (kind) => {
    m.aim.kind = (kind + SHOT_KINDS.length) % SHOT_KINDS.length;
    m.aim.dirtyAt = 0;
  };
  m.setHandle = (id) => {
    m.aim.handle = id;
    m.aim.dirtyAt = 0;
  };
  m.setCursor = (x, y) => {
    m.aim.cursor.x = Math.max(-6.3, Math.min(1.85, x));
    m.aim.cursor.y = Math.max(-2.15, Math.min(2.15, y));
    m.aim.dirtyAt = Math.min(m.aim.dirtyAt, 0.1);
  };
  m.humanSpin = (index) => {
    if (m.phase !== PHASE_AIM) return false;
    return startSpin(0, SPIN_CHOICES[index]);
  };
  m.humanThrow = () => {
    if (m.phase !== PHASE_AIM || !m.aim.plan || !m.aim.plan.ok) return false;
    throwStone(m.aim.spec, m.aim.plan, 1);
    return true;
  };

  function updateAim(dt) {
    m.aim.dirtyAt -= dt;
    if (m.aim.dirtyAt <= 0 || !m.aim.plan) {
      const aimPoint = resolveAim(m.aim.kind, m.aim.cursor, m.stones, 0);
      m.aim.snapped = aimPoint.snapped;
      m.aim.spec = { kind: m.aim.kind, handle: m.aim.handle, target: { x: aimPoint.x, y: aimPoint.y } };
      m.aim.plan = planThrow(m.aim.spec, m.ice);
      m.aim.dirtyAt = 0.07;
    }
    if (m.hintPlanner) {
      const result = advancePlanner(m.hintPlanner, 5);
      if (result) {
        m.hint = result;
        m.hintPlanner = null;
      }
    }
  }

  function updateThink(dt) {
    if (m.planner) {
      const result = advancePlanner(m.planner, 7);
      if (result) {
        m.pending = result;
        m.planner = null;
      }
    }
    if (m.pending && m.phaseTime > 1.1) {
      const pending = m.pending;
      if (pending.spin !== null && !pending.spun && m.spinsLeft[1] > 0) {
        pending.spun = true;
        startSpin(1, pending.spin);
        return;
      }
      m.pending = null;
      if (pending.plan) throwStone(pending.spec, pending.plan, m.rival.skill);
      else throwStone({ kind: 2, handle: 1, target: { x: 0, y: 0 } }, planThrow({ kind: 2, handle: 1, target: { x: 0, y: 0 } }, m.ice), m.rival.skill);
    }
    void dt;
  }

  function updateTravel(dt, input) {
    const flight = m.flight;
    const stone = m.stones[flight.id];
    let budget = dt * TRAVEL_SPEED;
    const accum = (flight.accum ?? 0) + budget;
    let steps = Math.floor(accum / DT);
    flight.accum = accum - steps * DT;
    steps = Math.min(steps, 40);
    for (let step = 0; step < steps; step += 1) {
      if (flight.team === 0) flight.sweeping = Boolean(input.sweep) && stone.alive && stone.moving;
      else flight.sweeping = rivalWantsSweep(flight, stone);
      const events = [];
      const moving = stepStones(m.stones, m.ice, flight.sweeping ? flight.id : NO_SWEEP, events);
      if (flight.sweeping) flight.sweptTime += DT;
      handleEvents(events);
      const last = flight.trail[flight.trail.length - 1];
      if (stone.alive && Math.hypot(stone.x - last.x, stone.y - last.y) > 0.05) flight.trail.push({ x: stone.x, y: stone.y, swept: flight.sweeping });
      if (!moving) {
        finishThrow();
        return;
      }
    }
    budget = 0;
  }

  function rivalWantsSweep(flight, stone) {
    if (flight.forceSweep) return stone.moving && stone.x < -1.2;
    if (!stone.moving || flight.kind.arrive > 0) return false;
    const speed = Math.hypot(stone.vx, stone.vy);
    const rest = stone.x + (speed * speed) / (2 * FRIC * m.ice.fric);
    return rest < flight.target.x - 0.05;
  }

  function handleEvents(events) {
    for (const event of events) {
      if (event.type === 'clack') {
        m.sounds.push({ type: 'clack', force: event.force });
        m.shake = Math.max(m.shake, Math.min(1, event.force * 0.5));
      } else if (event.type === 'out' && m.flight && event.id !== m.flight.id) {
        m.sounds.push({ type: 'out' });
      }
    }
  }

  function finishThrow() {
    const events = [];
    removeHogged(m.stones, events);
    const flight = m.flight;
    for (const event of events) {
      if (event.id === flight.id) floater('HOG LINE: STONE REMOVED', -5.6, event.y, '#ffd9a0');
    }
    evaluateThrow();
    m.phase = PHASE_SETTLE;
    m.phaseTime = 0;
    m.lastScore = scoreEnd(m.stones);
  }

  function updateFloaters(dt) {
    for (const item of m.floaters) item.time -= dt;
    m.floaters = m.floaters.filter((item) => item.time > 0);
    for (const item of m.toast) item.time -= dt;
    m.toast = m.toast.filter((item) => item.time > 0);
    m.shake = Math.max(0, m.shake - dt * 3);
  }

  m.update = (dt, input) => {
    m.phaseTime += dt;
    updateFloaters(dt);
    switch (m.phase) {
      case PHASE_INTRO:
        if (m.phaseTime > 1.9) beginTurn();
        break;
      case PHASE_AIM:
        updateAim(dt);
        break;
      case PHASE_THINK:
        updateThink(dt);
        break;
      case PHASE_SPIN: {
        const spin = m.spin;
        spin.time += dt;
        const t = Math.min(1, spin.time / SPIN_SECONDS);
        const eased = t * t * (3 - 2 * t);
        const target = spin.total * eased;
        const delta = target - spin.done;
        rotateStones(m.stones, spin.ids, delta);
        m.discAngle += delta;
        spin.done = target;
        if (t >= 1) finishSpin();
        break;
      }
      case PHASE_TRAVEL:
        updateTravel(dt, input);
        break;
      case PHASE_SETTLE:
        if (m.phaseTime > 0.9) {
          beginTurn();
        }
        break;
      default:
        break;
    }
  };

  /** Plan and play the current turn at once with `profile` (a rival-like record): used to stage screenshots and demos. */
  m.autoplayTurn = (profile) => {
    const team = m.turnTeam;
    const planner = planRivalTurn(m.stones, m.ice, team, freeStoneFor(team), stonesLeft(team), m.spinsLeft[team], profile, createRandom(seed + m.thrown * 5 + 1));
    let result = null;
    while (!result) result = advancePlanner(planner, 1000);
    if (result.spin !== null && m.spinsLeft[team] > 0) {
      const ids = stonesOnDisc(m.stones);
      if (ids.length > 0) {
        m.spinsLeft[team] -= 1;
        rotateStones(m.stones, ids, result.spin);
        separateStones(m.stones);
        m.discAngle += result.spin;
      }
    }
    const spec = result.plan ? result.spec : { kind: 2, handle: 1, target: { x: 0, y: 0 } };
    throwStone(spec, result.plan ?? planThrow(spec, m.ice), profile.skill);
    if (profile.sweepAlways) m.flight.forceSweep = true;
    for (let guard = 0; guard < 4000 && m.phase === PHASE_TRAVEL; guard += 1) updateTravel(1 / 30, { sweep: false });
    beginTurn();
  };

  /** Jump to the start of end `endNo` with earlier ends already scored (used to stage screenshots and demos). */
  m.setupEnd = (endNo, rows, hammer) => {
    m.endNo = endNo - 1;
    m.rows = rows;
    m.hammer = hammer;
    beginEnd();
    m.phaseTime = 99;
    m.update(0.01, {});
  };

  m.scoringIds = () => scoringIds(m.stones);
  m.standingScore = () => scoreEnd(m.stones);
  m.describeAim = () => {
    const plan = m.aim.plan;
    if (!plan) return '';
    const handle = handleById(m.aim.handle);
    return `${plan.kind.name} - ${handle.name} - ${plan.speed.toFixed(2)} m/s to ${describeSpot(plan.target.x, plan.target.y)}`;
  };
  m.unlock = unlock;

  beginEnd();
  return m;
}
