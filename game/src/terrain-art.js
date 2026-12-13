// Battlefield painting: each terrain tile is drawn with layered shapes and
// deterministic decoration (same tile, same pebbles and grass tufts), so the
// map reads as a painted vale rather than a checkerboard.

import { tileHash } from './rng.js';

const T = 66; // tile size in pixels, mirrors state.TILE

function base(ctx, x, y, colors, seed) {
  const px = x * T, py = y * T;
  ctx.fillStyle = colors[0];
  ctx.fillRect(px, py, T, T);
  // Mottled patches
  for (let i = 0; i < 5; i++) {
    const hx = tileHash(x, y, seed + i * 3);
    const hy = tileHash(x, y, seed + i * 3 + 1);
    const r = 9 + tileHash(x, y, seed + i * 3 + 2) * 15;
    ctx.beginPath();
    ctx.ellipse(px + hx * T, py + hy * T, r, r * 0.62, hx * 3, 0, Math.PI * 2);
    ctx.fillStyle = colors[1 + (i % (colors.length - 1))];
    ctx.globalAlpha = 0.5;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function grassTufts(ctx, x, y, color, count = 7) {
  const px = x * T, py = y * T;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const gx = px + 5 + tileHash(x, y, 40 + i) * (T - 10);
    const gy = py + 8 + tileHash(x, y, 60 + i) * (T - 14);
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - 2.4, gy - 5.5);
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + 0.6, gy - 7);
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + 3, gy - 5);
    ctx.stroke();
  }
}

function pine(ctx, cx, cy, s, dark, light) {
  ctx.fillStyle = '#5a4030';
  ctx.fillRect(cx - 2 * s, cy + 8 * s, 4 * s, 7 * s);
  for (let i = 0; i < 3; i++) {
    const w = (15 - i * 3.4) * s;
    const top = cy - (20 - i * 8) * s;
    ctx.beginPath();
    ctx.moveTo(cx - w, cy + (9 - i * 8) * s);
    ctx.lineTo(cx, top);
    ctx.lineTo(cx + w, cy + (9 - i * 8) * s);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? light : dark;
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(cx, cy - 20 * s);
  ctx.lineTo(cx + 5 * s, cy - 6 * s);
  ctx.lineTo(cx, cy - 4 * s);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,230,170,0.35)';
  ctx.fill();
}

