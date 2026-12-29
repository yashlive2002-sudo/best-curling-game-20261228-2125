// Full-screen pages: the title with the 24-rival ladder, the shot codex (36 shots, 12 ice conditions,
// 8 venues, 20 achievements) and the match-over page.
import { FIELD, MATCH_LENGTHS, TEAM_COLORS } from '../config.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { ICE_CONDITIONS } from '../data/ice.js';
import { RIVALS, STYLES } from '../data/rivals.js';
import { HANDLES, SHOT_KINDS } from '../data/shotkinds.js';
import { VENUES, venueForRival } from '../data/venues.js';
import { drawCrowd, drawFace } from './people.js';
import { ensureBaked } from './rink.js';
import { drawText, glow, roundRect } from './shapes.js';
import { GIMMICK, QUANTITY_LINE } from './hud.js';

const CREAM = '#f4e8cc';
const AMBER = '#ffcf7a';
const TILE = { cols: 8, w: 142, h: 150, gapX: 12, gapY: 12, x: 40, y: 232 };

export function ladderTileAt(px, py) {
  for (let index = 0; index < RIVALS.length; index += 1) {
    const col = index % TILE.cols;
    const row = Math.floor(index / TILE.cols);
    const x = TILE.x + col * (TILE.w + TILE.gapX);
    const y = TILE.y + row * (TILE.h + TILE.gapY);
    if (px >= x && px <= x + TILE.w && py >= y && py <= y + TILE.h) return index;
  }
  return -1;
}

export const START_BUTTON = { x: 880, y: 92, w: 360, h: 54 };

function backdropFor(ctx, venue, time) {
  const baked = ensureBaked(venue);
  ctx.drawImage(baked.backdrop, 0, 0);
  drawCrowd(ctx, venue, time, 0.35);
  const floor = ctx.createLinearGradient(0, 180, 0, FIELD.height);
  floor.addColorStop(0, '#26170f');
  floor.addColorStop(1, '#150d08');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 180, FIELD.width, FIELD.height - 180);
  glow(ctx, 640, 190, 520, venue.glow, 0.18);
}

export function drawTitle(ctx, state, time) {
  const venue = venueForRival(state.selected);
  backdropFor(ctx, venue, time);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(0, 0, FIELD.width, 30);
  drawText(ctx, GIMMICK, FIELD.width / 2, 21, { size: 19, color: '#ffd9a0', align: 'center' });
  drawText(ctx, 'CENTRE DISC', 40, 118, { size: 74, color: '#fff3d2', halo: 'rgba(60,20,5,0.8)', family: 'Georgia, serif' });
  drawText(ctx, 'CURLING WITH A TURNTABLE IN THE HOUSE', 44, 150, { size: 20, color: AMBER });
  drawText(ctx, 'Spin the disc and every stone on it swings to a new score.', 44, 176, { size: 16, color: '#f0dcb4', weight: '600' });
  drawText(ctx, 'Draw, hit, sweep the curl straight - then turn the disc to steal the end.', 44, 198, { size: 16, color: '#f0dcb4', weight: '600' });

  // start button and match length
  const button = START_BUTTON;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 12;
  const fill = ctx.createLinearGradient(0, button.y, 0, button.y + button.h);
  fill.addColorStop(0, '#e8742a');
  fill.addColorStop(1, '#b0431a');
  ctx.fillStyle = fill;
  roundRect(ctx, button.x, button.y, button.w, button.h, 12);
  ctx.fill();
  ctx.restore();
  drawText(ctx, `PLAY ${RIVALS[state.selected].name.toUpperCase()}`, button.x + button.w / 2, button.y + 34, { size: 22, color: '#fff', align: 'center', maxWidth: 330 });
  drawText(ctx, `MATCH LENGTH  < ${MATCH_LENGTHS[state.lengthIndex]} ENDS >  (L)      CODEX (C)      ENTER TO PLAY`, button.x + button.w / 2, button.y + 78, { size: 13, color: '#e8cf9c', align: 'center' });

  RIVALS.forEach((rival, index) => {
    const col = index % TILE.cols;
    const row = Math.floor(index / TILE.cols);
    const x = TILE.x + col * (TILE.w + TILE.gapX);
    const y = TILE.y + row * (TILE.h + TILE.gapY);
    const selected = index === state.selected;
    const won = state.progress.hasBeaten(index);
    const tileVenue = venueForRival(index);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = selected ? 16 : 6;
    ctx.fillStyle = selected ? '#fff2cc' : CREAM;
    roundRect(ctx, x, y, TILE.w, TILE.h, 10);
    ctx.fill();
    ctx.restore();
    ctx.save();
    roundRect(ctx, x + 6, y + 6, TILE.w - 12, 86, 7);
    ctx.clip();
    const back = ctx.createLinearGradient(0, y, 0, y + 92);
    back.addColorStop(0, tileVenue.banner);
    back.addColorStop(1, '#22160f');
    ctx.fillStyle = back;
    ctx.fillRect(x + 6, y + 6, TILE.w - 12, 86);
    drawFace(ctx, x + TILE.w / 2, y + 48, 25, rival.face, selected ? 'smirk' : 'smile', TEAM_COLORS[1]);
    ctx.restore();
    drawText(ctx, rival.name, x + TILE.w / 2, y + 108, { size: 12, color: '#2e1f14', align: 'center', maxWidth: TILE.w - 12 });
    drawText(ctx, `${rival.from} - ${rival.style.toUpperCase()}`, x + TILE.w / 2, y + 123, { size: 10, color: '#7a5a38', align: 'center', maxWidth: TILE.w - 12, weight: '600' });
    drawText(ctx, `favours ${SHOT_KINDS[rival.fav].name}`, x + TILE.w / 2, y + 138, { size: 10, color: '#7a5a38', align: 'center', maxWidth: TILE.w - 12, weight: '600' });
    drawText(ctx, String(index + 1), x + 16, y + 22, { size: 14, color: '#fff3d2', halo: 'rgba(0,0,0,0.6)' });
    if (won) {
      ctx.fillStyle = '#ffd34d';
      ctx.beginPath();
      ctx.arc(x + TILE.w - 18, y + 20, 9, 0, Math.PI * 2);
      ctx.fill();
      drawText(ctx, 'W', x + TILE.w - 18, y + 25, { size: 11, color: '#3a2a10', align: 'center' });
    }
    if (selected) {
      ctx.strokeStyle = '#ff8a28';
      ctx.lineWidth = 4;
      roundRect(ctx, x, y, TILE.w, TILE.h, 10);
      ctx.stroke();
    }
  });

  const rival = RIVALS[state.selected];
  drawText(ctx, 'THE RIVAL LADDER', 40, 222, { size: 16, color: AMBER });
  drawText(ctx, `${venue.name.toUpperCase()}  -  ${STYLES[rival.style]}  -  "${rival.line}"`, 1240, 222, { size: 13, color: '#e8cf9c', align: 'right', weight: '600', maxWidth: 900 });
  ctx.fillStyle = 'rgba(18, 11, 7, 0.85)';
  ctx.fillRect(0, 693, FIELD.width, 27);
  drawText(ctx, QUANTITY_LINE, FIELD.width / 2, 712, { size: 13, color: '#e8cf9c', align: 'center' });
}

