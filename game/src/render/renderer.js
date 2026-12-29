// Paints one frame of the match: room, ice, disc, trail, stones, sweepers, aim overlay, then the printed HUD.
import { FIELD, STONE_R, VIEW, worldToScreen } from '../config.js';
import { PHASE_AIM, PHASE_END, PHASE_SETTLE, PHASE_SPIN, PHASE_THINK, PHASE_TRAVEL } from '../game/match.js';
import { drawCrowd, drawSweepers } from './people.js';
import { drawBanner, drawBench, drawFloaters, drawFooter, drawGimmickBand, drawPlanStrip, drawScoreboard, drawSpinChips, drawToasts } from './hud.js';
import { drawDisc, ensureBaked } from './rink.js';
import { drawAim, drawStone, drawTrail } from './stones.js';

const READY_X = -6.72;

export function drawMatch(ctx, m, time) {
  const baked = ensureBaked(m.venue);
  ctx.drawImage(baked.backdrop, 0, 0);
  const excitement = m.phase === PHASE_END ? 1 : m.shake;
  drawCrowd(ctx, m.venue, time, excitement);
  ctx.save();
  if (m.shake > 0.02) ctx.translate((Math.random() - 0.5) * m.shake * 5, (Math.random() - 0.5) * m.shake * 5);
  ctx.drawImage(baked.ice, 0, 0);
  ctx.save();
  ctx.beginPath();
  ctx.rect(VIEW.left, VIEW.top, VIEW.right - VIEW.left, VIEW.bottom - VIEW.top);
  ctx.clip();
  drawTrail(ctx, m.flight ? m.flight.trail : null);
  drawDisc(ctx, m.discAngle, m.phase === PHASE_SPIN);
  const scoring = m.phase === PHASE_TRAVEL || m.phase === PHASE_SPIN ? new Set() : m.scoringIds();

  // the stone waiting to be thrown, and the sweepers lined up beside it
  const aiming = m.phase === PHASE_AIM || m.phase === PHASE_THINK;
  if (aiming) {
    const team = m.turnTeam;
    const ready = { team, x: READY_X, y: 0, rot: time * 0.4 };
    const spot = worldToScreen(READY_X, 0);
    drawSweepers(ctx, spot.x + 52, spot.y, team, false, time);
    drawStone(ctx, ready, { time });
    if (m.phase === PHASE_AIM) drawAim(ctx, m.aim.plan, m.aim.snapped, time);
  }
  for (const stone of m.stones) {
    if (stone.alive) drawStone(ctx, stone, { scoring: scoring.has(stone.id), time });
  }
  if (m.phase === PHASE_TRAVEL && m.flight) {
    const stone = m.stones[m.flight.id];
    if (stone.alive) {
      const spot = worldToScreen(stone.x, stone.y);
      drawSweepers(ctx, spot.x - 2, spot.y, m.flight.team, m.flight.sweeping, time);
      drawStone(ctx, stone, { time });
    }
  }
  ctx.restore();
  drawSpinChips(ctx, m);
  ctx.restore();
  const vignette = ctx.createRadialGradient(800, 440, 280, 800, 440, 760);
  vignette.addColorStop(0, 'rgba(40, 18, 5, 0)');
  vignette.addColorStop(1, 'rgba(40, 18, 5, 0.34)');
  ctx.fillStyle = vignette;
  ctx.fillRect(VIEW.left, VIEW.top, VIEW.right - VIEW.left, VIEW.bottom - VIEW.top);
  drawFloaters(ctx, m);
  drawBench(ctx, m, time);
  drawGimmickBand(ctx);
  drawScoreboard(ctx, m);
  drawPlanStrip(ctx, m);
  drawFooter(ctx);
  drawBanner(ctx, m);
  drawToasts(ctx, m);
}

export { PHASE_SETTLE, STONE_R };
