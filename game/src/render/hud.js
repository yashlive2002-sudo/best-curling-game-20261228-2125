// Everything printed over the sheet: the one-line gimmick band, the hanging line-score board, the PLAN strip,
// the left bench panel (rival card, their intent, the shot list, spins) and the footer line of quantities.
import { FIELD, FRIC, STONES_PER_TEAM, SPINS_PER_END, TEAM_COLORS, TEAM_NAMES, VIEW, worldToScreen } from '../config.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { ICE_CONDITIONS } from '../data/ice.js';
import { RIVALS, STYLES } from '../data/rivals.js';
import { HANDLES, SHOT_COUNT, SHOT_KINDS, handleById } from '../data/shotkinds.js';
import { VENUES } from '../data/venues.js';
import { PHASE_AIM, PHASE_END, PHASE_INTRO, PHASE_OVER, PHASE_SPIN, PHASE_THINK, PHASE_TRAVEL, PHASE_SETTLE } from '../game/match.js';
import { describeSpot } from '../sim/scoring.js';
import { drawFace } from './people.js';
import { drawText, drawWrapped, roundRect, wrapLines } from './shapes.js';

export const GIMMICK = 'SPIN THE CENTRE DISC AND EVERY STONE ON IT SWINGS TO A NEW SCORE';
export const QUANTITY_LINE = `${RIVALS.length} RIVALS  -  ${ICE_CONDITIONS.length} ICE CONDITIONS  -  ${SHOT_COUNT} SHOTS  -  ${VENUES.length} VENUES  -  ${ACHIEVEMENTS.length} ACHIEVEMENTS`;

const CREAM = '#f4e8cc';
const INK = '#2e1f14';
const AMBER = '#ffcf7a';

function card(ctx, x, y, w, h, fill) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, 9);
  ctx.fill();
  ctx.restore();
}

export function drawGimmickBand(ctx) {
  const band = ctx.createLinearGradient(0, 0, FIELD.width, 0);
  band.addColorStop(0, '#7d1f19');
  band.addColorStop(0.5, '#c8431f');
  band.addColorStop(1, '#7d1f19');
  ctx.fillStyle = band;
  ctx.fillRect(0, 0, FIELD.width, 29);
  ctx.fillStyle = 'rgba(255, 224, 160, 0.5)';
  ctx.fillRect(0, 28, FIELD.width, 2);
  drawText(ctx, GIMMICK, FIELD.width / 2, 21, { size: 19, color: '#fff3d2', align: 'center', halo: 'rgba(60,10,5,0.7)' });
}

export function drawFooter(ctx) {
  ctx.fillStyle = 'rgba(18, 11, 7, 0.82)';
  ctx.fillRect(VIEW.left - 12, 693, FIELD.width - VIEW.left + 12, 27);
  drawText(ctx, QUANTITY_LINE, (VIEW.left + FIELD.width) / 2, 712, { size: 13, color: '#e8cf9c', align: 'center' });
}