export function drawTile(ctx, ch, x, y, time) {
  const px = x * T, py = y * T;
  const cx = px + T / 2, cy = py + T / 2;
  switch (ch) {
    case '~': case 's': {
      base(ctx, x, y, ['#2e6d8f', '#35799c', '#285f7d'], 7);
      ctx.strokeStyle = 'rgba(190,230,250,0.55)';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const wy = py + 14 + i * 19 + Math.sin(time * 1.6 + x * 1.7 + i * 2.1) * 2.4;
        const wx = px + 8 + tileHash(x, y, 90 + i) * 22;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.quadraticCurveTo(wx + 8, wy - 4, wx + 17, wy);
        ctx.quadraticCurveTo(wx + 25, wy + 4, wx + 33, wy);
        ctx.stroke();
      }
      if (ch === 's') {
        ctx.fillStyle = 'rgba(216,196,150,0.75)';
        for (let i = 0; i < 6; i++) {
          ctx.beginPath();
          ctx.ellipse(px + 8 + tileHash(x, y, 110 + i) * 50, py + 10 + tileHash(x, y, 130 + i) * 46, 5, 3, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case 'B': {
      base(ctx, x, y, ['#2e6d8f', '#35799c'], 7);
      ctx.fillStyle = '#8a6a48';
      ctx.fillRect(px, py + 12, T, T - 24);
      ctx.fillStyle = '#77572f';
      for (let i = 0; i < 6; i++) ctx.fillRect(px + i * 11 + 1, py + 12, 2, T - 24);
      ctx.fillStyle = '#9a7a54';
      ctx.fillRect(px, py + 9, T, 5);
      ctx.fillRect(px, py + T - 14, T, 5);
      ctx.fillStyle = '#5f4626';
      for (const rx of [6, T - 10]) {
        ctx.fillRect(px + rx, py + 4, 5, 12);
        ctx.fillRect(px + rx, py + T - 16, 5, 12);
      }
      break;
    }
    case '=': {
      base(ctx, x, y, ['#7d9b52', '#87a75b', '#72904a'], 3);
      ctx.fillStyle = '#c9b183';
      ctx.fillRect(px, py + 17, T, T - 34);
      ctx.fillStyle = '#b89f72';
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.ellipse(px + 6 + tileHash(x, y, 150 + i) * 54, py + 22 + tileHash(x, y, 170 + i) * 22, 4.4, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      grassTufts(ctx, x, y, '#5f7f3e', 3);
      break;
    }
    case 'T': {
      base(ctx, x, y, ['#5f8446', '#67904d', '#557a3e'], 5);
      pine(ctx, px + 17, py + 40, 1.05, '#2e5c38', '#3a7046');
      pine(ctx, px + 46, py + 34, 0.9, '#2a5434', '#356a42');
      pine(ctx, cx + 2, py + 50, 1.15, '#326440', '#407a4e');
      break;
    }
    case '^': {
      base(ctx, x, y, ['#8aa35c', '#93ad64', '#7f9854'], 9);
      ctx.beginPath();
      ctx.ellipse(cx, cy + 10, 27, 17, 0, Math.PI, 0);
      ctx.fillStyle = '#a8b877';
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx - 5, cy + 8, 19, 12, 0, Math.PI, 0);
      ctx.fillStyle = '#bcc98c';
      ctx.fill();
      ctx.fillStyle = '#8d9299';
      for (let i = 0; i < 3; i++) {
        const rx = px + 12 + tileHash(x, y, 190 + i) * 42;
        const ry = py + 34 + tileHash(x, y, 210 + i) * 20;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + 6, ry - 6);
        ctx.lineTo(rx + 12, ry);
        ctx.closePath();
        ctx.fill();
      }
      grassTufts(ctx, x, y, '#6d8a48', 5);
      break;
    }
    case '#': {
      base(ctx, x, y, ['#7d9b52', '#87a75b', '#72904a'], 11);
      ctx.fillStyle = '#b6b0a2';
      ctx.fillRect(px + 8, py + 38, 50, 7);
      for (const [ox, hgt] of [[12, 30], [28, 19], [45, 36]]) {
        ctx.fillStyle = '#c4beb0';
        ctx.fillRect(px + ox, py + 45 - hgt, 9, hgt);
        ctx.fillStyle = '#a39c8c';
        ctx.fillRect(px + ox + 6, py + 45 - hgt, 3, hgt);
        ctx.fillRect(px + ox - 1.5, py + 43 - hgt, 12, 4);
      }
      ctx.fillStyle = '#9b9484';
      ctx.beginPath();
      ctx.ellipse(px + 22, py + 54, 8, 4, 0.4, 0, Math.PI * 2);
      ctx.ellipse(px + 48, py + 56, 6, 3.4, -0.3, 0, Math.PI * 2);
      ctx.fill();
      grassTufts(ctx, x, y, '#5f7f3e', 4);
      break;
    }
    case 'F': {
      base(ctx, x, y, ['#7d9b52', '#87a75b'], 13);
      ctx.fillStyle = '#a8a294';
      ctx.fillRect(px + 7, py + 22, T - 14, 36);
      ctx.fillStyle = '#948e7e';
      for (let r = 0; r < 3; r++) ctx.fillRect(px + 7, py + 32 + r * 10, T - 14, 2);
      ctx.fillStyle = '#b8b2a4';
      for (let i = 0; i < 5; i++) ctx.fillRect(px + 8 + i * 11, py + 14, 7, 10);
      ctx.fillStyle = '#6a5a44';
      ctx.beginPath();
      ctx.moveTo(cx - 7, py + 58);
      ctx.lineTo(cx - 7, py + 42);
      ctx.quadraticCurveTo(cx, py + 34, cx + 7, py + 42);
      ctx.lineTo(cx + 7, py + 58);
      ctx.closePath();
      ctx.fill();
      // Banner of whoever holds the vale, snapping in the wind
      const wave = Math.sin(time * 3.2 + x) * 2.4;
      ctx.strokeStyle = '#5a4632';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx, py + 16);
      ctx.lineTo(cx, py - 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, py - 2);
      ctx.quadraticCurveTo(cx + 9, py + wave, cx + 17, py + 2 + wave);
      ctx.quadraticCurveTo(cx + 9, py + 6 + wave, cx, py + 8);
      ctx.closePath();
      ctx.fillStyle = '#c8552e';
      ctx.fill();
      ctx.fillStyle = '#ffd968';
      ctx.beginPath();
      ctx.arc(cx + 6, py + 3 + wave * 0.5, 2.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'M': {
      base(ctx, x, y, ['#6d7a58', '#76845f'], 15);
      const peak = (ox, w, h, tone) => {
        ctx.beginPath();
        ctx.moveTo(px + ox, py + 58);
        ctx.lineTo(px + ox + w / 2, py + 58 - h);
        ctx.lineTo(px + ox + w, py + 58);
        ctx.closePath();
        ctx.fillStyle = tone;
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(px + ox + w / 2, py + 58 - h);
        ctx.lineTo(px + ox + w / 2 + w * 0.17, py + 58 - h * 0.72);
        ctx.lineTo(px + ox + w / 2, py + 58 - h * 0.6);
        ctx.lineTo(px + ox + w / 2 - w * 0.15, py + 58 - h * 0.74);
        ctx.closePath();
        ctx.fillStyle = '#eef2f4';
        ctx.fill();
      };
      peak(2, 34, 44, '#7c828c');
      peak(26, 38, 56, '#8d939e');
      break;
    }
    case '*': {
      base(ctx, x, y, ['#4a3630', '#543e36', '#3e2d28'], 17);
      const pulse = 0.65 + Math.sin(time * 2.6 + x * 2.3 + y * 1.4) * 0.35;
      ctx.strokeStyle = `rgba(255,${Math.round(110 + pulse * 70)},40,${0.55 + pulse * 0.4})`;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const sx = px + 8 + tileHash(x, y, 230 + i) * 18;
        const sy = py + 12 + i * 18 + tileHash(x, y, 250 + i) * 8;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + 14, sy + 5);
        ctx.lineTo(sx + 26, sy - 2);
        ctx.lineTo(sx + 40, sy + 6);
        ctx.stroke();
      }
      ctx.fillStyle = `rgba(255,170,70,${pulse})`;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(px + 10 + tileHash(x, y, 270 + i) * 46, py + 12 + tileHash(x, y, 290 + i) * 42, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    default: { // meadow
      base(ctx, x, y, ['#7d9b52', '#87a75b', '#72904a', '#84a356'], 3);
      grassTufts(ctx, x, y, '#5f7f3e', 6);
      if (tileHash(x, y, 310) > 0.72) {
        ctx.fillStyle = tileHash(x, y, 311) > 0.5 ? '#f2e3a1' : '#e8a7bf';
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.arc(px + 12 + tileHash(x, y, 320 + i) * 42, py + 14 + tileHash(x, y, 340 + i) * 38, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }
  // Soft top-light and grid seam
  const sheen = ctx.createLinearGradient(px, py, px, py + T);
  sheen.addColorStop(0, 'rgba(255,244,200,0.07)');
  sheen.addColorStop(0.5, 'rgba(255,244,200,0)');
  sheen.addColorStop(1, 'rgba(20,30,10,0.10)');
  ctx.fillStyle = sheen;
  ctx.fillRect(px, py, T, T);
  ctx.strokeStyle = 'rgba(38,44,24,0.28)';
  ctx.lineWidth = 1;
  ctx.strokeRect(px + 0.5, py + 0.5, T - 1, T - 1);
}