export function drawCodex(ctx, state, time) {
  backdropFor(ctx, VENUES[3], time);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(0, 0, FIELD.width, 30);
  drawText(ctx, GIMMICK, FIELD.width / 2, 21, { size: 19, color: '#ffd9a0', align: 'center' });
  drawText(ctx, 'THE SHOT CODEX', 40, 92, { size: 44, color: '#fff3d2', halo: 'rgba(60,20,5,0.8)', family: 'Georgia, serif' });
  drawText(ctx, '12 SHOT KINDS x 3 RELEASES = 36 SHOTS     (C OR ESC TO GO BACK)', 44, 124, { size: 15, color: AMBER });
  // 36 shot cards: 12 columns of kinds are too wide, so three rows (one per release) of twelve small cards
  HANDLES.forEach((handle, row) => {
    const y = 140 + row * 118;
    drawText(ctx, `${handle.name}  -  ${handle.id === 0 ? 'no curl, wider wobble' : handle.id > 0 ? 'curls down the sheet' : 'curls up the sheet'}`, 40, y + 12, { size: 13, color: '#e8cf9c' });
    SHOT_KINDS.forEach((kind, index) => {
      const x = 40 + index * 100;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 6;
      ctx.fillStyle = CREAM;
      roundRect(ctx, x, y + 20, 94, 84, 8);
      ctx.fill();
      ctx.restore();
      drawShotDiagram(ctx, x + 4, y + 24, 86, 40, kind, handle);
      drawText(ctx, kind.name, x + 47, y + 78, { size: 11, color: '#2e1f14', align: 'center', maxWidth: 88 });
      drawText(ctx, kind.arrive === 0 ? 'stops on the aim' : `arrives ${kind.arrive.toFixed(1)} m/s`, x + 47, y + 92, { size: 9, color: '#7a5a38', align: 'center', weight: '600', maxWidth: 88 });
    });
  });
  // ice conditions
  drawText(ctx, 'ICE CONDITIONS (changes every end)', 40, 508, { size: 14, color: AMBER });
  ICE_CONDITIONS.forEach((ice, index) => {
    const x = 40 + (index % 6) * 200;
    const y = 520 + Math.floor(index / 6) * 36;
    ctx.fillStyle = 'rgba(244, 232, 204, 0.12)';
    roundRect(ctx, x, y, 192, 30, 6);
    ctx.fill();
    drawText(ctx, ice.name, x + 8, y + 13, { size: 11, color: '#fff3d2', maxWidth: 176 });
    drawText(ctx, `${ice.temp.toFixed(1)} C  curl x${ice.curl.toFixed(2)}  speed x${(1 / ice.fric).toFixed(2)}`, x + 8, y + 25, { size: 10, color: '#9fc4de', weight: '600', maxWidth: 176 });
  });
  // achievements
  drawText(ctx, `ACHIEVEMENTS ${state.progress.count()} OF ${ACHIEVEMENTS.length}`, 40, 612, { size: 14, color: AMBER });
  ACHIEVEMENTS.forEach((achievement, index) => {
    const x = 40 + (index % 10) * 120;
    const y = 622 + Math.floor(index / 10) * 32;
    const got = state.progress.has(achievement.id);
    ctx.fillStyle = got ? 'rgba(255, 207, 122, 0.85)' : 'rgba(244, 232, 204, 0.12)';
    roundRect(ctx, x, y, 114, 26, 6);
    ctx.fill();
    drawText(ctx, achievement.name, x + 57, y + 17, { size: 10.5, color: got ? '#2e1f14' : '#cdb98e', align: 'center', maxWidth: 106 });
  });
  ctx.fillStyle = 'rgba(18, 11, 7, 0.85)';
  ctx.fillRect(0, 693, FIELD.width, 27);
  drawText(ctx, QUANTITY_LINE, FIELD.width / 2, 712, { size: 13, color: '#e8cf9c', align: 'center' });
}

