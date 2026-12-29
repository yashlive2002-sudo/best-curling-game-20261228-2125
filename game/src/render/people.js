// The people: the rivals' painted portraits, the two sweepers walking beside a stone, and the crowd.
import { TEAM_COLORS, TEAM_DARK } from '../config.js';
import { createRandom } from '../random.js';
import { roundRect } from './shapes.js';

function shade(hex, amount) {
  const value = Number.parseInt(hex.slice(1), 16);
  const channel = (shift) => Math.max(0, Math.min(255, Math.round(((value >> shift) & 255) * amount)));
  return `rgb(${channel(16)}, ${channel(8)}, ${channel(0)})`;
}

function hairBack(ctx, face, r) {
  ctx.fillStyle = face.hair;
  if (face.hairStyle === 'long') {
    roundRect(ctx, -r * 0.98, -r * 0.7, r * 1.96, r * 2.0, r * 0.7);
    ctx.fill();
  } else if (face.hairStyle === 'bob') {
    roundRect(ctx, -r * 0.95, -r * 0.8, r * 1.9, r * 1.55, r * 0.6);
    ctx.fill();
  } else if (face.hairStyle === 'braid') {
    ctx.beginPath();
    ctx.ellipse(r * 0.74, r * 0.95, r * 0.2, r * 0.75, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(r * 0.8, r * 1.75, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (face.hairStyle === 'bun') {
    ctx.beginPath();
    ctx.arc(0, -r * 1.1, r * 0.34, 0, Math.PI * 2);
    ctx.fill();
  }
}

function hairFront(ctx, face, r) {
  if (face.hairStyle === 'bald') return;
  ctx.fillStyle = face.hair;
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.34, r * 0.9, r * 0.74, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  if (face.hairStyle === 'tuft') {
    ctx.beginPath();
    ctx.moveTo(-r * 0.15, -r * 1.0);
    ctx.quadraticCurveTo(r * 0.1, -r * 1.55, r * 0.35, -r * 1.0);
    ctx.fill();
  } else if (face.hairStyle === 'curls') {
    for (let index = 0; index < 7; index += 1) {
      const angle = Math.PI + (index / 6) * Math.PI;
      ctx.beginPath();
      ctx.arc(Math.cos(angle) * r * 0.86, -r * 0.22 + Math.sin(angle) * r * 0.82, r * 0.26, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (face.hairStyle === 'wave') {
    ctx.beginPath();
    ctx.ellipse(r * 0.2, -r * 0.92, r * 0.8, r * 0.3, -0.25, 0, Math.PI * 2);
    ctx.fill();
  }
  // a parting highlight so the hair reads as hair, not a flat cap
  ctx.strokeStyle = shade(face.hair, 1.6);
  ctx.lineWidth = r * 0.06;
  ctx.beginPath();
  ctx.arc(-r * 0.05, -r * 0.3, r * 0.62, Math.PI * 1.15, Math.PI * 1.7);
  ctx.stroke();
}

function eye(ctx, x, y, r, look) {
  ctx.fillStyle = '#fffdf6';
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.17, r * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1e';
  ctx.beginPath();
  ctx.arc(x + look * r * 0.04, y, r * 0.085, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x + look * r * 0.04 - r * 0.025, y - r * 0.03, r * 0.028, 0, Math.PI * 2);
  ctx.fill();
}

/** A painted portrait: head radius `r`, centred at (x, y). `mood` is 'smile', 'smirk', 'worry' or 'cheer'. */
export function drawFace(ctx, x, y, r, face, mood, jacket) {
  ctx.save();
  ctx.translate(x, y);
  // jacket and collar
  ctx.fillStyle = jacket ?? '#2f6ea8';
  ctx.beginPath();
  ctx.ellipse(0, r * 1.5, r * 1.25, r * 0.78, 0, Math.PI, Math.PI * 2);
  ctx.fillRect(-r * 1.25, r * 1.5, r * 2.5, r * 0.6);
  ctx.fill();
  ctx.fillStyle = shade(jacket ?? '#2f6ea8', 1.25);
  ctx.beginPath();
  ctx.moveTo(-r * 0.4, r * 0.95);
  ctx.lineTo(0, r * 1.5);
  ctx.lineTo(r * 0.4, r * 0.95);
  ctx.fill();
  hairBack(ctx, face, r);
  // neck
  ctx.fillStyle = shade(face.skin, 0.86);
  ctx.fillRect(-r * 0.3, r * 0.6, r * 0.6, r * 0.55);
  // ears
  ctx.fillStyle = shade(face.skin, 0.94);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * r * 0.82, r * 0.05, r * 0.14, r * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // head
  const gradient = ctx.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.1, 0, 0, r * 1.1);
  gradient.addColorStop(0, shade(face.skin, 1.08));
  gradient.addColorStop(1, shade(face.skin, 0.88));
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.84, r, 0, 0, Math.PI * 2);
  ctx.fill();
  if (face.beard) {
    ctx.fillStyle = face.hair;
    ctx.beginPath();
    ctx.moveTo(-r * 0.82, r * 0.1);
    ctx.quadraticCurveTo(-r * 0.7, r * 1.05, 0, r * 1.08);
    ctx.quadraticCurveTo(r * 0.7, r * 1.05, r * 0.82, r * 0.1);
    ctx.quadraticCurveTo(r * 0.5, r * 0.42, 0, r * 0.4);
    ctx.quadraticCurveTo(-r * 0.5, r * 0.42, -r * 0.82, r * 0.1);
    ctx.fill();
  }
  hairFront(ctx, face, r);
  if (face.hat) {
    ctx.fillStyle = face.hat;
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.42, r * 0.95, r * 0.7, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = shade(face.hat, 1.3);
    roundRect(ctx, -r * 0.97, -r * 0.5, r * 1.94, r * 0.2, r * 0.1);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -r * 1.13, r * 0.14, 0, Math.PI * 2);
    ctx.fill();
  }
  // cheeks
  if (face.cheeks || mood === 'cheer') {
    ctx.fillStyle = 'rgba(224, 96, 90, 0.35)';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(side * r * 0.5, r * 0.3, r * 0.17, r * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // brows, eyes, nose, mouth
  const browTilt = mood === 'worry' ? -0.35 : mood === 'smirk' ? 0.3 : 0;
  ctx.strokeStyle = shade(face.hair, 0.8);
  ctx.lineWidth = r * (0.07 + face.brows * 0.03);
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * r * 0.5, -r * 0.18 - side * browTilt * r * 0.12);
    ctx.lineTo(side * r * 0.16, -r * 0.2 + side * browTilt * r * 0.12);
    ctx.stroke();
  }
  eye(ctx, -r * 0.33, -r * 0.02, r, 1);
  eye(ctx, r * 0.33, -r * 0.02, r, 1);
  if (face.glasses) {
    ctx.strokeStyle = '#2a2420';
    ctx.lineWidth = r * 0.055;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(side * r * 0.33, -r * 0.02, r * 0.23, r * 0.19, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-r * 0.1, -r * 0.02);
    ctx.lineTo(r * 0.1, -r * 0.02);
    ctx.stroke();
  }
  ctx.strokeStyle = shade(face.skin, 0.7);
  ctx.lineWidth = r * 0.06;
  ctx.beginPath();
  ctx.moveTo(r * 0.02, r * 0.05);
  ctx.quadraticCurveTo(r * 0.12, r * 0.28, -r * 0.02, r * 0.3);
  ctx.stroke();
  ctx.strokeStyle = face.beard ? '#f6d6c4' : '#9a3b32';
  ctx.lineWidth = r * 0.075;
  ctx.beginPath();
  if (mood === 'worry') {
    ctx.moveTo(-r * 0.22, r * 0.62);
    ctx.quadraticCurveTo(0, r * 0.5, r * 0.22, r * 0.62);
  } else if (mood === 'smirk') {
    ctx.moveTo(-r * 0.2, r * 0.54);
    ctx.quadraticCurveTo(r * 0.1, r * 0.64, r * 0.3, r * 0.46);
  } else if (mood === 'cheer') {
    ctx.fillStyle = '#7d2820';
    ctx.moveTo(-r * 0.3, r * 0.5);
    ctx.quadraticCurveTo(0, r * 0.95, r * 0.3, r * 0.5);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.moveTo(-r * 0.26, r * 0.52);
    ctx.quadraticCurveTo(0, r * 0.72, r * 0.26, r * 0.52);
  }
  ctx.stroke();
  ctx.restore();
}

/** The two sweepers beside a stone (top view): shoulders, a capped head, and a broom swung across the ice. */
export function drawSweepers(ctx, x, y, team, sweeping, time) {
  for (const side of [-1, 1]) {
    const sy = y + side * 31;
    const sx = x - 8 - (side > 0 ? 10 : 0);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.fillStyle = 'rgba(30, 50, 80, 0.22)';
    ctx.beginPath();
    ctx.ellipse(3, 4, 15, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    const swing = sweeping ? Math.sin(time * 24 + side) * 13 : Math.sin(time * 3 + side) * 2;
    // broom handle and head, out in front of the sweeper
    ctx.strokeStyle = '#6b4a2a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(4, -side * 4);
    ctx.lineTo(24, swing * side * 0.5 + swing * 0.5);
    ctx.stroke();
    ctx.fillStyle = '#e8d9a0';
    roundRect(ctx, 20, swing * 0.5 - 9 + swing * side * 0.5, 9, 18, 3);
    ctx.fill();
    ctx.fillStyle = sweeping ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0)';
    ctx.beginPath();
    ctx.ellipse(32, swing * 0.5 + swing * side * 0.5, 7, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    // arms
    ctx.strokeStyle = TEAM_DARK[team];
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.lineTo(10, -4 + swing * 0.3);
    ctx.moveTo(0, 9);
    ctx.lineTo(10, 4 + swing * 0.3);
    ctx.stroke();
    // shoulders and head
    ctx.fillStyle = TEAM_COLORS[team];
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f0c7a0';
    ctx.beginPath();
    ctx.arc(3, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = side > 0 ? '#2a2420' : '#8a4a22';
    ctx.beginPath();
    ctx.arc(1, 0, 7.2, Math.PI * 0.55, Math.PI * 1.45);
    ctx.fill();
    ctx.restore();
  }
}

const crowdCache = new Map();

function crowdFor(venue, seed) {
  const key = `${venue.name}:${seed}`;
  if (crowdCache.has(key)) return crowdCache.get(key);
  const random = createRandom(seed + venue.name.length * 97);
  const rows = [];
  const rowDefs = [
    { y: 74, size: 8, dark: 0.55 },
    { y: 96, size: 10, dark: 0.7 },
    { y: 122, size: 12, dark: 0.85 },
    { y: 150, size: 14, dark: 1 },
  ];
  for (const def of rowDefs) {
    const people = [];
    for (let x = 322 + random.range(0, 8); x < 1290; x += def.size * 2.2 + random.range(0, 5)) {
      if (random.next() > venue.crowd) continue;
      people.push({
        x,
        phase: random.range(0, 6.28),
        cloth: random.pick(venue.seats),
        skin: random.pick(['#f2c9a2', '#e2ab82', '#c68863', '#8a5a3c', '#f6d7b8']),
        hair: random.pick(['#2b1c14', '#5d3a22', '#b5651d', '#d8b45f', '#1a1310', '#9a9aa0']),
        hat: random.next() < 0.18 ? random.pick(venue.seats) : null,
        cheer: random.next() < 0.5,
      });
    }
    rows.push({ def, people });
  }
  crowdCache.set(key, rows);
  return rows;
}

/** The stands behind the sheet. `excitement` (0..1) makes more of the crowd stand with raised arms. */
export function drawCrowd(ctx, venue, time, excitement) {
  const rows = crowdFor(venue, 5);
  for (const row of rows) {
    const { size, y, dark } = row.def;
    for (const person of row.people) {
      const lift = Math.sin(time * 2.2 + person.phase) * 1.4 + (person.cheer && excitement > 0.2 ? Math.abs(Math.sin(time * 6 + person.phase)) * 5 * excitement : 0);
      const py = y - lift;
      ctx.fillStyle = shade(person.cloth, dark);
      ctx.beginPath();
      ctx.ellipse(person.x, py + size * 1.15, size * 1.05, size * 0.95, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(person.x - size * 1.05, py + size * 1.15, size * 2.1, size * 1.4);
      if (person.cheer && excitement > 0.2) {
        ctx.strokeStyle = shade(person.skin, dark);
        ctx.lineWidth = size * 0.28;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(person.x - size * 0.8, py + size * 1.2);
        ctx.lineTo(person.x - size * 1.1, py - size * 0.9);
        ctx.moveTo(person.x + size * 0.8, py + size * 1.2);
        ctx.lineTo(person.x + size * 1.1, py - size * 0.9);
        ctx.stroke();
      }
      ctx.fillStyle = shade(person.skin, dark);
      ctx.beginPath();
      ctx.arc(person.x, py + size * 0.2, size * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = shade(person.hat ?? person.hair, dark);
      ctx.beginPath();
      ctx.arc(person.x, py + size * 0.12, size * 0.66, Math.PI * 1.05, Math.PI * 1.95);
      ctx.fill();
    }
  }
}
