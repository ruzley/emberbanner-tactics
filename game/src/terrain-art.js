// Battlefield painting: each terrain tile is drawn with layered shapes and
// deterministic decoration (same tile, same pebbles and grass tufts), so the
// map reads as a painted vale rather than a checkerboard. A warm key light
// falls from the upper left on every tile: lit top edges, shaded bottom
// edges, soft seams instead of a hard grid.
import { tileHash } from './rng.js';
const T = 66; // tile size in pixels, mirrors state.TILE
function base(ctx, x, y, colors, seed) {
const px = x * T, py = y * T;
const grad = ctx.createLinearGradient(px, py, px + T * 0.35, py + T);
grad.addColorStop(0, colors[1] || colors[0]);
grad.addColorStop(0.45, colors[0]);
grad.addColorStop(1, colors[2] || colors[0]);
ctx.fillStyle = grad;
ctx.fillRect(px, py, T, T);
for (let i = 0; i < 7; i++) {
  const hx = tileHash(x, y, seed + i * 3);
  const hy = tileHash(x, y, seed + i * 3 + 1);
  const r = 9 + tileHash(x, y, seed + i * 3 + 2) * 17;
  ctx.beginPath();
  ctx.ellipse(px + hx * T, py + hy * T, r, r * 0.6, hx * 3, 0, Math.PI * 2);
  ctx.fillStyle = colors[1 + (i % (colors.length - 1))];
  ctx.globalAlpha = 0.42;
  ctx.fill();
  ctx.globalAlpha = 1;
}
for (let i = 0; i < 16; i++) {
  const gx = px + 3 + tileHash(x, y, seed + 400 + i) * (T - 6);
  const gy = py + 3 + tileHash(x, y, seed + 440 + i) * (T - 6);
  ctx.fillStyle = i % 2 ? 'rgba(255,246,214,0.16)' : 'rgba(24,32,14,0.16)';
  ctx.fillRect(gx, gy, 2.2, 1.5);
}
}
function grassTufts(ctx, x, y, color, count = 7) {
const px = x * T, py = y * T;
ctx.lineCap = 'round';
for (let i = 0; i < count; i++) {
  const gx = px + 5 + tileHash(x, y, 40 + i) * (T - 10);
  const gy = py + 9 + tileHash(x, y, 60 + i) * (T - 15);
  const tall = 5 + tileHash(x, y, 80 + i) * 4;
  ctx.strokeStyle = 'rgba(30,46,20,0.45)';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(gx + 1, gy + 1);
  ctx.lineTo(gx + 1.6, gy - tall + 1);
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(gx, gy);
  ctx.quadraticCurveTo(gx - 2.6, gy - tall * 0.6, gx - 3.4, gy - tall);
  ctx.moveTo(gx, gy);
  ctx.quadraticCurveTo(gx + 0.4, gy - tall * 0.7, gx + 0.8, gy - tall - 1.6);
  ctx.moveTo(gx, gy);
  ctx.quadraticCurveTo(gx + 2.6, gy - tall * 0.6, gx + 3.8, gy - tall * 0.85);
  ctx.stroke();
}
}
function pebbles(ctx, x, y, count, tone, seedBase) {
const px = x * T, py = y * T;
for (let i = 0; i < count; i++) {
  const gx = px + 8 + tileHash(x, y, seedBase + i) * (T - 16);
  const gy = py + 10 + tileHash(x, y, seedBase + 20 + i) * (T - 18);
  const r = 2 + tileHash(x, y, seedBase + 40 + i) * 2.6;
  ctx.beginPath();
  ctx.ellipse(gx, gy + 1, r, r * 0.55, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(30,36,20,0.30)';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(gx, gy, r, r * 0.62, 0, 0, Math.PI * 2);
  ctx.fillStyle = tone;
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(gx - r * 0.3, gy - r * 0.3, r * 0.45, r * 0.28, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,250,230,0.5)';
  ctx.fill();
}
}
function pine(ctx, cx, cy, s, dark, light) {
ctx.beginPath();
ctx.ellipse(cx + 4 * s, cy + 14 * s, 14 * s, 4 * s, 0, 0, Math.PI * 2);
ctx.fillStyle = 'rgba(22,38,20,0.35)';
ctx.fill();
ctx.fillStyle = '#5a4030';
ctx.fillRect(cx - 2 * s, cy + 8 * s, 4 * s, 7 * s);
ctx.fillStyle = '#77563c';
ctx.fillRect(cx - 2 * s, cy + 8 * s, 1.6 * s, 7 * s);
for (let i = 0; i < 3; i++) {
  const w = (15 - i * 3.4) * s;
  const top = cy - (20 - i * 8) * s;
  const skirt = cy + (9 - i * 8) * s;
  ctx.beginPath();
  ctx.moveTo(cx - w, skirt);
  ctx.quadraticCurveTo(cx - w * 0.45, skirt - 3 * s, cx, top);
  ctx.quadraticCurveTo(cx + w * 0.45, skirt - 3 * s, cx + w, skirt);
  ctx.quadraticCurveTo(cx, skirt + 2.6 * s, cx - w, skirt);
  ctx.closePath();
  ctx.fillStyle = i % 2 ? light : dark;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx, top);
  ctx.quadraticCurveTo(cx + w * 0.45, skirt - 3 * s, cx + w, skirt);
  ctx.quadraticCurveTo(cx + w * 0.3, skirt + 1.4 * s, cx, skirt - 1 * s);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,230,170,0.20)';
  ctx.fill();
}
ctx.beginPath();
ctx.arc(cx, cy - 20 * s, 1.7 * s, 0, Math.PI * 2);
ctx.fillStyle = 'rgba(255,236,180,0.75)';
ctx.fill();
}
function waterTile(ctx, x, y, time, shore) {
const px = x * T, py = y * T;
const grad = ctx.createRadialGradient(px + T * 0.38, py + T * 0.32, 4, px + T / 2, py + T / 2, T * 0.78);
grad.addColorStop(0, '#4a93b8');
grad.addColorStop(0.55, '#33779e');
grad.addColorStop(1, '#245a7c');
ctx.fillStyle = grad;
ctx.fillRect(px, py, T, T);
base(ctx, x, y, ['rgba(46,109,143,0)', 'rgba(120,190,225,0.32)', 'rgba(20,52,80,0.42)'], 7);
ctx.lineCap = 'round';
for (let i = 0; i < 3; i++) {
  const wy = py + 14 + i * 19 + Math.sin(time * 1.6 + x * 1.7 + i * 2.1) * 2.4;
  const wx = px + 6 + tileHash(x, y, 90 + i) * 20;
  ctx.strokeStyle = 'rgba(190,230,250,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(wx, wy);
  ctx.quadraticCurveTo(wx + 8, wy - 4, wx + 17, wy);
  ctx.quadraticCurveTo(wx + 25, wy + 4, wx + 34, wy);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(16,48,72,0.35)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(wx + 2, wy + 3.4);
  ctx.quadraticCurveTo(wx + 12, wy - 0.4, wx + 24, wy + 3.4);
  ctx.stroke();
}
for (let i = 0; i < 7; i++) {
  const gx = px + 7 + tileHash(x, y, 500 + i) * (T - 14);
  const gy = py + 7 + tileHash(x, y, 520 + i) * (T - 14);
  const tw = Math.sin(time * 2.6 + tileHash(x, y, 540 + i) * 12.6);
  if (tw < 0.25) continue;
  const a = (tw - 0.25) * 1.1;
  const r = 2.4 + tw * 2.6;
  ctx.strokeStyle = `rgba(235,250,255,${a})`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(gx - r, gy);
  ctx.lineTo(gx + r, gy);
  ctx.moveTo(gx, gy - r * 0.55);
  ctx.lineTo(gx, gy + r * 0.55);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(gx, gy, 1.3, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(255,252,235,${a})`;
  ctx.fill();
}
if (shore) {
  const sand = ctx.createLinearGradient(px, py + T * 0.45, px, py + T);
  sand.addColorStop(0, 'rgba(226,205,158,0)');
  sand.addColorStop(0.55, 'rgba(226,205,158,0.55)');
  sand.addColorStop(1, 'rgba(216,192,142,0.92)');
  ctx.fillStyle = sand;
  ctx.fillRect(px, py + T * 0.45, T, T * 0.55);
  ctx.strokeStyle = 'rgba(245,252,255,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let sx = 0; sx <= T; sx += 6) {
    const sy = py + T * 0.58 + Math.sin(time * 1.9 + (px + sx) * 0.09) * 2.2;
    if (sx === 0) ctx.moveTo(px + sx, sy); else ctx.lineTo(px + sx, sy);
  }
  ctx.stroke();
  pebbles(ctx, x, y, 3, '#c9b183', 560);
}
}
export function drawTile(ctx, ch, x, y, time) {
const px = x * T, py = y * T;
const cx = px + T / 2, cy = py + T / 2;
switch (ch) {
  case '~': case 's': {
    waterTile(ctx, x, y, time, ch === 's');
    break;
  }
  case 'B': {
    waterTile(ctx, x, y, time, false);
    ctx.fillStyle = 'rgba(12,34,52,0.4)';
    ctx.fillRect(px, py + 18, T, T - 22);
    for (let i = 0; i < 6; i++) {
      const bx = px + i * 11;
      const plank = ctx.createLinearGradient(bx, py + 12, bx + 11, py + 12);
      plank.addColorStop(0, '#9a7a54');
      plank.addColorStop(0.5, '#8a6a48');
      plank.addColorStop(1, '#6e5234');
      ctx.fillStyle = plank;
      ctx.fillRect(bx + 0.6, py + 12, 9.8, T - 24);
      ctx.fillStyle = 'rgba(52,36,20,0.5)';
      ctx.fillRect(bx + 2.4, py + 16 + tileHash(x, y, 600 + i) * 30, 5, 1.4);
      ctx.fillStyle = '#4a3826';
      ctx.beginPath();
      ctx.arc(bx + 5.5, py + 17, 1.3, 0, Math.PI * 2);
      ctx.arc(bx + 5.5, py + T - 17, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#a8845c';
    ctx.fillRect(px, py + 8, T, 5);
    ctx.fillStyle = '#c49a68';
    ctx.fillRect(px, py + 8, T, 1.8);
    ctx.fillStyle = '#7a5c3a';
    ctx.fillRect(px, py + T - 13, T, 5);
    ctx.strokeStyle = 'rgba(216,196,160,0.8)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(px + 4, py + 13);
    ctx.quadraticCurveTo(cx, py + 19, px + T - 4, py + 13);
    ctx.stroke();
    ctx.fillStyle = '#5f4626';
    for (const rx of [5, T - 10]) {
      ctx.fillRect(px + rx, py + 3, 5, 13);
      ctx.fillRect(px + rx, py + T - 16, 5, 13);
      ctx.fillStyle = '#8a6a44';
      ctx.fillRect(px + rx, py + 3, 2, 13);
      ctx.fillStyle = '#5f4626';
    }
    break;
  }
  case '=': {
    base(ctx, x, y, ['#7d9b52', '#87a75b', '#72904a'], 3);
    const road = ctx.createLinearGradient(px, py + 14, px, py + T - 14);
    road.addColorStop(0, 'rgba(201,177,131,0)');
    road.addColorStop(0.22, '#c9b183');
    road.addColorStop(0.55, '#d6c096');
    road.addColorStop(0.82, '#c0a67a');
    road.addColorStop(1, 'rgba(192,166,122,0)');
    ctx.fillStyle = road;
    ctx.fillRect(px, py + 14, T, T - 28);
    ctx.strokeStyle = 'rgba(146,120,82,0.55)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    for (const ry of [py + 27, py + T - 27]) {
      ctx.beginPath();
      ctx.moveTo(px - 2, ry + (tileHash(x, y, 620) - 0.5) * 3);
      ctx.quadraticCurveTo(cx, ry + (tileHash(x, y, 621) - 0.5) * 5, px + T + 2, ry);
      ctx.stroke();
    }
    pebbles(ctx, x, y, 6, '#b89f72', 150);
    grassTufts(ctx, x, y, '#5f7f3e', 3);
    break;
  }
  case 'T': {
    base(ctx, x, y, ['#5f8446', '#67904d', '#557a3e'], 5);
    const shade = ctx.createRadialGradient(cx, cy + 6, 4, cx, cy + 6, 36);
    shade.addColorStop(0, 'rgba(24,48,28,0.42)');
    shade.addColorStop(1, 'rgba(24,48,28,0)');
    ctx.fillStyle = shade;
    ctx.fillRect(px, py, T, T);
    pine(ctx, px + 16, py + 38, 1.0, '#2e5c38', '#3a7046');
    pine(ctx, px + 47, py + 32, 0.86, '#2a5434', '#356a42');
    pine(ctx, cx + 3, py + 48, 1.14, '#326440', '#437e50');
    for (let i = 0; i < 3; i++) {
      const bx = px + 9 + tileHash(x, y, 640 + i) * (T - 18);
      const by = py + 46 + tileHash(x, y, 660 + i) * 14;
      ctx.beginPath();
      ctx.ellipse(bx, by, 6.5, 3.6, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#47763e';
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(bx - 1.6, by - 1.4, 3.6, 1.9, -0.4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(190,225,150,0.55)';
      ctx.fill();
    }
    break;
  }
  case '^': {
    base(ctx, x, y, ['#8aa35c', '#93ad64', '#7f9854'], 9);
    ctx.beginPath();
    ctx.ellipse(cx, cy + 12, 29, 19, 0, Math.PI, 0);
    ctx.fillStyle = '#9db36c';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx - 5, cy + 9, 20, 13, 0, Math.PI, 0);
    ctx.fillStyle = '#b3c47f';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx - 8, cy + 5, 11, 7, 0, Math.PI, 0);
    ctx.fillStyle = '#c9d69a';
    ctx.fill();
    ctx.strokeStyle = 'rgba(96,118,58,0.5)';
    ctx.lineWidth = 1.4;
    for (const [rx, ry] of [[24, 15], [16, 10]]) {
      ctx.beginPath();
      ctx.ellipse(cx - 2, cy + 11, rx, ry, 0, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    }
    pebbles(ctx, x, y, 3, '#9aa0a6', 190);
    grassTufts(ctx, x, y, '#6d8a48', 5);
    break;
  }
  case '#': {
    base(ctx, x, y, ['#7d9b52', '#87a75b', '#72904a'], 11);
    ctx.fillStyle = 'rgba(40,48,26,0.35)';
    ctx.fillRect(px + 9, py + 43, 50, 6);
    ctx.fillStyle = '#b6b0a2';
    ctx.fillRect(px + 8, py + 38, 50, 7);
    ctx.fillStyle = '#cfc9ba';
    ctx.fillRect(px + 8, py + 38, 50, 2);
    for (const [ox, hgt] of [[12, 30], [28, 19], [45, 36]]) {
      const col = ctx.createLinearGradient(px + ox, 0, px + ox + 9, 0);
      col.addColorStop(0, '#d2ccbe');
      col.addColorStop(0.55, '#c4beb0');
      col.addColorStop(1, '#98917e');
      ctx.fillStyle = col;
      ctx.fillRect(px + ox, py + 45 - hgt, 9, hgt);
      ctx.fillStyle = 'rgba(90,84,70,0.55)';
      ctx.fillRect(px + ox + 3, py + 45 - hgt, 1.2, hgt);
      ctx.fillRect(px + ox + 6, py + 45 - hgt, 1.2, hgt);
      ctx.fillStyle = '#ddd7c8';
      ctx.fillRect(px + ox - 1.5, py + 43 - hgt, 12, 4);
      ctx.fillStyle = '#a39c8c';
      ctx.fillRect(px + ox - 1.5, py + 46 - hgt, 12, 1.6);
      ctx.strokeStyle = 'rgba(84,124,58,0.8)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(px + ox + 1, py + 45);
      ctx.quadraticCurveTo(px + ox + 7, py + 45 - hgt * 0.4, px + ox + 2, py + 45 - hgt * 0.75);
      ctx.stroke();
    }
    pebbles(ctx, x, y, 3, '#a8a294', 680);
    grassTufts(ctx, x, y, '#5f7f3e', 4);
    break;
  }
  case 'F': {
    base(ctx, x, y, ['#7d9b52', '#87a75b'], 13);
    ctx.fillStyle = 'rgba(40,48,26,0.35)';
    ctx.fillRect(px + 9, py + 55, T - 16, 6);
    const wall = ctx.createLinearGradient(px + 7, 0, px + T - 7, 0);
    wall.addColorStop(0, '#bdb7a8');
    wall.addColorStop(0.6, '#a8a294');
    wall.addColorStop(1, '#8b8574');
    ctx.fillStyle = wall;
    ctx.fillRect(px + 7, py + 22, T - 14, 36);
    ctx.fillStyle = 'rgba(96,90,76,0.6)';
    for (let r = 0; r < 3; r++) ctx.fillRect(px + 7, py + 32 + r * 10, T - 14, 1.8);
    for (let r = 0; r < 4; r++) {
      for (let i = 0; i < 4; i++) {
        ctx.fillRect(px + 14 + i * 13 + (r % 2) * 6, py + 23 + r * 9, 1.4, 8);
      }
    }
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = '#c6c0b0';
      ctx.fillRect(px + 8 + i * 11, py + 14, 7, 10);
      ctx.fillStyle = '#e2dccb';
      ctx.fillRect(px + 8 + i * 11, py + 14, 7, 2.2);
      ctx.fillStyle = 'rgba(70,64,52,0.5)';
      ctx.fillRect(px + 13 + i * 11, py + 14, 2, 10);
    }
    const gate = ctx.createLinearGradient(cx, py + 34, cx, py + 58);
    gate.addColorStop(0, '#2e2118');
    gate.addColorStop(1, '#6a5a44');
    ctx.fillStyle = gate;
    ctx.beginPath();
    ctx.moveTo(cx - 7, py + 58);
    ctx.lineTo(cx - 7, py + 42);
    ctx.quadraticCurveTo(cx, py + 34, cx + 7, py + 42);
    ctx.lineTo(cx + 7, py + 58);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ddd7c8';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    for (const tx of [cx - 13, cx + 13]) {
      const flicker = 0.8 + Math.sin(time * 7 + tx) * 0.2;
      const glow = ctx.createRadialGradient(tx, py + 40, 1, tx, py + 40, 11 * flicker);
      glow.addColorStop(0, 'rgba(255,190,90,0.85)');
      glow.addColorStop(1, 'rgba(255,140,50,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(tx, py + 40, 11 * flicker, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff0c0';
      ctx.beginPath();
      ctx.ellipse(tx, py + 39, 1.8, 2.8 * flicker, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    const wave = Math.sin(time * 3.2 + x) * 2.4;
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx, py + 16);
    ctx.lineTo(cx, py - 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, py - 2);
    ctx.quadraticCurveTo(cx + 9, py + wave, cx + 18, py + 2 + wave);
    ctx.quadraticCurveTo(cx + 9, py + 6 + wave, cx, py + 8);
    ctx.closePath();
    const cloth = ctx.createLinearGradient(cx, py, cx + 18, py);
    cloth.addColorStop(0, '#d86838');
    cloth.addColorStop(1, '#a83e20');
    ctx.fillStyle = cloth;
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,30,14,0.6)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#ffd968';
    ctx.beginPath();
    ctx.arc(cx + 6, py + 3 + wave * 0.5, 2.4, 0, Math.PI * 2);
    ctx.fill();
    break;
  }
  case 'M': {
    base(ctx, x, y, ['#6d7a58', '#76845f', '#5f6c4c'], 15);
    const peak = (ox, w, h, tone, shadeTone) => {
      ctx.beginPath();
      ctx.moveTo(px + ox, py + 58);
      ctx.lineTo(px + ox + w / 2, py + 58 - h);
      ctx.lineTo(px + ox + w / 2, py + 58);
      ctx.closePath();
      ctx.fillStyle = tone;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(px + ox + w / 2, py + 58 - h);
      ctx.lineTo(px + ox + w * 0.68, py + 58 - h * 0.62);
      ctx.lineTo(px + ox + w * 0.6, py + 58 - h * 0.5);
      ctx.lineTo(px + ox + w, py + 58);
      ctx.lineTo(px + ox + w / 2, py + 58);
      ctx.closePath();
      ctx.fillStyle = shadeTone;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(px + ox + w / 2, py + 58 - h);
      ctx.lineTo(px + ox + w / 2 + w * 0.17, py + 58 - h * 0.72);
      ctx.lineTo(px + ox + w / 2, py + 58 - h * 0.6);
      ctx.lineTo(px + ox + w / 2 - w * 0.15, py + 58 - h * 0.74);
      ctx.closePath();
      ctx.fillStyle = '#f4f8fa';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(px + ox + w / 2, py + 58 - h);
      ctx.lineTo(px + ox + w / 2 + w * 0.17, py + 58 - h * 0.72);
      ctx.lineTo(px + ox + w / 2, py + 58 - h * 0.6);
      ctx.closePath();
      ctx.fillStyle = '#c3d4e2';
      ctx.fill();
    };
    ctx.beginPath();
    ctx.ellipse(cx + 3, py + 58, 30, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(34,42,30,0.4)';
    ctx.fill();
    peak(1, 34, 44, '#8d939e', '#666e7a');
    peak(26, 39, 57, '#9aa1ac', '#747c88');
    pebbles(ctx, x, y, 2, '#8d939e', 700);
    break;
  }
  case '*': {
    base(ctx, x, y, ['#4a3630', '#543e36', '#38271f'], 17);
    const pulse = 0.65 + Math.sin(time * 2.6 + x * 2.3 + y * 1.4) * 0.35;
    const heat = ctx.createRadialGradient(cx, cy, 2, cx, cy, 38);
    heat.addColorStop(0, `rgba(255,120,40,${0.34 * pulse})`);
    heat.addColorStop(1, 'rgba(255,80,30,0)');
    ctx.fillStyle = heat;
    ctx.fillRect(px, py, T, T);
    for (let i = 0; i < 4; i++) {
      const gx = px + 8 + tileHash(x, y, 720 + i) * (T - 20);
      const gy = py + 8 + tileHash(x, y, 740 + i) * (T - 18);
      ctx.beginPath();
      ctx.ellipse(gx, gy, 8 + tileHash(x, y, 760 + i) * 6, 4.5, tileHash(x, y, 780 + i), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(38,26,22,0.75)';
      ctx.fill();
    }
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const sx = px + 8 + tileHash(x, y, 230 + i) * 18;
      const sy = py + 12 + i * 18 + tileHash(x, y, 250 + i) * 8;
      ctx.strokeStyle = `rgba(200,70,24,${0.4 + pulse * 0.3})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 14, sy + 5);
      ctx.lineTo(sx + 26, sy - 2);
      ctx.lineTo(sx + 40, sy + 6);
      ctx.stroke();
      ctx.strokeStyle = `rgba(255,${Math.round(150 + pulse * 70)},60,${0.65 + pulse * 0.35})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 14, sy + 5);
      ctx.lineTo(sx + 26, sy - 2);
      ctx.lineTo(sx + 40, sy + 6);
      ctx.stroke();
    }
    for (let i = 0; i < 5; i++) {
      const rise = (time * 0.14 + tileHash(x, y, 800 + i)) % 1;
      const ex = px + 10 + tileHash(x, y, 820 + i) * 46 + Math.sin(time * 2 + i * 2.4) * 2;
      const ey = py + T - 8 - rise * (T - 16);
      ctx.beginPath();
      ctx.arc(ex, ey, 1.9 - rise, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,${Math.round(170 - rise * 60)},70,${(1 - rise) * 0.9})`;
      ctx.fill();
    }
    break;
  }
  default: { // meadow
    base(ctx, x, y, ['#7d9b52', '#8cab5e', '#6f8c47', '#84a356'], 3);
    grassTufts(ctx, x, y, '#5f7f3e', 6);
    grassTufts(ctx, x, y, '#93b464', 3);
    pebbles(ctx, x, y, 2, '#a9a58e', 840);
    if (tileHash(x, y, 310) > 0.66) {
      const petal = tileHash(x, y, 311) > 0.5 ? '#f2e3a1' : '#e8a7bf';
      for (let i = 0; i < 4; i++) {
        const fx = px + 12 + tileHash(x, y, 320 + i) * 42;
        const fy = py + 14 + tileHash(x, y, 340 + i) * 38;
        ctx.fillStyle = petal;
        for (let p = 0; p < 4; p++) {
          const a = p * Math.PI / 2 + 0.4;
          ctx.beginPath();
          ctx.arc(fx + Math.cos(a) * 2.1, fy + Math.sin(a) * 2.1, 1.9, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(fx, fy, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = '#e8a13c';
        ctx.fill();
      }
    }
  }
}
if ((x + y) % 2 === 0) {
  ctx.fillStyle = 'rgba(255,248,220,0.045)';
  ctx.fillRect(px, py, T, T);
} else {
  ctx.fillStyle = 'rgba(18,28,12,0.05)';
  ctx.fillRect(px, py, T, T);
}
const sheen = ctx.createLinearGradient(px, py, px + T * 0.4, py + T);
sheen.addColorStop(0, 'rgba(255,244,200,0.09)');
sheen.addColorStop(0.5, 'rgba(255,244,200,0)');
sheen.addColorStop(1, 'rgba(20,30,10,0.12)');
ctx.fillStyle = sheen;
ctx.fillRect(px, py, T, T);
ctx.fillStyle = 'rgba(255,250,226,0.10)';
ctx.fillRect(px, py, T, 1.2);
ctx.fillStyle = 'rgba(24,34,16,0.20)';
ctx.fillRect(px, py + T - 1.4, T, 1.4);
ctx.fillStyle = 'rgba(24,34,16,0.10)';
ctx.fillRect(px + T - 1.2, py, 1.2, T);
}
