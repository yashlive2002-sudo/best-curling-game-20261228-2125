// The sheet and its room: warm-lit stands, the boards, the pebbled ice with its lamp reflections, the lines
// and rings, and the spinning centre disc. The static part is painted once per venue into an offscreen canvas.
import { BACK_X, BUTTON_R, DISC, FIELD, HOG_X, HOUSE_R, RING_4, RING_8, SIDE_Y, START_X, VIEW, worldToScreen } from '../config.js';
import { createRandom } from '../random.js';
import { glow, hexAlpha, roundRect } from './shapes.js';

const baked = new Map();

function makeCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  return canvas;
}

function lampXs() {
  return [470, 760, 1050, 1230];
}

function bakeBackdrop(venue) {
  const canvas = makeCanvas();
  const ctx = canvas.getContext('2d');
  const wall = ctx.createLinearGradient(0, 0, 0, 215);
  wall.addColorStop(0, '#120b08');
  wall.addColorStop(0.35, venue.wall);
  wall.addColorStop(1, '#1a110c');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // hanging banners and a timber roof truss
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, 28, FIELD.width, 7);
  for (let x = 330; x < 1280; x += 190) {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(x, 28, 4, 20);
  }
  for (const [index, x] of [440, 700, 960, 1190].entries()) {
    ctx.fillStyle = index % 2 === 0 ? venue.banner : '#2a1f19';
    roundRect(ctx, x - 52, 36, 104, 22, 3);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 240, 210, 0.8)';
    ctx.font = '700 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(index % 2 === 0 ? venue.town.toUpperCase() : 'CENTRE DISC', x, 51);
  }
  // lamps: bright cones of warm light falling over the stands
  for (const x of lampXs()) {
    const cone = ctx.createLinearGradient(x, 30, x, 215);
    cone.addColorStop(0, hexAlpha(venue.glow, 0.34));
    cone.addColorStop(1, hexAlpha(venue.glow, 0));
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(x - 10, 30);
    ctx.lineTo(x + 10, 30);
    ctx.lineTo(x + 130, 215);
    ctx.lineTo(x - 130, 215);
    ctx.closePath();
    ctx.fill();
    glow(ctx, x, 32, 55, venue.glow, 0.95);
    ctx.fillStyle = '#fff1c9';
    ctx.beginPath();
    ctx.ellipse(x, 30, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  return canvas;
}

function bakeIce(venue) {
  const canvas = makeCanvas();
  const ctx = canvas.getContext('2d');
  const random = createRandom(11);
  const { left, right, top, bottom } = VIEW;
  // padded rail along the top, kick board along the bottom, end boards at the back
  const rail = ctx.createLinearGradient(0, top - 16, 0, top);
  rail.addColorStop(0, '#6b4528');
  rail.addColorStop(1, '#3d2615');
  ctx.fillStyle = rail;
  ctx.fillRect(left - 12, top - 16, right - left + 52, 17);
  ctx.fillStyle = 'rgba(255, 220, 160, 0.35)';
  ctx.fillRect(left - 12, top - 16, right - left + 52, 2);
  const kick = ctx.createLinearGradient(0, bottom, 0, bottom + 30);
  kick.addColorStop(0, '#5a3a22');
  kick.addColorStop(1, '#2a1a10');
  ctx.fillStyle = kick;
  ctx.fillRect(left - 12, bottom, right - left + 52, 44);
  ctx.fillStyle = '#2a1a10';
  ctx.fillRect(right, top - 16, 40, bottom - top + 60);
  ctx.fillStyle = 'rgba(255, 220, 160, 0.18)';
  ctx.fillRect(right, top - 16, 3, bottom - top + 60);
  // the ice
  const ice = ctx.createLinearGradient(0, top, 0, bottom);
  ice.addColorStop(0, '#c9dfee');
  ice.addColorStop(0.5, '#e2f0f8');
  ice.addColorStop(1, '#bfd7e8');
  ctx.fillStyle = ice;
  ctx.fillRect(left, top, right - left, bottom - top);
  // lamp reflections: long warm smears across the ice
  ctx.globalCompositeOperation = 'source-over';
  for (const x of lampXs()) {
    const lamp = ctx.createRadialGradient(x, top + 150, 0, x, top + 150, 260);
    lamp.addColorStop(0, hexAlpha(venue.glow, 0.42));
    lamp.addColorStop(1, hexAlpha(venue.glow, 0));
    ctx.fillStyle = lamp;
    ctx.fillRect(left, top, right - left, bottom - top);
  }
  // pebble and scratches
  ctx.save();
  ctx.beginPath();
  ctx.rect(left, top, right - left, bottom - top);
  ctx.clip();
  for (let index = 0; index < 2600; index += 1) {
    const x = random.range(left, right);
    const y = random.range(top, bottom);
    ctx.fillStyle = random.next() < 0.5 ? 'rgba(255,255,255,0.45)' : 'rgba(110,150,185,0.12)';
    ctx.beginPath();
    ctx.arc(x, y, random.range(0.6, 1.6), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.lineWidth = 1;
  for (let index = 0; index < 90; index += 1) {
    const x = random.range(left, right);
    const y = random.range(top, bottom);
    ctx.strokeStyle = random.next() < 0.5 ? 'rgba(255,255,255,0.5)' : 'rgba(120,160,195,0.2)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + random.range(20, 120), y + random.range(-6, 6));
    ctx.stroke();
  }
  // soft edge shading and frost where the boards meet the ice
  const edge = ctx.createLinearGradient(0, top, 0, top + 26);
  edge.addColorStop(0, 'rgba(60, 40, 25, 0.35)');
  edge.addColorStop(1, 'rgba(60, 40, 25, 0)');
  ctx.fillStyle = edge;
  ctx.fillRect(left, top, right - left, 26);
  const edge2 = ctx.createLinearGradient(0, bottom - 22, 0, bottom);
  edge2.addColorStop(0, 'rgba(60, 40, 25, 0)');
  edge2.addColorStop(1, 'rgba(60, 40, 25, 0.3)');
  ctx.fillStyle = edge2;
  ctx.fillRect(left, bottom - 22, right - left, 22);
  // lines
  const tee = worldToScreen(0, 0);
  const hog = worldToScreen(HOG_X, 0).x;
  const back = worldToScreen(BACK_X, 0).x;
  ctx.fillStyle = 'rgba(207, 58, 50, 0.85)';
  ctx.fillRect(hog - 6, top, 12, bottom - top);
  ctx.fillStyle = 'rgba(40, 70, 130, 0.28)';
  ctx.fillRect(tee.x - 1, top, 2, bottom - top);
  ctx.fillRect(left, tee.y - 1, back - left, 2);
  ctx.fillRect(back - 1, top, 2, bottom - top);
  // the house: twelve-foot blue, eight-foot white, four-foot red, and the button
  const rings = [[HOUSE_R, '#3f78c8'], [RING_8, '#f2f8fc'], [RING_4, '#cf3a30'], [BUTTON_R, '#f6fafc']];
  for (const [radius, colour] of rings) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.arc(tee.x, tee.y, radius * VIEW.scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(25, 60, 120, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  const bandShade = ctx.createRadialGradient(tee.x, tee.y, RING_8 * VIEW.scale, tee.x, tee.y, HOUSE_R * VIEW.scale);
  bandShade.addColorStop(0, 'rgba(255,255,255,0.14)');
  bandShade.addColorStop(1, 'rgba(10,30,80,0.22)');
  ctx.fillStyle = bandShade;
  ctx.beginPath();
  ctx.arc(tee.x, tee.y, HOUSE_R * VIEW.scale, 0, Math.PI * 2);
  ctx.arc(tee.x, tee.y, RING_8 * VIEW.scale, 0, Math.PI * 2, true);
  ctx.fill();
  ctx.restore();
  // painted line labels
  ctx.fillStyle = 'rgba(40, 70, 130, 0.55)';
  ctx.font = '700 11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('HOG LINE', hog + 10, top + 16);
  ctx.fillText('TEE LINE', tee.x + 5, top + 16);
  ctx.textAlign = 'right';
  ctx.fillText('BACK LINE', back - 5, bottom - 8);
  void START_X;
  void SIDE_Y;
  return canvas;
}

export function ensureBaked(venue) {
  if (!baked.has(venue.name)) baked.set(venue.name, { backdrop: bakeBackdrop(venue), ice: bakeIce(venue) });
  return baked.get(venue.name);
}

/** The spinning disc: a frosted-glass turntable with a brass rim, etched compass rose and studs, over the house. */
export function drawDisc(ctx, discAngle, spinning) {
  const centre = worldToScreen(DISC.x, DISC.y);
  const radius = DISC.r * VIEW.scale;
  ctx.save();
  ctx.translate(centre.x, centre.y);
  ctx.fillStyle = 'rgba(30, 50, 90, 0.25)';
  ctx.beginPath();
  ctx.arc(3, 5, radius + 8, 0, Math.PI * 2);
  ctx.arc(0, 0, radius, 0, Math.PI * 2, true);
  ctx.fill();
  const rim = ctx.createLinearGradient(-radius, -radius, radius, radius);
  rim.addColorStop(0, '#f6dc97');
  rim.addColorStop(0.5, '#a9842f');
  rim.addColorStop(1, '#ecc874');
  ctx.fillStyle = rim;
  ctx.beginPath();
  ctx.arc(0, 0, radius + 7, 0, Math.PI * 2);
  ctx.arc(0, 0, radius - 1, 0, Math.PI * 2, true);
  ctx.fill();
  // the glass: you can see the rings under it
  const glass = ctx.createRadialGradient(-radius * 0.35, -radius * 0.4, 4, 0, 0, radius);
  glass.addColorStop(0, 'rgba(255, 255, 255, 0.5)');
  glass.addColorStop(1, 'rgba(225, 240, 252, 0.16)');
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.rotate(discAngle);
  // etched compass rose and ticks turn with the glass, so a turn is easy to see
  ctx.strokeStyle = 'rgba(40, 80, 140, 0.5)';
  ctx.lineWidth = 1.6;
  for (let index = 0; index < 24; index += 1) {
    const angle = (index / 24) * Math.PI * 2;
    const inner = index % 2 === 0 ? radius - 18 : radius - 9;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
    ctx.lineTo(Math.cos(angle) * (radius - 2), Math.sin(angle) * (radius - 2));
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.strokeStyle = 'rgba(40, 80, 140, 0.55)';
  for (let index = 0; index < 4; index += 1) {
    ctx.save();
    ctx.rotate((index / 4) * Math.PI * 2);
    ctx.beginPath();
    ctx.moveTo(radius - 20, 0);
    ctx.lineTo(radius * 0.52, -11);
    ctx.lineTo(radius * 0.18, 0);
    ctx.lineTo(radius * 0.52, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  for (let index = 0; index < 4; index += 1) {
    ctx.save();
    ctx.rotate((index / 4) * Math.PI * 2 + Math.PI / 4);
    ctx.fillStyle = 'rgba(46, 96, 170, 0.5)';
    ctx.beginPath();
    ctx.moveTo(radius * 0.62, -9);
    ctx.lineTo(radius * 0.82, 0);
    ctx.lineTo(radius * 0.62, 9);
    ctx.lineTo(radius * 0.68, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // the pivot cap and the two studs on the rim
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a5a1c';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#d8372f';
  ctx.beginPath();
  ctx.arc(radius - 6, 0, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a6fd0';
  ctx.beginPath();
  ctx.arc(-(radius - 6), 0, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (spinning) {
    ctx.strokeStyle = 'rgba(255, 238, 190, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, radius + 14, discAngle, discAngle + 2.2);
    ctx.stroke();
  }
  ctx.restore();
}