/** A tiny top-view sketch of a shot: the release, the curl, and where it ends (a hit shows a struck stone). */
function drawShotDiagram(ctx, x, y, w, h, kind, handle) {
  ctx.save();
  roundRect(ctx, x, y, w, h, 5);
  ctx.clip();
  ctx.fillStyle = '#e4f0f8';
  ctx.fillRect(x, y, w, h);
  const endX = x + w - 16;
  const midY = y + h / 2;
  ctx.fillStyle = '#6e9ad8';
  ctx.beginPath();
  ctx.arc(endX, midY, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(endX, midY, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8372f';
  ctx.beginPath();
  ctx.arc(endX, midY, 4.5, 0, Math.PI * 2);
  ctx.fill();
  const targetX = kind.group === 'guard' ? x + w * 0.5 : endX - (kind.id === 3 ? 7 : 0);
  const targetY = midY + (kind.id === 1 ? -9 : kind.id === 3 ? 0 : 0);
  const bend = handle.curl * 9;
  ctx.strokeStyle = '#e8742a';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(x + 4, midY - bend * 0.2 - (kind.id === 1 ? 6 : 0));
  ctx.quadraticCurveTo(x + w * 0.45, midY - bend - (kind.id === 1 ? 10 : 0), targetX, targetY);
  ctx.stroke();
  ctx.setLineDash([]);
  if (kind.group === 'hit' || kind.id === 3) {
    ctx.fillStyle = '#2a6fd0';
    ctx.beginPath();
    ctx.arc(kind.id === 3 ? endX : endX + 2, midY, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#d8372f';
  ctx.beginPath();
  ctx.arc(targetX, targetY, 5, 0, Math.PI * 2);
  ctx.fill();
  if (kind.group === 'hit') {
    ctx.strokeStyle = '#2a6fd0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(endX + 3, midY);
    ctx.lineTo(endX + 3 + kind.arrive * 3, midY - kind.arrive * 2 - 1);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawResult(ctx, match, time) {
  backdropFor(ctx, match.venue, time);
  const result = match.result;
  const headline = result.draw ? 'A DRAW' : result.won ? 'YOU WIN' : `${match.rival.name.split(' ')[0].toUpperCase()} WINS`;
  card(ctx, 330, 150, 620, 400);
  drawText(ctx, 'FINAL', 640, 205, { size: 22, color: AMBER, align: 'center' });
  drawText(ctx, headline, 640, 275, { size: 70, color: '#fff3d2', align: 'center', family: 'Georgia, serif', halo: 'rgba(60,20,5,0.8)' });
  drawText(ctx, `RED ${result.you}  -  ${result.them} BLUE`, 640, 330, { size: 34, color: '#ffe9a8', align: 'center' });
  ctx.save();
  roundRect(ctx, 560, 360, 160, 120, 10);
  ctx.clip();
  const back = ctx.createLinearGradient(0, 360, 0, 480);
  back.addColorStop(0, match.venue.banner);
  back.addColorStop(1, '#22160f');
  ctx.fillStyle = back;
  ctx.fillRect(560, 360, 160, 120);
  drawFace(ctx, 640, 425, 36, match.rival.face, result.won ? 'worry' : 'cheer', TEAM_COLORS[1]);
  ctx.restore();
  drawText(ctx, `${match.rival.name} - ${match.rival.from}`, 640, 505, { size: 15, color: '#e8cf9c', align: 'center' });
  drawText(ctx, 'CLICK OR PRESS ENTER FOR THE LADDER', 640, 535, { size: 14, color: AMBER, align: 'center' });
}

function card(ctx, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 24;
  ctx.fillStyle = 'rgba(28, 17, 11, 0.92)';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = AMBER;
  ctx.lineWidth = 2;
  roundRect(ctx, x + 8, y + 8, w - 16, h - 16, 12);
  ctx.stroke();
}

