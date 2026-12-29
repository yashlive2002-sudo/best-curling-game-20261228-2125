// Granite stones with coloured handles, the frosted brush trail, and the aim overlay (path, ghost stone, weight).
import { STONE_R, TEAM_COLORS, TEAM_DARK, VIEW, worldToScreen } from '../config.js';
import { drawText } from './shapes.js';

const PX = STONE_R * VIEW.scale * 1.12;

export function drawStone(ctx, stone, options) {
  const { x, y } = worldToScreen(stone.x, stone.y);
  const alpha = options?.alpha ?? 1;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  if (options?.scoring) {
    const pulse = 0.55 + 0.25 * Math.sin((options.time ?? 0) * 4);
    ctx.fillStyle = `rgba(255, 214, 90, ${pulse * 0.55})`;
    ctx.beginPath();
    ctx.arc(0, 0, PX + 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 190, 40, ${pulse + 0.2})`;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(25, 40, 70, 0.3)';
  ctx.beginPath();
  ctx.ellipse(3, 5, PX, PX * 0.94, 0, 0, Math.PI * 2);
  ctx.fill();
  const granite = ctx.createRadialGradient(-PX * 0.4, -PX * 0.4, 1, 0, 0, PX);
  granite.addColorStop(0, '#d5d8dc');
  granite.addColorStop(0.55, '#8e949a');
  granite.addColorStop(1, '#4a4f55');
  ctx.fillStyle = granite;
  ctx.beginPath();
  ctx.arc(0, 0, PX, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(30,30,35,0.7)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // running band
  ctx.strokeStyle = 'rgba(40,44,50,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, PX * 0.8, 0, Math.PI * 2);
  ctx.stroke();
  // coloured top plate with a handle bar, turning as the stone does
  ctx.rotate(stone.rot);
  const plate = ctx.createRadialGradient(-PX * 0.2, -PX * 0.2, 1, 0, 0, PX * 0.66);
  plate.addColorStop(0, '#ffffff');
  plate.addColorStop(0.25, TEAM_COLORS[stone.team]);
  plate.addColorStop(1, TEAM_DARK[stone.team]);
  ctx.fillStyle = plate;
  ctx.beginPath();
  ctx.arc(0, 0, PX * 0.62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = TEAM_DARK[stone.team];
  ctx.fillRect(-PX * 0.52, -PX * 0.09, PX * 1.04, PX * 0.18);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fillRect(-PX * 0.52, -PX * 0.09, PX * 1.04, PX * 0.05);
  ctx.beginPath();
  ctx.arc(0, 0, PX * 0.14, 0, Math.PI * 2);
  ctx.fillStyle = '#f4efe0';
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = alpha * 0.7;
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.ellipse(x - PX * 0.45, y - PX * 0.5, PX * 0.2, PX * 0.1, -0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The brush trail: a thin scuff where the stone slid, a wide frosted band where it was swept. */
export function drawTrail(ctx, trail) {
  if (!trail || trail.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const tracePath = (from, to) => {
    ctx.beginPath();
    for (let index = from; index <= to; index += 1) {
      const spot = worldToScreen(trail[index].x, trail[index].y);
      if (index === from) ctx.moveTo(spot.x, spot.y);
      else ctx.lineTo(spot.x, spot.y);
    }
  };
  // thin scuff along the whole slide, then one frosted band per swept run
  ctx.strokeStyle = 'rgba(120, 160, 200, 0.3)';
  ctx.lineWidth = 3;
  tracePath(0, trail.length - 1);
  ctx.stroke();
  let start = -1;
  for (let index = 1; index <= trail.length; index += 1) {
    const swept = index < trail.length && trail[index].swept;
    if (swept && start < 0) start = index - 1;
    if (!swept && start >= 0) {
      tracePath(start, index - 1);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 17;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(180, 220, 245, 0.6)';
      ctx.lineWidth = 6;
      ctx.stroke();
      start = -1;
    }
  }
  ctx.restore();
}

/** The planned path (dashed), the aim point with a ghost stone, and the weight read-out. */
export function drawAim(ctx, plan, snapped, time) {
  if (!plan || !plan.path) return;
  ctx.save();
  ctx.setLineDash([9, 8]);
  ctx.lineDashOffset = -time * 24;
  ctx.strokeStyle = plan.ok ? 'rgba(255, 140, 40, 0.95)' : 'rgba(210, 40, 40, 0.9)';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  plan.path.forEach((point, index) => {
    const spot = worldToScreen(point.x, point.y);
    if (index === 0) ctx.moveTo(spot.x, spot.y);
    else ctx.lineTo(spot.x, spot.y);
  });
  ctx.stroke();
  ctx.setLineDash([]);
  const target = worldToScreen(plan.target.x, plan.target.y);
  ctx.strokeStyle = snapped >= 0 ? '#ff4a3a' : '#ff8a28';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(target.x, target.y, PX + 5 + Math.sin(time * 5) * 1.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(target.x - PX - 12, target.y);
  ctx.lineTo(target.x - PX - 3, target.y);
  ctx.moveTo(target.x + PX + 3, target.y);
  ctx.lineTo(target.x + PX + 12, target.y);
  ctx.moveTo(target.x, target.y - PX - 12);
  ctx.lineTo(target.x, target.y - PX - 3);
  ctx.moveTo(target.x, target.y + PX + 3);
  ctx.lineTo(target.x, target.y + PX + 12);
  ctx.stroke();
  ctx.restore();
  const label = plan.ok ? `${plan.speed.toFixed(2)} m/s` : 'OUT OF REACH';
  drawText(ctx, label, target.x, target.y - PX - 18, { size: 14, color: '#fff', halo: 'rgba(120, 50, 10, 0.9)', align: 'center' });
}