function stoneRow(ctx, x, y, team, used) {
  for (let index = 0; index < STONES_PER_TEAM; index += 1) {
    const left = index >= used;
    ctx.fillStyle = left ? TEAM_COLORS[team] : 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.arc(x + index * 15, y, 5.5, 0, Math.PI * 2);
    ctx.fill();
    if (left) {
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
}

export function drawScoreboard(ctx, m) {
  // end / ice / stones-left card
  card(ctx, 335, 38, 290, 110, 'rgba(24, 15, 10, 0.88)');
  drawText(ctx, `END ${Math.min(m.endNo, m.ends)} OF ${m.ends}`, 350, 66, { size: 25, color: '#fff3d2' });
  drawText(ctx, `${TEAM_NAMES[m.hammer]} HAS THE HAMMER`, 350, 88, { size: 13, color: AMBER });
  const ice = m.ice;
  drawText(ctx, `ICE  ${ice.name.toUpperCase()}`, 350, 112, { size: 13, color: '#cfe6f7', maxWidth: 266 });
  drawText(ctx, `${ice.temp.toFixed(1)} C  CURL x${ice.curl.toFixed(2)}  SPEED x${(1 / ice.fric).toFixed(2)}`, 350, 130, { size: 12, color: '#9fc4de', maxWidth: 266 });
  stoneRow(ctx, 505, 56, 0, m.thrownBy[0]);
  stoneRow(ctx, 505, 76, 1, m.thrownBy[1]);
  drawText(ctx, `${STONES_PER_TEAM - m.thrownBy[0]} v ${STONES_PER_TEAM - m.thrownBy[1]} LEFT`, 568, 98, { size: 11, color: '#e8cf9c', align: 'center', weight: '600' });

  // hanging line-score board
  const columns = m.ends;
  const cell = columns > 8 ? 36 : 44;
  const width = 118 + columns * cell + 58;
  const x0 = FIELD.width - 10 - width;
  const y0 = 38;
  card(ctx, x0, y0, width, 110, '#23160f');
  ctx.fillStyle = '#35241a';
  roundRect(ctx, x0 + 4, y0 + 4, width - 8, 102, 7);
  ctx.fill();
  ctx.fillStyle = '#b8924f';
  ctx.fillRect(x0 + 24, y0 - 8, 3, 10);
  ctx.fillRect(x0 + width - 27, y0 - 8, 3, 10);
  for (let end = 0; end < columns; end += 1) {
    const cx = x0 + 118 + end * cell + cell / 2;
    const current = end === m.endNo - 1 && m.phase !== PHASE_OVER;
    if (current) {
      ctx.fillStyle = 'rgba(255, 207, 122, 0.2)';
      ctx.fillRect(cx - cell / 2 + 1, y0 + 8, cell - 2, 94);
    }
    drawText(ctx, String(end + 1), cx, y0 + 28, { size: 14, color: current ? AMBER : '#b9a47c', align: 'center' });
    for (let team = 0; team < 2; team += 1) {
      const value = m.rows[team][end];
      drawText(ctx, value === undefined ? (current ? '.' : '') : String(value), cx, y0 + 62 + team * 30, {
        size: 24,
        color: value > 0 ? '#fff3d2' : '#8f7f62',
        align: 'center',
      });
    }
  }
  const totals = [m.rows[0].reduce((a, b) => a + b, 0), m.rows[1].reduce((a, b) => a + b, 0)];
  const tx = x0 + width - 31;
  drawText(ctx, 'TOT', tx, y0 + 28, { size: 13, color: '#b9a47c', align: 'center' });
  const names = ['YOU', m.rival.name.split(' ')[0].toUpperCase()];
  for (let team = 0; team < 2; team += 1) {
    const ly = y0 + 62 + team * 30;
    ctx.fillStyle = TEAM_COLORS[team];
    roundRect(ctx, x0 + 12, ly - 21, 26, 26, 5);
    ctx.fill();
    if (m.hammer === team) {
      ctx.fillStyle = '#ffd34d';
      ctx.beginPath();
      ctx.arc(x0 + 46, ly - 8, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
    drawText(ctx, names[team], x0 + 56, ly - 1, { size: 15, color: '#fff3d2', maxWidth: 60 });
    drawText(ctx, String(totals[team]), tx, ly, { size: 28, color: '#ffe9a8', align: 'center' });
  }
}

/** Remaining-distance read-out while a stone slides: where it will stop if nobody sweeps. */
function slideReadout(m) {
  const flight = m.flight;
  const stone = m.stones[flight.id];
  if (!stone.alive) return { text: 'THE STONE IS OUT OF PLAY', color: '#ffb0a0' };
  const speed = Math.hypot(stone.vx, stone.vy);
  const restX = stone.x + (speed * speed) / (2 * FRIC * m.ice.fric);
  const spot = describeSpot(restX, stone.y);
  if (flight.team !== 0) return { text: `${m.rival.name.toUpperCase()}'S STONE: RUNNING TO ${spot}`, color: '#d6e6ff' };
  if (flight.kind.arrive > 0) return { text: `${flight.kind.name}: ${speed.toFixed(2)} m/s - SWEEP TO KEEP IT STRAIGHT`, color: AMBER };
  const miss = restX - flight.target.x;
  if (Math.abs(miss) < 0.12) return { text: `RUNNING TRUE TO ${spot} - LEAVE IT`, color: '#b8ffb0' };
  return miss < 0
    ? { text: `RUNNING ${Math.abs(miss).toFixed(1)} m SHORT OF THE AIM - SWEEP!`, color: '#ffd27a' }
    : { text: `RUNNING ${miss.toFixed(1)} m LONG - STOP SWEEPING`, color: '#ff9e8c' };
}

/** The PLAN strip: line 1 says what the shot is and what it does, line 2 the cost of getting it wrong. */
export function drawPlanStrip(ctx, m) {
  const x = 335;
  const y = 154;
  const w = FIELD.width - x - 10;
  card(ctx, x, y, w, 42, 'rgba(24, 15, 10, 0.9)');
  ctx.fillStyle = AMBER;
  roundRect(ctx, x + 8, y + 8, 56, 26, 6);
  ctx.fill();
  drawText(ctx, 'PLAN', x + 36, y + 27, { size: 16, color: INK, align: 'center' });
  const standing = m.standingScore();
  const nowText = standing.team < 0 ? 'NO STONE IN THE HOUSE YET' : `NOW ${TEAM_NAMES[standing.team]} ${standing.points}`;
  let line1 = '';
  let line2 = '';
  let color1 = '#fff3d2';
  if (m.phase === PHASE_AIM && m.aim.plan) {
    const plan = m.aim.plan;
    line1 = plan.ok
      ? `${plan.kind.name} - ${handleById(m.aim.handle).name} - ${plan.speed.toFixed(2)} m/s to ${describeSpot(plan.target.x, plan.target.y)}`
      : `${plan.kind.name} CANNOT REACH THAT SPOT - AIM CLOSER`;
    const worst = m.previews.reduce((a, b) => (b.gain < a.gain ? b : a), m.previews[0]);
    const best = m.previews.reduce((a, b) => (b.gain > a.gain ? b : a), m.previews[0]);
    line2 = `${nowText}.  ${m.spinsLeft[0] > 0 ? `Best spin ${best.gain > 0 ? `+${best.gain}` : 'does nothing'}; worst spin ${worst.gain < 0 ? worst.gain : 'costs nothing'}.` : 'No spins left this end.'}`;
  } else if (m.phase === PHASE_THINK || m.phase === PHASE_SPIN) {
    line1 = m.phase === PHASE_SPIN ? 'THE DISC TURNS - EVERY STONE ON IT SWINGS WITH IT' : `${m.rival.name.toUpperCase()} IS READING THE ICE...`;
    line2 = nowText;
  } else if (m.phase === PHASE_TRAVEL && m.flight) {
    const readout = slideReadout(m);
    line1 = readout.text;
    color1 = readout.color;
    line2 = m.flight.team === 0 ? 'HOLD SPACE OR THE MOUSE BUTTON TO SWEEP: IT STRAIGHTENS THE CURL AND CARRIES THE STONE FURTHER.' : nowText;
  } else if (m.phase === PHASE_SETTLE) {
    line1 = nowText;
    line2 = m.lastScore && m.lastScore.team >= 0 ? `${TEAM_NAMES[m.lastScore.team]} would score ${m.lastScore.points} if the end stopped here.` : 'The house is empty.';
  } else if (m.phase === PHASE_END && m.endScore) {
    line1 = m.endScore.team < 0 ? 'BLANK END - NOBODY SCORES, THE HAMMER STAYS' : `${TEAM_NAMES[m.endScore.team]} SCORES ${m.endScore.points}`;
    line2 = 'Click or press Enter for the next end.';
  } else {
    line1 = `END ${m.endNo} OF ${m.ends}`;
    line2 = nowText;
  }
  drawText(ctx, line1, x + 76, y + 20, { size: 16, color: color1, maxWidth: w - 90 });
  drawText(ctx, line2, x + 76, y + 37, { size: 13, color: '#d9c49a', weight: '600', maxWidth: w - 90 });
}

/** The two spin chips lying on the ice above the house: where each turn of the disc would leave the score. */
export function drawSpinChips(ctx, m) {
  if (m.phase !== PHASE_AIM || m.spinsLeft[0] <= 0) return;
  const tee = worldToScreen(0, 0);
  const chips = [
    { preview: m.previews[0], key: 'A', label: 'SPIN -60', x: tee.x - 10, align: 'right' },
    { preview: m.previews[1], key: 'D', label: 'SPIN +60', x: tee.x + 10, align: 'left' },
  ];
  for (const chip of chips) {
    const after = chip.preview.after;
    const text = after.team < 0 ? 'EMPTY' : `${TEAM_NAMES[after.team]} ${after.points}`;
    const w = 196;
    const x = chip.align === 'right' ? chip.x - w : chip.x;
    const y = 214;
    ctx.save();
    ctx.shadowColor = 'rgba(30,20,10,0.5)';
    ctx.shadowBlur = 6;
    ctx.fillStyle = 'rgba(28, 18, 12, 0.9)';
    roundRect(ctx, x, y, w, 30, 15);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = after.team < 0 ? '#7a6a4a' : TEAM_COLORS[after.team];
    roundRect(ctx, chip.align === 'right' ? x + w - 82 : x + 8, y + 5, 74, 20, 10);
    ctx.fill();
    drawText(ctx, text, chip.align === 'right' ? x + w - 45 : x + 45, y + 20, { size: 14, color: '#fff', align: 'center' });
    const gain = chip.preview.gain;
    const tag = gain === 0 ? 'no change' : gain > 0 ? `+${gain} for you` : `${gain} for you`;
    drawText(ctx, `${chip.key}  ${chip.label}`, chip.align === 'right' ? x + 12 : x + 90, y + 14, { size: 12, color: AMBER });
    drawText(ctx, tag, chip.align === 'right' ? x + 12 : x + 90, y + 26, { size: 11, color: gain > 0 ? '#b8ffb0' : gain < 0 ? '#ff9e8c' : '#c9b48a', weight: '600' });
  }
}

export function drawFloaters(ctx, m) {
  for (const item of m.floaters) {
    const spot = worldToScreen(item.x, item.y);
    const rise = (2.4 - item.time) * 14;
    ctx.save();
    ctx.globalAlpha = Math.min(1, item.time * 1.6);
    drawText(ctx, item.text, Math.max(430, Math.min(1180, spot.x)), spot.y - rise - 24, { size: 17, color: item.color, align: 'center', halo: 'rgba(30,20,10,0.85)' });
    ctx.restore();
  }
}

/** Big centre-ice banners: the new end, the end score. */
export function drawBanner(ctx, m) {
  let title = '';
  let sub = '';
  if (m.phase === PHASE_INTRO) {
    title = `END ${m.endNo} OF ${m.ends}`;
    sub = `${TEAM_NAMES[m.hammer]} HAS THE HAMMER  -  ${m.ice.name.toUpperCase()} ICE  -  ${m.venue.name.toUpperCase()}`;
  } else if (m.phase === PHASE_END && m.endScore) {
    title = m.endScore.team < 0 ? 'BLANK END' : `${TEAM_NAMES[m.endScore.team]} SCORES ${m.endScore.points}`;
    sub = m.endNo >= m.ends ? 'CLICK FOR THE FINAL RESULT' : 'CLICK OR PRESS ENTER FOR THE NEXT END';
  } else {
    return;
  }
  const cx = 640;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 16;
  ctx.fillStyle = 'rgba(28, 17, 11, 0.9)';
  roundRect(ctx, cx - 300, 262, 600, 104, 14);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = AMBER;
  ctx.lineWidth = 2;
  roundRect(ctx, cx - 294, 268, 588, 92, 10);
  ctx.stroke();
  drawText(ctx, title, cx, 321, { size: 42, color: '#fff3d2', align: 'center' });
  drawText(ctx, sub, cx, 349, { size: 14, color: AMBER, align: 'center', maxWidth: 570 });
}

export function drawToasts(ctx, m) {
  m.toast.forEach((item, index) => {
    const achievement = ACHIEVEMENTS.find((entry) => entry.id === item.id);
    if (!achievement) return;
    const y = 214 + index * 50;
    ctx.save();
    ctx.globalAlpha = Math.min(1, item.time);
    ctx.fillStyle = 'rgba(28, 17, 11, 0.94)';
    roundRect(ctx, 340, y, 270, 42, 10);
    ctx.fill();
    ctx.strokeStyle = AMBER;
    ctx.lineWidth = 2;
    ctx.stroke();
    drawText(ctx, 'ACHIEVEMENT UNLOCKED', 354, y + 17, { size: 11, color: AMBER });
    drawText(ctx, `${achievement.name} - ${achievement.text}`, 354, y + 34, { size: 12, color: '#fff3d2', weight: '600', maxWidth: 246 });
    ctx.restore();
  });
}

/** The left bench: rival card, their announced intent, the shot list, the turn and spin keys. */
export function drawBench(ctx, m, time) {
  const wood = ctx.createLinearGradient(0, 30, 0, FIELD.height);
  wood.addColorStop(0, '#4a2f1f');
  wood.addColorStop(1, '#2a1a11');
  ctx.fillStyle = wood;
  ctx.fillRect(0, 30, VIEW.left - 12, FIELD.height - 30);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let y = 44; y < FIELD.height; y += 26) ctx.fillRect(0, y, VIEW.left - 12, 2);
  ctx.fillStyle = '#b8924f';
  ctx.fillRect(VIEW.left - 14, 30, 3, FIELD.height - 30);

  // rival card
  card(ctx, 10, 38, 296, 140, CREAM);
  ctx.save();
  roundRect(ctx, 18, 46, 92, 124, 8);
  ctx.clip();
  const backdrop = ctx.createLinearGradient(0, 46, 0, 170);
  backdrop.addColorStop(0, m.venue.banner);
  backdrop.addColorStop(1, '#1d130d');
  ctx.fillStyle = backdrop;
  ctx.fillRect(18, 46, 92, 124);
  const mood = m.phase === PHASE_END && m.endScore ? (m.endScore.team === 1 ? 'cheer' : m.endScore.team === 0 ? 'worry' : 'smile') : m.phase === PHASE_THINK ? 'smirk' : 'smile';
  drawFace(ctx, 64, 100 + Math.sin(time * 1.6) * 1.2, 31, m.rival.face, mood, TEAM_COLORS[1]);
  ctx.restore();
  drawText(ctx, m.rival.name.toUpperCase(), 120, 70, { size: 16, color: INK, maxWidth: 178 });
  drawText(ctx, `${m.rival.from}  -  RIVAL ${m.rivalIndex + 1} OF ${RIVALS.length}`, 120, 88, { size: 11, color: '#7a5a38', weight: '600', maxWidth: 178 });
  drawWrapped(ctx, STYLES[m.rival.style], 120, 108, 178, 12, 14, { color: '#4a3220', weight: '700' });
  drawWrapped(ctx, `"${m.rival.line}"`, 120, 150, 178, 12, 14, { color: '#6b4b2f', weight: '600', family: 'Georgia, serif' });

  // intent
  card(ctx, 10, 186, 296, 106, '#241810');
  drawText(ctx, `${m.rival.name.split(' ')[0].toUpperCase()}'S NEXT SHOT`, 22, 208, { size: 13, color: AMBER });
  const hintText = m.phase === PHASE_AIM ? (m.hint ? m.hint.text : 'reading the ice...') : m.phase === PHASE_THINK && m.pending ? m.pending.text : m.phase === PHASE_THINK ? 'reading the ice...' : 'waiting for the stones to stop';
  drawWrapped(ctx, hintText, 22, 228, 272, 14, 17, { color: '#fff3d2', weight: '600' });
  drawText(ctx, 'IF YOU LEAVE THE DISC ALONE', 22, 282, { size: 10, color: '#a8926a', weight: '600' });

  // shot list
  card(ctx, 10, 300, 296, 252, '#2f2016');
  drawText(ctx, 'SHOT  (UP / DOWN OR 1-9, 0)', 22, 320, { size: 12, color: AMBER });
  SHOT_KINDS.forEach((kind, index) => {
    const y = 330 + index * 18.5;
    const selected = kind.id === m.aim.kind;
    if (selected) {
      ctx.fillStyle = '#c8812f';
      roundRect(ctx, 16, y, 284, 17, 5);
      ctx.fill();
    }
    drawText(ctx, `${index < 9 ? index + 1 : index === 9 ? 0 : index === 10 ? '-' : '='}  ${kind.name}`, 24, y + 13, { size: 12, color: selected ? '#fff' : '#d9c49a' });
    drawText(ctx, kind.arrive === 0 ? 'STOPS' : `HITS ${kind.arrive.toFixed(1)}`, 292, y + 13, { size: 11, color: selected ? '#fff3d2' : '#9f8a62', align: 'right', weight: '600' });
  });

  // handle chips
  card(ctx, 10, 558, 296, 56, '#2f2016');
  const keys = { '-1': 'Q', 1: 'E', 0: 'R' };
  HANDLES.forEach((handle, index) => {
    const x = 18 + index * 96;
    const selected = handle.id === m.aim.handle;
    ctx.fillStyle = selected ? '#c8812f' : 'rgba(255,255,255,0.08)';
    roundRect(ctx, x, 566, 90, 40, 8);
    ctx.fill();
    drawText(ctx, `${keys[handle.id]}  ${handle.short}`, x + 45, 584, { size: 14, color: selected ? '#fff' : '#d9c49a', align: 'center' });
    drawText(ctx, handle.id === 0 ? 'no curl' : handle.id > 0 ? 'curls down' : 'curls up', x + 45, 599, { size: 10, color: selected ? '#fff3d2' : '#9f8a62', align: 'center', weight: '600' });
  });

  // spin keys
  card(ctx, 10, 620, 296, 64, '#241810');
  drawText(ctx, 'CENTRE DISC SPINS', 22, 640, { size: 12, color: AMBER });
  for (let index = 0; index < SPINS_PER_END; index += 1) {
    ctx.fillStyle = index < m.spinsLeft[0] ? '#ffd34d' : 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    ctx.arc(190 + index * 22, 636, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  drawText(ctx, 'A / D  TURN 60 DEG      SHIFT + A / D  TURN 180', 22, 660, { size: 11, color: '#e8cf9c', weight: '600' });
  drawText(ctx, 'CLICK THE ICE OR PRESS SPACE TO THROW', 22, 676, { size: 11, color: '#bda67a', weight: '600' });
}

export { wrapLines };
