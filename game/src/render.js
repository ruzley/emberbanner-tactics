// Battlefield rendering: terrain, range overlays, path preview, units with
// health bars, projectiles, particles and floating combat text.

import { COLS, ROWS } from './data.js';
import { G, TILE, BOARD_X, BOARD_Y, tileCenter } from './state.js';
import { dangerTiles, unitAt, key, dist, inWeaponRange as inRangeOf } from './board.js';
import { drawTile } from './terrain-art.js';
import { drawUnitFigure } from './sprites.js';

let dangerCache = null;
let dangerStamp = '';
function currentDanger() {
  const stamp = G.units.map((u) => `${u.x},${u.y},${u.alive ? 1 : 0}`).join('|') + G.turn;
  if (stamp !== dangerStamp) { dangerStamp = stamp; dangerCache = dangerTiles(); }
  return dangerCache;
}

function tileRect(ctx, x, y, inset = 2) {
  ctx.beginPath();
  ctx.roundRect(BOARD_X + x * TILE + inset, BOARD_Y + y * TILE + inset, TILE - inset * 2, TILE - inset * 2, 7);
}

export function drawBoard(ctx) {
  ctx.save();
  if (G.shake > 0) {
    ctx.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake);
  }
  // Frame
  ctx.fillStyle = '#2c1f14';
  ctx.beginPath();
  ctx.roundRect(BOARD_X - 9, BOARD_Y - 9, COLS * TILE + 18, ROWS * TILE + 18, 12);
  ctx.fill();
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(BOARD_X, BOARD_Y, COLS * TILE, ROWS * TILE, 6);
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
  drawUnits(ctx);
  drawProjectiles(ctx);
  drawParticles(ctx);
  drawFloaters(ctx);
  // Warm light from the upper left, cool shade below
  const light = ctx.createLinearGradient(BOARD_X, BOARD_Y, BOARD_X + COLS * TILE, BOARD_Y + ROWS * TILE);
  light.addColorStop(0, 'rgba(255,214,150,0.10)');
  light.addColorStop(0.55, 'rgba(255,214,150,0)');
  light.addColorStop(1, 'rgba(16,24,48,0.14)');
  ctx.fillStyle = light;
  ctx.fillRect(BOARD_X, BOARD_Y, COLS * TILE, ROWS * TILE);
  ctx.restore();
  ctx.restore();
}

