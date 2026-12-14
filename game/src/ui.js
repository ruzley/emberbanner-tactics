// Interface chrome: top bar (with the Banner Momentum meter and its Surge
// button), side panel (objective, unit card, combat forecast, terrain, log),
// floating action menu, phase banners and the title / victory / defeat /
// campaign / help screens. Buttons register themselves in G.buttons each
// frame for the input module to hit-test.
import { CLASSES, TERRAIN } from './data.js';
import { G, VIEW_W, VIEW_H, PANEL_X, PANEL_W, TILE, BOARD_X, BOARD_Y, tileCenter } from './state.js';
import { terrainAt, unitAt } from './board.js';
import { drawPortrait, drawUnitFigure } from './sprites.js';
import { battleStars } from './engine.js';
const INK = '#f0e2c4';
const MUTED = '#b8a888';
const GOLD = '#e8c15a';
const PANEL_BG = 'rgba(36,26,18,0.94)';
export function registerButton(id, x, y, w, h) {
G.buttons.push({ id, x, y, w, h });
return G.mouse && G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
}
function panel(ctx, x, y, w, h, fill = PANEL_BG) {
ctx.beginPath();
ctx.roundRect(x, y, w, h, 10);
ctx.fillStyle = fill;
ctx.fill();
ctx.strokeStyle = 'rgba(196,154,84,0.55)';
ctx.lineWidth = 1.4;
ctx.stroke();
ctx.beginPath();
ctx.roundRect(x + 3.5, y + 3.5, w - 7, h - 7, 8);
ctx.strokeStyle = 'rgba(196,154,84,0.18)';
ctx.lineWidth = 1;
ctx.stroke();
}
function text(ctx, str, x, y, { size = 15, color = INK, bold = false, align = 'left', font = 'Georgia, serif', spacing = 0 } = {}) {
ctx.font = `${bold ? 'bold ' : ''}${size}px ${font}`;
ctx.fillStyle = color;
ctx.textAlign = align;
ctx.textBaseline = 'alphabetic';
try { ctx.letterSpacing = spacing ? spacing + 'px' : '0px'; } catch { /* older canvas */ }
ctx.fillText(str, x, y);
try { ctx.letterSpacing = '0px'; } catch { /* older canvas */ }
}
function wrap(ctx, str, x, y, maxW, lineH, opts = {}) {
ctx.font = `${opts.bold ? 'bold ' : ''}${opts.size || 14}px Georgia, serif`;
const words = str.split(' ');
let line = '';
let cy = y;
for (const word of words) {
  const trial = line ? line + ' ' + word : word;
  if (ctx.measureText(trial).width > maxW && line) {
    text(ctx, line, x, cy, opts);
    line = word;
    cy += lineH;
  } else line = trial;
}
if (line) { text(ctx, line, x, cy, opts); cy += lineH; }
return cy;
}
export function drawButton(ctx, id, x, y, w, h, label, { primary = false, enabled = true, size = 15 } = {}) {
const hovered = enabled && registerButton(id, x, y, w, h);
if (!enabled) registerButton(id + ':disabled', x, y, w, h);
ctx.beginPath();
ctx.roundRect(x, y, w, h, 8);
const grad = ctx.createLinearGradient(x, y, x, y + h);
if (primary) {
  grad.addColorStop(0, hovered ? '#e8a84c' : '#c97e2e');
  grad.addColorStop(1, hovered ? '#c97e2e' : '#9a5c1e');
} else {
  grad.addColorStop(0, hovered ? '#4c3a26' : '#3a2c1e');
  grad.addColorStop(1, hovered ? '#3a2c1e' : '#2a2016');
}
ctx.fillStyle = grad;
ctx.globalAlpha = enabled ? 1 : 0.45;
ctx.fill();
ctx.globalAlpha = 1;
ctx.strokeStyle = primary ? '#ffd968' : 'rgba(196,154,84,0.6)';
ctx.lineWidth = 1.4;
ctx.stroke();
text(ctx, label, x + w / 2, y + h / 2 + size * 0.36, {
  size, bold: true, align: 'center', color: primary ? '#fff6dd' : INK,
});
return hovered;
}
export function drawTopBar(ctx) {
const grad = ctx.createLinearGradient(0, 0, 0, 62);
grad.addColorStop(0, '#33241a');
grad.addColorStop(1, '#211710');
ctx.fillStyle = grad;
ctx.fillRect(0, 0, VIEW_W, 62);
ctx.fillStyle = 'rgba(232,193,90,0.5)';
ctx.fillRect(0, 61, VIEW_W, 1.4);
const flicker = 0.8 + Math.sin(G.time * 6) * 0.2;
ctx.beginPath();
ctx.moveTo(34, 14);
ctx.quadraticCurveTo(46, 30, 40, 44);
ctx.quadraticCurveTo(34, 52, 28, 44);
ctx.quadraticCurveTo(22, 30, 34, 14);
ctx.fillStyle = `rgba(255,${Math.round(120 + flicker * 50)},44,0.95)`;
ctx.fill();
ctx.beginPath();
ctx.arc(34, 40, 4.4, 0, Math.PI * 2);
ctx.fillStyle = '#ffd968';
ctx.fill();
text(ctx, 'EMBERBANNER', 56, 32, { size: 21, bold: true, color: '#f6e3b4', spacing: 2.5 });
text(ctx, G.scenario ? G.scenario.title : 'Tactics of the Ashen Vale', 57, 51, { size: 13.5, color: MUTED });
if (G.screen === 'battle' || G.screen === 'victory' || G.screen === 'defeat') {
  const phaseLabel = G.phase === 'player' ? 'PLAYER PHASE' : 'ENEMY PHASE';
  text(ctx, `Turn ${G.turn}`, 402, 32, { size: 19, bold: true, align: 'center' });
  text(ctx, phaseLabel, 402, 52, {
    size: 12.5, bold: true, align: 'center', spacing: 1.6,
    color: G.phase === 'player' ? '#8fd0f0' : '#f0a08a',
  });
  const foesLeft = G.units.filter((u) => u.alive && u.side === 'enemy').length;
  const heroesLeft = G.units.filter((u) => u.alive && u.side === 'player').length;
  text(ctx, `Heroes ${heroesLeft}  ·  Foes ${foesLeft}`, 522, 32, { size: 15, align: 'center', color: MUTED });
  text(ctx, G.difficulty === 'hard' ? 'Hard' : 'Normal', 522, 52, { size: 12.5, align: 'center', color: MUTED });
}
if (G.screen === 'battle') drawMomentum(ctx);
if (G.screen === 'battle') {
  drawButton(ctx, 'end-turn', 1086, 11, 168, 40, 'End Turn  ⏎', {
    primary: true, enabled: G.phase === 'player' && !G.busy, size: 16,
  });
  drawButton(ctx, 'danger', 972, 11, 102, 40, G.dangerOn ? 'Danger ✓' : 'Danger', { size: 14 });
  drawButton(ctx, 'help', 918, 11, 44, 40, '?', { size: 17 });
  drawButton(ctx, 'sound', 864, 11, 44, 40, G.muted ? '✕♪' : '♪', { size: 16 });
  drawButton(ctx, 'restart', 760, 11, 94, 40, 'Restart', { size: 14 });
}
}
function drawMomentum(ctx) {
const x = 592, y = 11, w = 156, h = 40;
const ready = G.momentum >= 100 && !G.surgeActive;
if (ready) {
  const pulse = 0.55 + Math.sin(G.time * 7) * 0.45;
  ctx.save();
  ctx.shadowColor = `rgba(255,185,60,${0.55 + pulse * 0.45})`;
  ctx.shadowBlur = 14 + pulse * 12;
  drawButton(ctx, 'surge', x, y, w, h, '⚑ BANNER SURGE [B]', {
    primary: true, enabled: G.phase === 'player' && !G.busy, size: 14.5,
  });
  ctx.restore();
  return;
}
ctx.beginPath();
ctx.roundRect(x, y, w, h, 8);
ctx.fillStyle = 'rgba(20,14,9,0.85)';
ctx.fill();
ctx.strokeStyle = G.surgeActive ? '#ffd968' : 'rgba(196,154,84,0.55)';
ctx.lineWidth = 1.4;
ctx.stroke();
text(ctx, G.surgeActive ? '⚑ SURGE ACTIVE' : '⚑ BANNER MOMENTUM', x + w / 2, y + 16, {
  size: 11, bold: true, align: 'center', spacing: 0.8,
  color: G.surgeActive ? '#ffd968' : GOLD,
});
const bx = x + 10, bw = w - 52, by = y + 24;
ctx.beginPath(); ctx.roundRect(bx, by, bw, 9, 4);
ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fill();
if (G.momentum > 0) {
  const grad = ctx.createLinearGradient(bx, by, bx + bw, by);
  grad.addColorStop(0, '#c23c28');
  grad.addColorStop(0.6, '#ff8a3c');
  grad.addColorStop(1, '#ffd968');
  ctx.beginPath(); ctx.roundRect(bx, by, Math.max(9, (bw * G.momentum) / 100), 9, 4);
  ctx.fillStyle = grad; ctx.fill();
}
text(ctx, G.surgeActive ? '+3/+1' : `${G.momentum}/100`, x + w - 8, by + 9, {
  size: 12, bold: true, align: 'right', color: G.surgeActive ? '#ffd968' : INK,
});
}
export function drawPanel(ctx) {
const x = PANEL_X;
let y = BOARD_Y;
panel(ctx, x, y, PANEL_W, 74);
text(ctx, 'OBJECTIVE', x + 16, y + 24, { size: 11.5, bold: true, color: GOLD, spacing: 2 });
wrap(ctx, G.scenario.objective, x + 16, y + 44, PANEL_W - 32, 18, { size: G.scenario.objective.length > 36 ? 14.5 : 16.5, bold: true });
y += 84;
const unit = G.selected || G.inspect || (G.hover ? unitAt(G.hover.x, G.hover.y) : null);
if (unit) drawUnitCard(ctx, unit, x, y);
else drawRoster(ctx, x, y);
y += 318;
if (G.forecast) drawForecast(ctx, x, y);
else drawTerrainCard(ctx, x, y);
y += 150;
panel(ctx, x, y, PANEL_W, 66);
const lines = G.log.slice(-3);
lines.forEach((line, i) => {
  text(ctx, line.length > 52 ? line.slice(0, 51) + '…' : line, x + 14, y + 22 + i * 17, {
    size: 12.5, color: i === lines.length - 1 ? INK : MUTED,
  });
});
}
function drawUnitCard(ctx, unit, x, y) {
panel(ctx, x, y, PANEL_W, 308);
const cls = CLASSES[unit.cls];
drawPortrait(ctx, unit, x + 14, y + 14, 104, 118);
const tx = x + 132;
text(ctx, unit.name, tx, y + 36, { size: 20, bold: true, color: unit.side === 'player' ? '#bfe4f7' : '#f7c9b8' });
text(ctx, cls.name + (unit.boss ? '  ★' : ''), tx, y + 57, { size: 14.5, color: GOLD });
if (unit.title) text(ctx, unit.title, tx, y + 76, { size: 12, color: MUTED });
text(ctx, `Level ${unit.level}`, tx, y + 98, { size: 14, bold: true });
if (unit.side === 'player') {
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath(); ctx.roundRect(tx + 62, y + 88, 118, 9, 4); ctx.fill();
  ctx.fillStyle = '#c89aff';
  ctx.beginPath(); ctx.roundRect(tx + 62, y + 88, 118 * (unit.xp / 100), 9, 4); ctx.fill();
  text(ctx, `XP ${unit.xp}`, tx + 186, y + 98, { size: 12, color: MUTED });
}
const hpY = y + 112;
ctx.fillStyle = 'rgba(0,0,0,0.55)';
ctx.beginPath(); ctx.roundRect(tx, hpY, 204, 17, 5); ctx.fill();
const frac = Math.max(0, unit.hp / unit.maxHp);
const hpGrad = ctx.createLinearGradient(tx, hpY, tx + 204, hpY);
hpGrad.addColorStop(0, frac > 0.3 ? '#57a83e' : '#c23c28');
hpGrad.addColorStop(1, frac > 0.3 ? '#7ed957' : '#e86a4e');
ctx.fillStyle = hpGrad;
ctx.beginPath(); ctx.roundRect(tx, hpY, 204 * frac, 17, 5); ctx.fill();
text(ctx, `HP  ${unit.hp} / ${unit.maxHp}`, tx + 102, hpY + 13.5, { size: 13, bold: true, align: 'center', color: '#ffffff' });
const stats = [
  ['ATK', unit.atk + (unit.rallyAtk || 0) + (unit.surgeAtk || 0)], ['DEF', unit.def + (unit.wallDef || 0)],
  ['RES', unit.res + (unit.wallDef || 0)], ['SPD', unit.spd],
  ['MOV', unit.move], ['RNG', cls.range[0] === cls.range[1] ? cls.range[0] : `${cls.range[0]}-${cls.range[1]}`],
];
stats.forEach(([label, value], i) => {
  const sx = x + 18 + (i % 3) * 112;
  const sy = y + 168 + Math.floor(i / 3) * 34;
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath(); ctx.roundRect(sx, sy - 17, 102, 28, 6); ctx.fill();
  text(ctx, label, sx + 10, sy + 2, { size: 12, bold: true, color: MUTED, spacing: 1 });
  text(ctx, String(value), sx + 92, sy + 3, { size: 17, bold: true, align: 'right' });
});
let cy = y + 248;
text(ctx, '⚔ ' + cls.weapon + (cls.magic ? '  (magic)' : ''), x + 16, cy, { size: 13.5, color: INK });
cy += 19;
if (cls.ability) {
  const ready = unit.cd <= 0;
  text(ctx, `✦ ${cls.ability.name}${ready ? '' : `  (in ${unit.cd})`}`, x + 16, cy, {
    size: 13.5, bold: true, color: ready ? '#ffd968' : MUTED,
  });
  cy = wrap(ctx, cls.ability.blurb, x + 16, cy + 16, PANEL_W - 32, 15, { size: 12, color: MUTED });
}
if (cls.passive) wrap(ctx, cls.passive, x + 16, cy + 2, PANEL_W - 32, 15, { size: 12, color: '#9fc4a8' });
}
function drawRoster(ctx, x, y) {
panel(ctx, x, y, PANEL_W, 308);
text(ctx, 'THE EMBERBANNER', x + 16, y + 30, { size: 13, bold: true, color: GOLD, spacing: 2 });
text(ctx, G.surgeActive ? '⚑ Banner Surge: +3 ATK, +1 MOV this turn!'
  : G.momentum >= 100 ? '⚑ Momentum full — press B for Banner Surge!'
  : 'Select a hero to give orders.', x + 16, y + 52,
  { size: 14, bold: G.surgeActive || G.momentum >= 100, color: G.surgeActive || G.momentum >= 100 ? '#ffd968' : MUTED });
const heroes = G.units.filter((u) => u.side === 'player');
heroes.forEach((hero, i) => {
  const ry = y + 68 + i * 39;
  const done = hero.acted || !hero.alive;
  ctx.globalAlpha = done ? 0.45 : 1;
  drawUnitFigure(ctx, hero, x + 34, ry + 8, 0.62, { still: true });
  text(ctx, hero.name, x + 62, ry + 8, { size: 15, bold: true });
  text(ctx, `${CLASSES[hero.cls].name} · Lv ${hero.level}`, x + 62, ry + 25, { size: 12, color: MUTED });
  text(ctx, hero.alive ? `${hero.hp}/${hero.maxHp}` : 'fallen', x + PANEL_W - 16, ry + 14, {
    size: 14, bold: true, align: 'right', color: hero.hp / hero.maxHp > 0.35 ? '#8fe388' : '#f0a08a',
  });
  ctx.globalAlpha = 1;
});
}
function drawForecast(ctx, x, y) {
const f = G.forecast;
panel(ctx, x, y, PANEL_W, 140, 'rgba(48,30,20,0.96)');
text(ctx, 'COMBAT FORECAST', x + 16, y + 24, { size: 11.5, bold: true, color: GOLD, spacing: 2 });
const row = (label, dmg, hit, crit, strikes, ry, color) => {
  text(ctx, label, x + 16, ry, { size: 14.5, bold: true, color });
  text(ctx, `${dmg}${strikes > 1 ? ' ×2' : ''}`, x + 196, ry, { size: 17, bold: true, align: 'right' });
  text(ctx, `${hit}%`, x + 262, ry, { size: 15, align: 'right', color: hit >= 80 ? '#8fe388' : hit >= 55 ? '#f0d08a' : '#f0a08a' });
  text(ctx, `${crit}%`, x + PANEL_W - 16, ry, { size: 15, align: 'right', color: crit >= 20 ? '#ffd968' : MUTED });
};
text(ctx, 'DMG', x + 196, y + 44, { size: 11, bold: true, align: 'right', color: MUTED });
text(ctx, 'HIT', x + 262, y + 44, { size: 11, bold: true, align: 'right', color: MUTED });
text(ctx, 'CRIT', x + PANEL_W - 16, y + 44, { size: 11, bold: true, align: 'right', color: MUTED });
row(f.attName, f.dmg, f.hit, f.crit, f.strikes, y + 68, '#bfe4f7');
if (f.lethal) text(ctx, 'LETHAL', x + 16, y + 88, { size: 11.5, bold: true, color: '#ffd968', spacing: 1.4 });
if (f.counter) {
  row(f.defName + ' counter', f.counter.dmg, f.counter.hit, f.counter.crit, f.counter.strikes, y + 112, '#f7c9b8');
  if (f.counterLethal) text(ctx, 'COUNTER IS LETHAL!', x + 16, y + 132, { size: 11.5, bold: true, color: '#ff8a6a', spacing: 1 });
} else {
  text(ctx, 'No counterattack', x + 16, y + 112, { size: 13.5, color: '#8fe388' });
}
if (f.note) text(ctx, f.note, x + PANEL_W - 16, y + 88, { size: 12, align: 'right', color: GOLD });
}
function drawTerrainCard(ctx, x, y) {
panel(ctx, x, y, PANEL_W, 140);
const tile = G.hover || G.cursor;
const terr = terrainAt(tile.x, tile.y);
text(ctx, 'TERRAIN', x + 16, y + 24, { size: 11.5, bold: true, color: GOLD, spacing: 2 });
text(ctx, terr.name, x + 16, y + 50, { size: 19, bold: true });
wrap(ctx, terr.blurb, x + 16, y + 74, PANEL_W - 32, 17, { size: 13.5, color: MUTED });
const hints = {
  idle: 'Click a hero · Tab cycles · G danger zone',
  move: 'Blue tiles: move · click a foe in range to strike',
  menu: 'Choose an action for this hero',
  'target-attack': 'Click a highlighted foe to attack · Esc back',
  'target-ability': 'Click a highlighted foe · Esc back',
  'target-heal': 'Click a wounded ally to mend · Esc back',
  'target-tile': 'Click a tile within 2 to loose the fireball',
  canto: 'Kael rides on: click a tile, or Kael to stay',
};
text(ctx, hints[G.mode] || '', x + 16, y + 126, { size: 12.5, color: '#9fc4a8' });
}
export function drawActionMenu(ctx) {
if (!G.menu) return;
const unit = G.menu.unit;
const c = tileCenter(unit.x, unit.y);
const w = 218;
const itemH = 37;
const h = G.menu.items.length * itemH + 12;
let mx = c.px + TILE / 2 + 8;
let my = c.py - h / 2;
if (mx + w > BOARD_X + 13 * TILE) mx = c.px - TILE / 2 - w - 8;
my = Math.max(BOARD_Y + 4, Math.min(my, BOARD_Y + 9 * TILE - h - 4));
panel(ctx, mx, my, w, h, 'rgba(30,21,14,0.97)');
G.menu.items.forEach((item, i) => {
  const iy = my + 6 + i * itemH;
  const hovered = item.enabled && registerButton('menu:' + item.id, mx + 6, iy, w - 12, itemH - 4);
  if (!item.enabled) registerButton('menu:disabled', mx + 6, iy, w - 12, itemH - 4);
  ctx.beginPath();
  ctx.roundRect(mx + 6, iy, w - 12, itemH - 4, 7);
  ctx.fillStyle = hovered ? 'rgba(232,193,90,0.22)' : 'rgba(255,255,255,0.04)';
  ctx.fill();
  if (hovered) { ctx.strokeStyle = GOLD; ctx.lineWidth = 1.4; ctx.stroke(); }
  ctx.globalAlpha = item.enabled ? 1 : 0.4;
  text(ctx, item.label, mx + 18, iy + 22, { size: 15.5, bold: true });
  if (item.id === 'ability' || item.id === 'attack') {
    text(ctx, item.id === 'ability' ? '✦' : '⚔', mx + w - 24, iy + 22, { size: 15, align: 'center', color: GOLD });
  }
  ctx.globalAlpha = 1;
  if (hovered && item.hint) {
    const hintW = Math.min(300, 24 + item.hint.length * 6.4);
    const hx = Math.min(mx, VIEW_W - hintW - 12);
    panel(ctx, hx, my + h + 8, hintW, 34, 'rgba(30,21,14,0.97)');
    text(ctx, item.hint, hx + 12, my + h + 30, { size: 12.5, color: MUTED });
  }
});
}
export function drawBanner(ctx) {
if (!G.banner) return;
const b = G.banner;
const inT = Math.min(1, b.t / 0.28);
const outT = Math.min(1, Math.max(0, (b.dur - b.t) / 0.35));
const alpha = Math.min(inT, outT);
const scale = 0.92 + inT * 0.08;
ctx.save();
ctx.globalAlpha = alpha;
ctx.translate(VIEW_W / 2 - 90, 330);
ctx.scale(scale, scale);
const w = 620, h = b.sub ? 96 : 72;
const grad = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
grad.addColorStop(0, 'rgba(24,16,10,0)');
grad.addColorStop(0.18, 'rgba(24,16,10,0.92)');
grad.addColorStop(0.82, 'rgba(24,16,10,0.92)');
grad.addColorStop(1, 'rgba(24,16,10,0)');
ctx.fillStyle = grad;
ctx.fillRect(-w / 2, -h / 2, w, h);
ctx.fillStyle = GOLD;
ctx.fillRect(-w / 2 + 60, -h / 2, w - 120, 1.6);
ctx.fillRect(-w / 2 + 60, h / 2 - 1.6, w - 120, 1.6);
text(ctx, b.text, 0, b.sub ? 2 : 11, { size: 37, bold: true, align: 'center', color: b.color, spacing: 2 });
if (b.sub) text(ctx, b.sub, 0, 32, { size: 16.5, align: 'center', color: INK });
ctx.restore();
}
export function drawTitle(ctx) {
ctx.fillStyle = 'rgba(16,11,8,0.62)';
ctx.fillRect(0, 0, VIEW_W, VIEW_H);
const cx = VIEW_W / 2;
ctx.beginPath();
ctx.moveTo(cx, 84);
ctx.quadraticCurveTo(cx + 30, 128, cx + 17, 162);
ctx.quadraticCurveTo(cx, 182, cx - 17, 162);
ctx.quadraticCurveTo(cx - 30, 128, cx, 84);
const flame = ctx.createLinearGradient(cx, 84, cx, 182);
flame.addColorStop(0, '#ffb03c');
flame.addColorStop(1, '#c23c28');
ctx.fillStyle = flame;
ctx.fill();
ctx.beginPath();
ctx.arc(cx, 152, 10, 0, Math.PI * 2);
ctx.fillStyle = '#ffe9a8';
ctx.fill();
text(ctx, 'EMBERBANNER', cx, 248, { size: 74, bold: true, align: 'center', color: '#f6e3b4', spacing: 6 });
text(ctx, 'Tactics of the Ashen Vale', cx, 286, { size: 25, align: 'center', color: '#e8c9a0' });
text(ctx, 'Six heroes. Three battles. One banner that must not fall.', cx, 318, { size: 16, align: 'center', color: MUTED });
const bw = 320, bx = cx - bw / 2;
drawButton(ctx, 'begin', bx, 348, bw, 54, '⚔  Begin the Campaign', { primary: true, size: 19 });
drawButton(ctx, 'difficulty', bx, 414, bw, 44, `Difficulty: ${G.difficulty === 'hard' ? 'Hard' : 'Normal'}`, { size: 16 });
drawButton(ctx, 'help', bx, 468, 154, 44, 'How to Play', { size: 15 });
drawButton(ctx, 'sound', bx + 166, 468, 154, 44, G.muted ? 'Sound: Off' : 'Sound: On', { size: 15 });
const heroes = G.units.filter((u) => u.side === 'player');
heroes.forEach((hero, i) => {
  const hx = cx - 330 + i * 132;
  drawPortrait(ctx, hero, hx, 548, 96, 104);
  text(ctx, hero.name.replace('Ser ', '').replace('Sister ', ''), hx + 48, 674, { size: 14, bold: true, align: 'center' });
  text(ctx, CLASSES[hero.cls].name, hx + 48, 692, { size: 11.5, align: 'center', color: MUTED });
});
text(ctx, 'Mouse and keyboard · Tab cycle heroes · B Banner Surge · E end turn · G danger zone · M mute', cx, 712, {
  size: 12.5, align: 'center', color: 'rgba(216,198,164,0.75)',
});
}
function drawEndPanel(ctx, title, subtitle, color) {
ctx.fillStyle = 'rgba(14,10,7,0.66)';
ctx.fillRect(0, 0, VIEW_W, VIEW_H);
const w = 640, h = 520;
const x = (VIEW_W - w) / 2, y = (VIEW_H - h) / 2;
panel(ctx, x, y, w, h, 'rgba(32,23,15,0.97)');
text(ctx, title, VIEW_W / 2, y + 78, { size: 52, bold: true, align: 'center', color, spacing: 3 });
text(ctx, subtitle, VIEW_W / 2, y + 112, { size: 17, align: 'center', color: MUTED });
return { x, y, w, h };
}
export function drawVictory(ctx) {
const last = G.scenarioIndex >= 2;
const { x, y, w } = drawEndPanel(ctx, 'VICTORY', G.scenario.title + ' — the banner holds.', '#ffd968');
const stars = battleStars();
for (let i = 0; i < 3; i++) {
  text(ctx, i < stars ? '★' : '☆', VIEW_W / 2 - 52 + i * 52, y + 172, {
    size: 46, align: 'center', color: i < stars ? '#ffd968' : 'rgba(216,198,164,0.35)',
  });
}
const losses = G.units.filter((u) => u.side === 'player' && !u.alive).length;
text(ctx, `Turns ${G.turn} (par ${G.scenario.par})   ·   Foes slain ${G.stats.kills}   ·   Heroes fallen ${losses}`,
  VIEW_W / 2, y + 208, { size: 16, align: 'center' });
const heroes = G.units.filter((u) => u.side === 'player');
heroes.forEach((hero, i) => {
  const hx = x + 36 + i * 96;
  ctx.globalAlpha = hero.alive ? 1 : 0.4;
  drawPortrait(ctx, hero, hx, y + 232, 84, 96);
  text(ctx, hero.name.replace('Ser ', '').replace('Sister ', ''), hx + 42, y + 350, { size: 13.5, bold: true, align: 'center' });
  text(ctx, hero.alive ? `Lv ${hero.level} · HP ${hero.hp}` : 'fallen', hx + 42, y + 368, { size: 12, align: 'center', color: MUTED });
  ctx.globalAlpha = 1;
});
text(ctx, 'Wounds mend between battles. Levels and experience carry on.', VIEW_W / 2, y + 402, {
  size: 14, align: 'center', color: MUTED,
});
drawButton(ctx, 'next', VIEW_W / 2 - 160, y + 424, 320, 54,
  last ? 'Claim the Vale  ★' : 'Next Battle  →', { primary: true, size: 19 });
}
export function drawDefeat(ctx) {
const { y } = drawEndPanel(ctx, 'DEFEAT', 'The banner falls... but embers can be rekindled.', '#f0a08a');
text(ctx, `The host held for ${G.turn} turns.`, VIEW_W / 2, y + 190, { size: 17, align: 'center' });
wrap(ctx, 'Use forests and ruins for cover, keep Sister Wren behind the line, check the danger zone (G) before ending a turn, and let Bram guard the fragile heroes.',
  VIEW_W / 2 - 240, y + 240, 480, 24, { size: 15, color: MUTED, align: 'center' });
drawButton(ctx, 'retry', VIEW_W / 2 - 160, y + 340, 320, 54, 'Retry the Battle', { primary: true, size: 19 });
drawButton(ctx, 'title', VIEW_W / 2 - 160, y + 406, 320, 46, 'Return to Title', { size: 16 });
}
export function drawCampaignEnd(ctx) {
const { x, y } = drawEndPanel(ctx, 'THE VALE IS FREE', 'The Ashen Warlord is broken and the Emberbanner flies again.', '#ffd968');
text(ctx, `Campaign: ${G.stats.kills} foes slain · ${G.stats.losses} heroes fallen · ${G.stats.damageDealt} damage dealt`,
  VIEW_W / 2, y + 170, { size: 16, align: 'center' });
const heroes = G.units.filter((u) => u.side === 'player');
heroes.forEach((hero, i) => {
  const hx = x + 36 + i * 96;
  drawPortrait(ctx, hero, hx, y + 200, 84, 96);
  text(ctx, hero.name.replace('Ser ', '').replace('Sister ', ''), hx + 42, y + 318, { size: 13.5, bold: true, align: 'center' });
  text(ctx, `Level ${hero.level}`, hx + 42, y + 336, { size: 12.5, align: 'center', color: GOLD });
});
text(ctx, G.difficulty === 'hard' ? 'Conquered on Hard. The vale sings of you.' : 'Try Hard difficulty for a sterner war.',
  VIEW_W / 2, y + 382, { size: 15, align: 'center', color: MUTED });
drawButton(ctx, 'again', VIEW_W / 2 - 160, y + 410, 320, 54, 'Play Again', { primary: true, size: 19 });
}
export function drawHelp(ctx) {
ctx.fillStyle = 'rgba(12,9,6,0.78)';
ctx.fillRect(0, 0, VIEW_W, VIEW_H);
const w = 920, h = 600;
const x = (VIEW_W - w) / 2, y = (VIEW_H - h) / 2;
panel(ctx, x, y, w, h, 'rgba(32,23,15,0.98)');
text(ctx, 'HOW TO PLAY', VIEW_W / 2, y + 52, { size: 32, bold: true, align: 'center', color: '#f6e3b4', spacing: 3 });
const colL = x + 44, colR = x + w / 2 + 24, colW = w / 2 - 68;
let ly = y + 96;
const head = (str, cx, cy) => { text(ctx, str, cx, cy, { size: 16, bold: true, color: GOLD, spacing: 1.4 }); return cy + 24; };
ly = head('GIVING ORDERS', colL, ly);
ly = wrap(ctx, 'Click a hero: blue tiles are where they can move. The dotted line previews the path and its cost. After moving, choose Attack, an Ability, Mend or Wait — or Undo the move. Clicking a foe already in range strikes at once.', colL, ly, colW, 20, { size: 14.5 });
ly += 8;
ly = head('COMBAT', colL, ly);
ly = wrap(ctx, 'Hover a foe to see the forecast: damage, hit and crit chances, follow-up strikes (SPD +4 doubles), and the counterattack. Forests, ruins and forts grant DEF and avoid; hills extend archer range; emberfields burn. Kills, crits and mends fill Banner Momentum — at 100, spend it (B) on a Banner Surge: every hero +3 ATK and +1 MOV for the turn.', colL, ly, colW, 20, { size: 14.5 });
ly += 8;
ly = head('KEYS', colL, ly);
ly = wrap(ctx, 'Arrows/WASD move the cursor, Enter selects, Tab cycles heroes, B unleashes Banner Surge when Momentum is full, E ends the turn, G shows the enemy danger zone, Esc steps back, M mutes, R restarts the battle.', colL, ly, colW, 20, { size: 14.5 });
let ry = y + 96;
ry = head('THE SIX HEROES', colR, ry);
const roster = [
  'Ser Aldric — Rally buffs the line; Inspire steadies aim.',
  'Mira — longbow range 2-3; Piercing Shot ignores DEF.',
  'Tomas — ember magic; Fireball blasts a 3x3 area.',
  'Sister Wren — Mend and Greater Mend keep heroes standing.',
  'Kael — fast lancer; Charge, Lance Rush, then Canto away.',
  'Bram — the wall; Shield Wall and Guard protect neighbours.',
];
for (const line of roster) ry = wrap(ctx, '•  ' + line, colR, ry, colW, 20, { size: 14.5 }) + 3;
ry += 6;
ry = head('THE CAMPAIGN', colR, ry);
ry = wrap(ctx, 'Three battles: rout the raiders at the ford, seize the bell fort, then face the Ashen Warlord. Beware the Ashen Shaman, who mends her host, and the Ember Golem, whose emberhide scorches heroes beside it — magic cracks its slag. Heroes gain levels and keep them between battles; wounds mend. Earn three stars by winning fast with nobody fallen.', colR, ry, colW, 20, { size: 14.5 });
drawButton(ctx, 'close-help', VIEW_W / 2 - 110, y + h - 66, 220, 46, 'Back to Battle', { primary: true, size: 16 });
}
export function drawHintBar(ctx) {
const y = BOARD_Y + 9 * TILE + 16;
const last = G.log[G.log.length - 1] || '';
text(ctx, last, BOARD_X, y + 14, { size: 14, color: 'rgba(240,226,196,0.85)' });
const surgeReady = G.momentum >= 100 && !G.surgeActive && G.phase === 'player';
text(ctx, surgeReady ? '⚑ B — Banner Surge ready! · Tab heroes · E end turn'
  : 'Tab heroes · G danger · E end turn · Esc back', BOARD_X + 13 * TILE, y + 14, {
  size: 12.5, bold: surgeReady, align: 'right',
  color: surgeReady ? '#ffd968' : 'rgba(184,168,136,0.8)',
});
}
export { TERRAIN };
