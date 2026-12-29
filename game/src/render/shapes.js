// Small drawing helpers shared by every painter: rounded boxes, text with a soft outline, wrapped text.
import { FONT } from '../config.js';

export function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function setFont(ctx, size, weight, family) {
  ctx.font = `${weight ?? '700'} ${size}px ${family ?? FONT}`;
}

/** Fill text with an optional dark halo so it reads on busy ice. */
export function drawText(ctx, text, x, y, options) {
  const { size = 16, weight = '700', color = '#fff', align = 'left', halo = null, family, baseline = 'alphabetic', maxWidth } = options ?? {};
  setFont(ctx, size, weight, family);
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if (halo) {
    ctx.lineWidth = Math.max(2, size / 5);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = halo;
    if (maxWidth) ctx.strokeText(text, x, y, maxWidth);
    else ctx.strokeText(text, x, y);
  }
  ctx.fillStyle = color;
  if (maxWidth) ctx.fillText(text, x, y, maxWidth);
  else ctx.fillText(text, x, y);
}

/** Wrap `text` into lines no wider than `width`, returning the lines. */
export function wrapLines(ctx, text, width, size, weight) {
  setFont(ctx, size, weight);
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > width && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function drawWrapped(ctx, text, x, y, width, size, lineHeight, options) {
  const lines = wrapLines(ctx, text, width, size, options?.weight ?? '700');
  for (let index = 0; index < lines.length; index += 1) drawText(ctx, lines[index], x, y + index * lineHeight, { ...options, size });
  return lines.length;
}

export function glow(ctx, x, y, radius, color, alpha) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, hexAlpha(color, alpha));
  gradient.addColorStop(1, hexAlpha(color, 0));
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

export function hexAlpha(hex, alpha) {
  const value = Number.parseInt(hex.slice(1), 16);
  return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`;
}
