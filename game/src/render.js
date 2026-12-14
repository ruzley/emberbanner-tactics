// Battlefield rendering: terrain, range overlays, path preview, units with
// health bars, projectiles, particles and floating combat text. A warm key
// light, drifting ember-and-leaf motes and a gentle vignette give the board
// a painted, cinematic finish without hiding any tactical information.
import { COLS, ROWS } from './data.js';
import { G, TILE, BOARD_X, BOARD_Y, tileCenter } from './state.js';
import { dangerTiles, unitAt, key, dist, inWeaponRange as inRangeOf } from './board.js';
import { drawTile } from './terrain-art.js';
import { drawUnitFigure } from './sprites.js';
const BOARD_W = COLS * TILE;
const BOARD_H = ROWS * TILE;
let dangerCache = null;
let dangerStamp = '';
function currentDanger() {
const stamp = G.units.map((u) => `${u.x},${u.y},${u.alive ? 1 : 0}`).join('|') + G.turn;
if (stamp !== dangerStamp) { dangerStamp = stamp; dangerCache = dangerTiles(); }
return dangerCache;
}
function tileRect(ctx, x, y, inset = 2) {
ctx.beginPath();
ctx.roundRect(BOARD_X + x * TILE + inset, BOARD_Y + y * TILE + inset, TILE - inset * 2, TILE - inset * 2, 8);
}
function cornerBrackets(ctx, cx, cy, r, arm, color, width = 2.6) {
ctx.lineCap = 'round';
for (const pass of [[width + 2.2, 'rgba(20,14,8,0.75)'], [width, color]]) {
  ctx.strokeStyle = pass[1];
  ctx.lineWidth = pass[0];
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    ctx.beginPath();
    ctx.moveTo(cx + sx * r, cy + sy * r - sy * arm);
    ctx.lineTo(cx + sx * r, cy + sy * r);
    ctx.lineTo(cx + sx * r - sx * arm, cy + sy * r);
    ctx.stroke();
  }
}
}
export function drawBoard(ctx) {
ctx.save();
if (G.shake > 0) {
  ctx.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake);
}
drawFrame(ctx);
ctx.save();
ctx.beginPath();
ctx.roundRect(BOARD_X, BOARD_Y, BOARD_W, BOARD_H, 6);
ctx.clip();
for (let y = 0; y < ROWS; y++) {
  for (let x = 0; x < COLS; x++) {
    ctx.save();
    ctx.translate(BOARD_X, BOARD_Y);
    drawTile(ctx, G.grid[y][x], x, y, G.time);
    ctx.restore();
  }
}
drawOverlays(ctx);
drawAmbient(ctx, 0.55);
drawUnits(ctx);
drawProjectiles(ctx);
drawParticles(ctx);
drawAmbient(ctx, 0.3, 17);
drawLightAndVignette(ctx);
drawFloaters(ctx);
ctx.restore();
ctx.beginPath();
ctx.roundRect(BOARD_X + 0.8, BOARD_Y + 0.8, BOARD_W - 1.6, BOARD_H - 1.6, 6);
ctx.strokeStyle = 'rgba(232,193,90,0.4)';
ctx.lineWidth = 1.6;
ctx.stroke();
ctx.restore();
}
function drawFrame(ctx) {
ctx.beginPath();
ctx.roundRect(BOARD_X - 8, BOARD_Y - 4, BOARD_W + 16, BOARD_H + 18, 14);
ctx.fillStyle = 'rgba(0,0,0,0.45)';
ctx.fill();
const wood = ctx.createLinearGradient(BOARD_X, BOARD_Y - 10, BOARD_X + BOARD_W, BOARD_Y + BOARD_H + 10);
wood.addColorStop(0, '#4a3420');
wood.addColorStop(0.5, '#33241a');
wood.addColorStop(1, '#241810');
ctx.beginPath();
ctx.roundRect(BOARD_X - 10, BOARD_Y - 10, BOARD_W + 20, BOARD_H + 20, 13);
ctx.fillStyle = wood;
ctx.fill();
ctx.strokeStyle = 'rgba(0,0,0,0.35)';
ctx.lineWidth = 1.2;
for (let i = 1; i < 7; i++) {
  const sx = BOARD_X + (BOARD_W / 7) * i;
  ctx.beginPath();
  ctx.moveTo(sx, BOARD_Y - 9);
  ctx.lineTo(sx, BOARD_Y - 1);
  ctx.moveTo(sx, BOARD_Y + BOARD_H + 1);
  ctx.lineTo(sx, BOARD_Y + BOARD_H + 9);
  ctx.stroke();
}
ctx.strokeStyle = '#a87f3f';
ctx.lineWidth = 2.2;
ctx.beginPath();
ctx.roundRect(BOARD_X - 10, BOARD_Y - 10, BOARD_W + 20, BOARD_H + 20, 13);
ctx.stroke();
ctx.strokeStyle = 'rgba(255,226,160,0.55)';
ctx.lineWidth = 1.1;
ctx.beginPath();
ctx.roundRect(BOARD_X - 6.5, BOARD_Y - 6.5, BOARD_W + 13, BOARD_H + 13, 10);
ctx.stroke();
for (const [sx, sy] of [
  [BOARD_X - 5, BOARD_Y - 5], [BOARD_X + BOARD_W + 5, BOARD_Y - 5],
  [BOARD_X - 5, BOARD_Y + BOARD_H + 5], [BOARD_X + BOARD_W + 5, BOARD_Y + BOARD_H + 5],
]) {
  ctx.beginPath();
  ctx.arc(sx, sy, 3.4, 0, Math.PI * 2);
  ctx.fillStyle = '#8a6a3a';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(sx - 1, sy - 1.2, 1.5, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe2a0';
  ctx.fill();
}
}
function drawLightAndVignette(ctx) {
const light = ctx.createLinearGradient(BOARD_X, BOARD_Y, BOARD_X + BOARD_W, BOARD_Y + BOARD_H);
light.addColorStop(0, 'rgba(255,214,150,0.13)');
light.addColorStop(0.5, 'rgba(255,214,150,0)');
light.addColorStop(1, 'rgba(16,24,48,0.16)');
ctx.fillStyle = light;
ctx.fillRect(BOARD_X, BOARD_Y, BOARD_W, BOARD_H);
const cx = BOARD_X + BOARD_W / 2;
const cy = BOARD_Y + BOARD_H / 2;
const vig = ctx.createRadialGradient(cx, cy, BOARD_H * 0.42, cx, cy, BOARD_W * 0.62);
vig.addColorStop(0, 'rgba(10,14,28,0)');
vig.addColorStop(0.78, 'rgba(10,14,28,0.05)');
vig.addColorStop(1, 'rgba(10,14,28,0.30)');
ctx.fillStyle = vig;
ctx.fillRect(BOARD_X, BOARD_Y, BOARD_W, BOARD_H);
}
function drawAmbient(ctx, strength, offset = 0) {
const count = offset ? 14 : 30;
ctx.save();
ctx.globalCompositeOperation = 'lighter';
for (let i = 0; i < count; i++) {
  const n = i + offset;
  const seedA = Math.sin(n * 127.1) * 43758.5453;
  const seedB = Math.sin(n * 311.7) * 12543.1234;
  const fx = seedA - Math.floor(seedA);
  const fy = seedB - Math.floor(seedB);
  const leaf = n % 3 === 0;
  const drift = leaf ? 9 : 5;
  const rise = leaf ? 3.5 : 11;
  const px = BOARD_X + ((fx * BOARD_W + G.time * drift * (0.6 + fy)) % BOARD_W);
  const rawY = fy * BOARD_H - G.time * rise * (0.5 + fx * 0.8);
  const py = BOARD_Y + ((rawY % BOARD_H) + BOARD_H) % BOARD_H
    + Math.sin(G.time * 1.4 + n * 2.3) * 4;
  const twinkle = 0.45 + Math.sin(G.time * 2.2 + n * 1.7) * 0.4;
  const alpha = Math.max(0, twinkle) * strength;
  if (alpha < 0.03) continue;
  if (leaf) {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(G.time * 0.9 + n);
    ctx.beginPath();
    ctx.ellipse(0, 0, 3.6, 1.7, 0, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(196,225,150,${alpha * 0.8})`;
    ctx.fill();
    ctx.restore();
  } else {
    const r = 1.1 + fx * 1.7;
    const glow = ctx.createRadialGradient(px, py, 0, px, py, r * 3.2);
    glow.addColorStop(0, `rgba(255,196,96,${alpha})`);
    glow.addColorStop(1, 'rgba(255,150,60,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(px, py, r * 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px, py, r * 0.55, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,240,200,${alpha})`;
    ctx.fill();
  }
}
ctx.restore();
}
function drawOverlays(ctx) {
if (G.screen !== 'battle') return;
const pulse = 0.5 + Math.sin(G.time * 4.4) * 0.16;
if (G.dangerOn) {
  for (const k of currentDanger()) {
    const [x, y] = k.split(',').map(Number);
    const tx = BOARD_X + x * TILE;
    const ty = BOARD_Y + y * TILE;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(tx + 1.5, ty + 1.5, TILE - 3, TILE - 3, 7);
    ctx.clip();
    ctx.fillStyle = `rgba(216,64,48,${0.20 + pulse * 0.08})`;
    ctx.fillRect(tx, ty, TILE, TILE);
    ctx.strokeStyle = 'rgba(255,110,84,0.42)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let d = -TILE; d < TILE * 2; d += 13) {
      ctx.moveTo(tx + d, ty + TILE);
      ctx.lineTo(tx + d + TILE, ty);
    }
    ctx.stroke();
    ctx.restore();
    tileRect(ctx, x, y, 1.5);
    ctx.strokeStyle = 'rgba(255,130,100,0.55)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
}
const unit = G.selected;
if (unit && (G.mode === 'move' || G.mode === 'canto') && !G.busy) {
  const canto = G.mode === 'canto';
  for (const tile of G.reachable.values()) {
    const tx = BOARD_X + tile.x * TILE;
    const ty = BOARD_Y + tile.y * TILE;
    tileRect(ctx, tile.x, tile.y, 3);
    const fill = ctx.createLinearGradient(tx, ty, tx, ty + TILE);
    if (canto) {
      fill.addColorStop(0, `rgba(120,240,180,${0.34 + pulse * 0.12})`);
      fill.addColorStop(1, 'rgba(40,170,110,0.42)');
    } else {
      fill.addColorStop(0, `rgba(96,178,250,${0.36 + pulse * 0.12})`);
      fill.addColorStop(1, 'rgba(34,104,205,0.46)');
    }
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = canto ? 'rgba(190,255,220,0.35)' : 'rgba(185,225,255,0.38)';
    ctx.lineWidth = 4.4;
    ctx.stroke();
    tileRect(ctx, tile.x, tile.y, 3);
    ctx.strokeStyle = canto ? 'rgba(190,255,222,0.95)' : 'rgba(190,228,255,0.95)';
    ctx.lineWidth = 1.7;
    ctx.stroke();
    const c = tileCenter(tile.x, tile.y);
    ctx.beginPath();
    ctx.moveTo(c.px, c.py - 5);
    ctx.lineTo(c.px + 4, c.py);
    ctx.lineTo(c.px, c.py + 5);
    ctx.lineTo(c.px - 4, c.py);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,252,240,0.55)';
    ctx.fill();
  }
  if (G.mode === 'move') {
    for (const foe of G.units) {
      if (!foe.alive || foe.side === unit.side) continue;
      if (inRangeOf(unit, foe)) {
        const c = tileCenter(foe.x, foe.y);
        tileRect(ctx, foe.x, foe.y, 2);
        ctx.strokeStyle = `rgba(255,96,64,${0.35 + pulse * 0.3})`;
        ctx.lineWidth = 5.5;
        ctx.stroke();
        tileRect(ctx, foe.x, foe.y, 2);
        ctx.strokeStyle = `rgba(255,140,105,${0.8 + pulse * 0.2})`;
        ctx.lineWidth = 2.4;
        ctx.stroke();
        cornerBrackets(ctx, c.px, c.py, 26, 9, '#ffb59d', 2.4);
      }
    }
  }
  if (G.hover) {
    const reach = G.reachable.get(key(G.hover.x, G.hover.y));
    if (reach && reach.path.length > 1) {
      const trace = () => {
        ctx.beginPath();
        reach.path.forEach((p, i) => {
          const c = tileCenter(p.x, p.y);
          if (i === 0) ctx.moveTo(c.px, c.py); else ctx.lineTo(c.px, c.py);
        });
      };
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      trace();
      ctx.strokeStyle = 'rgba(232,193,90,0.4)';
      ctx.lineWidth = 8;
      ctx.stroke();
      trace();
      ctx.strokeStyle = 'rgba(255,243,196,0.98)';
      ctx.lineWidth = 3.6;
      ctx.setLineDash([1, 9]);
      ctx.lineDashOffset = -G.time * 34;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineDashOffset = 0;
      for (const p of reach.path.slice(1, -1)) {
        const c = tileCenter(p.x, p.y);
        ctx.beginPath();
        ctx.arc(c.px, c.py, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = '#fff3c4';
        ctx.fill();
        ctx.strokeStyle = 'rgba(90,64,20,0.8)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      const end = tileCenter(G.hover.x, G.hover.y);
      ctx.beginPath();
      ctx.arc(end.px, end.py, 13 + Math.sin(G.time * 5) * 1.2, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,217,104,0.75)';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      const badge = ctx.createRadialGradient(end.px - 4, end.py - 5, 2, end.px, end.py, 13);
      badge.addColorStop(0, '#5a4632');
      badge.addColorStop(1, '#241a12');
      ctx.beginPath();
      ctx.arc(end.px, end.py, 11.5, 0, Math.PI * 2);
      ctx.fillStyle = badge;
      ctx.fill();
      ctx.strokeStyle = '#e8c15a';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = '#fff3c4';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(reach.cost), end.px, end.py + 0.5);
    }
  }
}
if (!G.busy && (G.mode === 'target-attack' || G.mode === 'target-ability') && unit) {
  for (const foe of G.units) {
    if (!foe.alive || foe.side === unit.side) continue;
    const c = tileCenter(foe.x, foe.y);
    const inRange = G.targets && G.targets.includes(foe);
    if (!inRange) continue;
    tileRect(ctx, foe.x, foe.y, 2);
    ctx.fillStyle = `rgba(235,84,60,${0.24 + pulse * 0.16})`;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,122,92,0.4)';
    ctx.lineWidth = 5.5;
    ctx.stroke();
    tileRect(ctx, foe.x, foe.y, 2);
    ctx.strokeStyle = '#ff8a6a';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    cornerBrackets(ctx, c.px, c.py, 25 + Math.sin(G.time * 5.2) * 1.8, 10, '#ffd9c9', 2.7);
  }
}
if (!G.busy && G.mode === 'target-heal' && unit) {
  for (const ally of G.targets || []) {
    tileRect(ctx, ally.x, ally.y, 2);
    ctx.fillStyle = `rgba(110,220,140,${0.22 + pulse * 0.14})`;
    ctx.fill();
    ctx.strokeStyle = 'rgba(143,227,136,0.4)';
    ctx.lineWidth = 5.5;
    ctx.stroke();
    tileRect(ctx, ally.x, ally.y, 2);
    ctx.strokeStyle = '#a8f09a';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    const c = tileCenter(ally.x, ally.y);
    const bobY = c.py - 42 + Math.sin(G.time * 3.6 + ally.x) * 2.4;
    ctx.save();
    ctx.shadowColor = 'rgba(110,230,150,0.9)';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#c9ffc4';
    ctx.beginPath();
    ctx.roundRect(c.px - 2.2, bobY - 7, 4.4, 14, 1.6);
    ctx.roundRect(c.px - 7, bobY - 2.2, 14, 4.4, 1.6);
    ctx.fill();
    ctx.restore();
  }
}
if (!G.busy && G.mode === 'target-tile' && G.hover && unit
    && dist(unit.x, unit.y, G.hover.x, G.hover.y) <= 2) {
  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      const x = G.hover.x + dx, y = G.hover.y + dy;
      if (x < 0 || y < 0 || x >= COLS || y >= ROWS) continue;
      const tx = BOARD_X + x * TILE;
      const ty = BOARD_Y + y * TILE;
      tileRect(ctx, x, y, 2);
      const blast = ctx.createRadialGradient(tx + TILE / 2, ty + TILE / 2, 4, tx + TILE / 2, ty + TILE / 2, TILE * 0.62);
      blast.addColorStop(0, `rgba(255,196,90,${0.5 + pulse * 0.2})`);
      blast.addColorStop(1, 'rgba(230,84,32,0.5)');
      ctx.fillStyle = blast;
      ctx.fill();
      ctx.strokeStyle = '#ffb03c';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = `rgba(255,${Math.round(150 + pulse * 60)},60,0.85)`;
      for (let f = 0; f < 3; f++) {
        const fx = tx + 14 + f * 19;
        const fh = 9 + Math.sin(G.time * 9 + x * 3 + f * 2.1) * 3.4;
        ctx.beginPath();
        ctx.moveTo(fx - 4.5, ty + TILE - 5);
        ctx.quadraticCurveTo(fx, ty + TILE - 5 - fh, fx + 4.5, ty + TILE - 5);
        ctx.closePath();
        ctx.fill();
      }
    }
  }
}
if (G.hover && G.phase === 'player') {
  tileRect(ctx, G.hover.x, G.hover.y, 1);
  ctx.fillStyle = 'rgba(255,248,220,0.13)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,243,196,0.35)';
  ctx.lineWidth = 5;
  ctx.stroke();
  tileRect(ctx, G.hover.x, G.hover.y, 1);
  ctx.strokeStyle = 'rgba(255,248,220,0.95)';
  ctx.lineWidth = 2.1;
  ctx.stroke();
}
const cc = tileCenter(G.cursor.x, G.cursor.y);
const cursorR = TILE / 2 - 4 + Math.sin(G.time * 4.6) * 1.1;
cornerBrackets(ctx, cc.px, cc.py, cursorR, 11, 'rgba(255,255,255,0.92)', 2.5);
ctx.beginPath();
ctx.arc(cc.px, cc.py, 2, 0, Math.PI * 2);
ctx.fillStyle = 'rgba(255,255,255,0.85)';
ctx.fill();
}
function drawUnits(ctx) {
const sorted = [...G.units].sort((a, b) => a.py - b.py);
for (const unit of sorted) {
  if (!unit.alive) {
    if (unit.corpseT === undefined || unit.corpseT > 0.85) continue;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 0.85 - unit.corpseT);
    ctx.translate(unit.px, unit.py + unit.corpseT * 16);
    ctx.rotate((unit.side === 'player' ? -1 : 1) * Math.min(1, unit.corpseT * 2.4) * 1.35);
    ctx.translate(-unit.px, -unit.py);
    drawUnitFigure(ctx, unit, unit.px, unit.py - 8, 1, { still: true, big: true });
    ctx.restore();
    continue;
  }
  const isSelected = G.selected === unit;
  if (isSelected) {
    const c = tileCenter(unit.x, unit.y);
    const pool = ctx.createRadialGradient(c.px, c.py + 20, 2, c.px, c.py + 20, 34);
    pool.addColorStop(0, 'rgba(255,217,104,0.34)');
    pool.addColorStop(1, 'rgba(255,217,104,0)');
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(c.px, c.py + 20, 34, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(c.px, c.py + 24, 26 + Math.sin(G.time * 5) * 2, 9.5, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(120,84,16,0.8)';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(c.px, c.py + 24, 26 + Math.sin(G.time * 5) * 2, 9.5, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd968';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(c.px, c.py + 24, 31, 12, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,236,175,0.75)';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([7, 9]);
    ctx.lineDashOffset = -G.time * 26;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;
  }
  const greyed = unit.side === 'player' && unit.acted && G.phase === 'player';
  drawUnitFigure(ctx, unit, unit.px, unit.py - 6, 1, { greyed, flash: unit.flash, big: true });
  drawHealthBar(ctx, unit);
  if (unit.boss) {
    ctx.save();
    ctx.shadowColor = 'rgba(255,180,60,0.95)';
    ctx.shadowBlur = 9;
    ctx.fillStyle = '#ffd968';
    ctx.font = '17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(70,40,8,0.9)';
    const starY = unit.py - 56 + Math.sin(G.time * 2.8) * 1.6;
    ctx.strokeText('★', unit.px, starY);
    ctx.fillText('★', unit.px, starY);
    ctx.restore();
  }
  if (unit.side === 'player' && unit.cd <= 0 && !unit.acted && G.phase === 'player') {
    const tw = 0.6 + Math.sin(G.time * 3.6 + unit.seed * 9) * 0.4;
    const sx = unit.px + 22;
    const sy = unit.py - 44;
    const halo = ctx.createRadialGradient(sx, sy, 0, sx, sy, 9);
    halo.addColorStop(0, `rgba(255,217,104,${tw * 0.85})`);
    halo.addColorStop(1, 'rgba(255,217,104,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(sx, sy, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255,240,200,${tw})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}
}
function drawHealthBar(ctx, unit) {
const w = 50, h = 7.5;
const x = unit.px - w / 2;
const y = unit.py + 27;
const frac = Math.max(0, unit.dispHp / unit.maxHp);
const shown = Math.max(0, unit.hp / unit.maxHp);
const low = shown <= 0.25;
if (low && unit.alive) {
  ctx.save();
  ctx.shadowColor = `rgba(240,70,50,${0.55 + Math.sin(G.time * 6) * 0.35})`;
  ctx.shadowBlur = 8;
  ctx.fillStyle = 'rgba(40,12,10,0.9)';
  ctx.beginPath();
  ctx.roundRect(x - 2, y - 2, w + 4, h + 4, 4);
  ctx.fill();
  ctx.restore();
}
ctx.fillStyle = 'rgba(16,11,8,0.88)';
ctx.beginPath();
ctx.roundRect(x - 2, y - 2, w + 4, h + 4, 4);
ctx.fill();
ctx.strokeStyle = unit.side === 'player' ? 'rgba(150,215,245,0.55)' : 'rgba(250,160,130,0.55)';
ctx.lineWidth = 1.1;
ctx.stroke();
ctx.save();
ctx.beginPath();
ctx.roundRect(x, y, w, h, 2.6);
ctx.clip();
ctx.fillStyle = 'rgba(255,244,220,0.5)';
ctx.fillRect(x, y, w * frac, h);
const tone = shown > 0.5
  ? (unit.side === 'enemy' ? ['#e8845e', '#c24e32'] : ['#8fd95e', '#4e9c38'])
  : shown > 0.25 ? ['#f2c95c', '#d18f24'] : ['#f0684c', '#c23324'];
const fill = ctx.createLinearGradient(x, y, x, y + h);
fill.addColorStop(0, tone[0]);
fill.addColorStop(1, tone[1]);
ctx.fillStyle = fill;
ctx.fillRect(x, y, w * shown, h);
ctx.fillStyle = 'rgba(255,255,255,0.4)';
ctx.fillRect(x, y, w * shown, 2);
ctx.fillStyle = 'rgba(16,11,8,0.45)';
for (let q = 1; q < 4; q++) ctx.fillRect(x + (w / 4) * q - 0.6, y, 1.2, h);
ctx.restore();
ctx.fillStyle = '#fff8e8';
ctx.font = 'bold 11px Georgia, serif';
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.lineWidth = 3;
ctx.strokeStyle = 'rgba(20,12,6,0.92)';
ctx.strokeText(`${unit.hp}`, unit.px, y + h / 2 + 0.5);
ctx.fillText(`${unit.hp}`, unit.px, y + h / 2 + 0.5);
if (unit.side === 'player' && unit.level > 1) {
  const label = 'Lv' + unit.level;
  ctx.font = 'bold 10px Georgia, serif';
  const tw = ctx.measureText(label).width + 8;
  ctx.fillStyle = 'rgba(36,26,16,0.9)';
  ctx.beginPath();
  ctx.roundRect(x + w + 4, y - 1.5, tw, h + 3, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,193,90,0.75)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#ffd968';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w + 4 + tw / 2, y + h / 2 + 0.5);
}
}
function drawProjectiles(ctx) {
for (const pr of G.projectiles) {
  const t = Math.min(1, pr.t / pr.dur);
  const px = pr.x1 + (pr.x2 - pr.x1) * t;
  const py = pr.y1 + (pr.y2 - pr.y1) * t - Math.sin(t * Math.PI) * (pr.arc || 30);
  if (pr.kind === 'arrow') {
    const angle = Math.atan2(pr.y2 - pr.y1 - Math.cos(t * Math.PI) * (pr.arc || 30) * 1.4, pr.x2 - pr.x1);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(angle);
    for (let i = 1; i <= 3; i++) {
      ctx.strokeStyle = `rgba(255,243,210,${0.28 - i * 0.07})`;
      ctx.lineWidth = 2.6 - i * 0.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-14 - i * 9, 0);
      ctx.lineTo(-14 - (i - 1) * 9, 0);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(40,28,16,0.7)';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(-13, 0);
    ctx.lineTo(9, 0);
    ctx.stroke();
    ctx.strokeStyle = '#e8dcc0';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-13, 0);
    ctx.lineTo(9, 0);
    ctx.stroke();
    ctx.fillStyle = '#eef4fa';
    ctx.beginPath();
    ctx.moveTo(14, 0); ctx.lineTo(7, -3.6); ctx.lineTo(7, 3.6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e06428';
    ctx.beginPath();
    ctx.moveTo(-13, 0); ctx.lineTo(-19, -4.6); ctx.lineTo(-16.5, 0); ctx.lineTo(-19, 4.6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    const big = pr.kind === 'fire';
    const r = big ? 13 : 7;
    const flicker = 1 + Math.sin(G.time * 26 + px * 0.1) * 0.14;
    const grad = ctx.createRadialGradient(px, py, 1, px, py, r * 2.2 * flicker);
    const core = big ? '255,190,90' : '216,180,255';
    grad.addColorStop(0, `rgba(${core},0.95)`);
    grad.addColorStop(0.45, big ? 'rgba(255,110,40,0.75)' : 'rgba(150,90,230,0.7)');
    grad.addColorStop(1, 'rgba(255,80,30,0)');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(px, py, r * 2.2 * flicker, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,248,225,0.85)';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    const sr = r * 1.15 * flicker;
    ctx.beginPath();
    ctx.moveTo(px - sr, py);
    ctx.lineTo(px + sr, py);
    ctx.moveTo(px, py - sr);
    ctx.lineTo(px, py + sr);
    ctx.stroke();
    ctx.fillStyle = '#fff8e0';
    ctx.beginPath();
    ctx.arc(px, py, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (Math.random() < 0.85) {
      G.particles.push({
        px, py, vx: (Math.random() - 0.5) * 40, vy: (Math.random() - 0.5) * 40,
        t: 0, life: 0.4, color: big ? 'rgba(255,140,60,0.8)' : 'rgba(190,150,255,0.8)',
        size: 2.6, gravity: -30,
      });
    }
  }
}
}
function drawParticles(ctx) {
ctx.save();
ctx.globalCompositeOperation = 'lighter';
for (const p of G.particles) {
  const alpha = Math.max(0, 1 - p.t / p.life);
  const r = Math.max(0.4, p.size * (0.55 + alpha * 0.45));
  ctx.globalAlpha = alpha;
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.arc(p.px, p.py, r, 0, Math.PI * 2);
  ctx.fill();
  if (p.size > 2.2) {
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 1.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p.px - r * 1.9, p.py);
    ctx.lineTo(p.px + r * 1.9, p.py);
    ctx.moveTo(p.px, p.py - r * 1.9);
    ctx.lineTo(p.px, p.py + r * 1.9);
    ctx.stroke();
  }
}
ctx.restore();
}
function drawFloaters(ctx) {
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
for (const f of G.floaters) {
  const alpha = f.t < 0.85 ? 1 : Math.max(0, 1 - (f.t - 0.85) / 0.4);
  const scale = f.t < 0.14 ? 0.6 + (f.t / 0.14) * 0.55 : 1.15 - Math.min(0.15, (f.t - 0.14) * 0.3);
  ctx.save();
  ctx.translate(f.px, f.py);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;
  ctx.font = `bold ${f.big ? 26 : 17}px Georgia, serif`;
  ctx.shadowColor = f.color;
  ctx.shadowBlur = 9;
  ctx.lineWidth = 5;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(24,14,8,0.94)';
  ctx.strokeText(f.text, 0, 0);
  ctx.shadowBlur = 0;
  ctx.fillStyle = f.color;
  ctx.fillText(f.text, 0, 0);
  ctx.restore();
}
ctx.globalAlpha = 1;
}
export { unitAt };