function drawOverlays(ctx) {
  if (G.screen !== 'battle') return;
  const pulse = 0.5 + Math.sin(G.time * 4.4) * 0.16;

  if (G.dangerOn) {
    ctx.fillStyle = 'rgba(216,64,48,0.30)';
    for (const k of currentDanger()) {
      const [x, y] = k.split(',').map(Number);
      ctx.fillRect(BOARD_X + x * TILE + 1, BOARD_Y + y * TILE + 1, TILE - 2, TILE - 2);
    }
  }

  const unit = G.selected;
  if (unit && (G.mode === 'move' || G.mode === 'canto') && !G.busy) {
    for (const tile of G.reachable.values()) {
      tileRect(ctx, tile.x, tile.y, 3);
      ctx.fillStyle = G.mode === 'canto' ? 'rgba(90,220,160,0.40)' : 'rgba(58,148,235,0.44)';
      ctx.fill();
      ctx.strokeStyle = G.mode === 'canto' ? 'rgba(150,240,195,0.8)' : 'rgba(150,205,255,0.85)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    // Foes already in weapon range can be struck at once: ring them red.
    if (G.mode === 'move') {
      for (const foe of G.units) {
        if (!foe.alive || foe.side === unit.side) continue;
        if (inRangeOf(unit, foe)) {
          tileRect(ctx, foe.x, foe.y, 2);
          ctx.strokeStyle = `rgba(255,96,64,${0.75 + pulse * 0.25})`;
          ctx.lineWidth = 2.8;
          ctx.stroke();
        }
      }
    }
    // Path preview to the hovered destination
    if (G.hover) {
      const reach = G.reachable.get(key(G.hover.x, G.hover.y));
      if (reach && reach.path.length > 1) {
        ctx.beginPath();
        reach.path.forEach((p, i) => {
          const c = tileCenter(p.x, p.y);
          if (i === 0) ctx.moveTo(c.px, c.py); else ctx.lineTo(c.px, c.py);
        });
        ctx.strokeStyle = 'rgba(255,243,196,0.95)';
        ctx.lineWidth = 3.4;
        ctx.setLineDash([2, 7]);
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.setLineDash([]);
        const end = tileCenter(G.hover.x, G.hover.y);
        ctx.beginPath();
        ctx.arc(end.px, end.py, 11, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(36,26,18,0.88)';
        ctx.fill();
        ctx.strokeStyle = '#e8c15a';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = '#fff3c4';
        ctx.font = 'bold 13px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(reach.cost), end.px, end.py + 0.5);
      }
    }
  }

  // Targeting highlights
  if (!G.busy && (G.mode === 'target-attack' || G.mode === 'target-ability') && unit) {
    for (const foe of G.units) {
      if (!foe.alive || foe.side === unit.side) continue;
      const c = tileCenter(foe.x, foe.y);
      const inRange = G.targets && G.targets.includes(foe);
      if (!inRange) continue;
      tileRect(ctx, foe.x, foe.y, 2);
      ctx.fillStyle = `rgba(235,84,60,${0.26 + pulse * 0.14})`;
      ctx.fill();
      ctx.strokeStyle = '#ff7a5c';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      // Crosshair corners
      ctx.strokeStyle = '#ffd9c9';
      ctx.lineWidth = 2.6;
      const r = 24;
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        ctx.beginPath();
        ctx.moveTo(c.px + sx * r, c.py + sy * r - sy * 9);
        ctx.lineTo(c.px + sx * r, c.py + sy * r);
        ctx.lineTo(c.px + sx * r - sx * 9, c.py + sy * r);
        ctx.stroke();
      }
    }
  }
  if (!G.busy && G.mode === 'target-heal' && unit) {
    for (const ally of G.targets || []) {
      tileRect(ctx, ally.x, ally.y, 2);
      ctx.fillStyle = `rgba(110,220,140,${0.24 + pulse * 0.12})`;
      ctx.fill();
      ctx.strokeStyle = '#8fe388';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
  }
  if (!G.busy && G.mode === 'target-tile' && G.hover && unit
      && dist(unit.x, unit.y, G.hover.x, G.hover.y) <= 2) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const x = G.hover.x + dx, y = G.hover.y + dy;
        if (x < 0 || y < 0 || x >= COLS || y >= ROWS) continue;
        tileRect(ctx, x, y, 2);
        ctx.fillStyle = `rgba(255,120,40,${0.44 + pulse * 0.18})`;
        ctx.fill();
        ctx.strokeStyle = '#ffb03c';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
  }

  // Hover and keyboard cursor
  if (G.hover && G.phase === 'player') {
    tileRect(ctx, G.hover.x, G.hover.y, 1);
    ctx.strokeStyle = 'rgba(255,243,196,0.9)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  const cc = tileCenter(G.cursor.x, G.cursor.y);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2;
  const r = TILE / 2 - 4;
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    ctx.beginPath();
    ctx.moveTo(cc.px + sx * r, cc.py + sy * r - sy * 10);
    ctx.lineTo(cc.px + sx * r, cc.py + sy * r);
    ctx.lineTo(cc.px + sx * r - sx * 10, cc.py + sy * r);
    ctx.stroke();
  }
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
      drawUnitFigure(ctx, unit, unit.px, unit.py - 8, 1, { still: true });
      ctx.restore();
      continue;
    }
    const isSelected = G.selected === unit;
    if (isSelected) {
      const c = tileCenter(unit.x, unit.y);
      ctx.beginPath();
      ctx.ellipse(c.px, c.py + 24, 25 + Math.sin(G.time * 5) * 2, 9, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffd968';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    const greyed = unit.side === 'player' && unit.acted && G.phase === 'player';
    drawUnitFigure(ctx, unit, unit.px, unit.py - 6, 1, { greyed, flash: unit.flash });
    drawHealthBar(ctx, unit);
    if (unit.boss) {
      ctx.fillStyle = '#ffd968';
      ctx.font = '15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('★', unit.px, unit.py - 52);
    }
    if (unit.side === 'player' && unit.cd <= 0 && !unit.acted && G.phase === 'player') {
      const tw = 0.6 + Math.sin(G.time * 3.6 + unit.seed * 9) * 0.4;
      ctx.fillStyle = `rgba(255,217,104,${tw})`;
      ctx.beginPath();
      ctx.arc(unit.px + 20, unit.py - 40, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawHealthBar(ctx, unit) {
  const w = 46, h = 6.5;
  const x = unit.px - w / 2;
  const y = unit.py + 26;
  ctx.fillStyle = 'rgba(18,12,8,0.82)';
  ctx.beginPath();
  ctx.roundRect(x - 1.5, y - 1.5, w + 3, h + 3, 3.5);
  ctx.fill();
  const frac = Math.max(0, unit.dispHp / unit.maxHp);
  const shown = Math.max(0, unit.hp / unit.maxHp);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(x, y, w * frac, h);
  ctx.fillStyle = shown > 0.5 ? '#69c24e' : shown > 0.25 ? '#e8b13c' : '#e05038';
  if (unit.side === 'enemy' && shown > 0.25) ctx.fillStyle = '#d66a4e';
  ctx.fillRect(x, y, w * shown, h);
  ctx.fillStyle = '#fff8e8';
  ctx.font = 'bold 10.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.9)';
  ctx.shadowBlur = 3;
  ctx.fillText(`${unit.hp}`, unit.px, y + h / 2 + 0.5);
  ctx.shadowBlur = 0;
  // Level pips for heroes
  if (unit.side === 'player' && unit.level > 1) {
    ctx.fillStyle = '#ffd968';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('Lv' + unit.level, x + w + 4, y + h / 2 + 0.5);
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
      ctx.strokeStyle = '#e8dcc0';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-13, 0);
      ctx.lineTo(9, 0);
      ctx.stroke();
      ctx.fillStyle = '#e8eef4';
      ctx.beginPath();
      ctx.moveTo(13, 0); ctx.lineTo(7, -3.4); ctx.lineTo(7, 3.4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#c8552e';
      ctx.beginPath();
      ctx.moveTo(-13, 0); ctx.lineTo(-18, -4); ctx.lineTo(-16, 0); ctx.lineTo(-18, 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else {
      const big = pr.kind === 'fire';
      const r = big ? 13 : 7;
      const grad = ctx.createRadialGradient(px, py, 1, px, py, r * 2.1);
      const core = big ? '255,190,90' : '216,180,255';
      grad.addColorStop(0, `rgba(${core},0.95)`);
      grad.addColorStop(0.45, big ? 'rgba(255,110,40,0.75)' : 'rgba(150,90,230,0.7)');
      grad.addColorStop(1, 'rgba(255,80,30,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, r * 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.arc(px, py, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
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
  for (const p of G.particles) {
    const alpha = Math.max(0, 1 - p.t / p.life);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.px, p.py, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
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
    ctx.font = `bold ${f.big ? 25 : 16}px Georgia, serif`;
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = 'rgba(24,14,8,0.92)';
    ctx.strokeText(f.text, 0, 0);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, 0, 0);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

export { unitAt };
