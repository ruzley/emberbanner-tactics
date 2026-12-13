// Input: mouse orders (select, move, target), the floating action menu and
// top-bar buttons, plus full keyboard play. Hovering a foe in range builds
// the combat forecast the panel displays.

import { CLASSES } from './data.js';
import { G, TILE, BOARD_X, BOARD_Y, VIEW_W, VIEW_H, addFloater, tileCenter } from './state.js';
import { unitAt, terrainAt, inWeaponRange, dist, key } from './board.js';
import { forecast } from './combat.js';
import {
  selectUnit, cancelSelection, confirmMove, openActionMenu, menuAction,
  attackTarget, mendTarget, fireballTarget, cantoMove, endPlayerTurn,
  restartScenario, advanceCampaign, newCampaign, foesInRange,
} from './engine.js';
import { ensureAudio, setMuted, sfx } from './audio.js';

function toLogical(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

function tileAtPoint(p) {
  const x = Math.floor((p.x - BOARD_X) / TILE);
  const y = Math.floor((p.y - BOARD_Y) / TILE);
  if (x < 0 || y < 0 || x >= 13 || y >= 9) return null;
  return { x, y };
}

function refreshForecast() {
  const unit = G.selected;
  G.forecast = null;
  if (!unit || !G.hover || G.busy) return;
  const target = unitAt(G.hover.x, G.hover.y);
  if (!target || target.side === unit.side) return;
  const targeting = G.mode === 'target-attack' || G.mode === 'target-ability';
  const quickStrike = G.mode === 'move' && inWeaponRange(unit, target.x, target.y);
  if (!targeting && !quickStrike) return;
  if (targeting && !(G.targets || []).includes(target)) return;
  const abilityId = G.mode === 'target-ability' ? CLASSES[unit.cls].ability.id : null;
  const f = forecast(unit, target, abilityId ? { ability: abilityId } : {});
  const terr = terrainAt(target.x, target.y);
  G.forecast = {
    ...f,
    attName: unit.name,
    defName: target.name,
    note: abilityId ? CLASSES[unit.cls].ability.name
      : terr.def > 0 ? `${terr.name} +${terr.def} DEF` : '',
  };
}

function handleButton(id) {
  switch (id) {
    case 'begin': newCampaign(G.difficulty); break;
    case 'difficulty': G.difficulty = G.difficulty === 'hard' ? 'normal' : 'hard'; sfx.menu(); break;
    case 'help': G.howto = true; sfx.menu(); break;
    case 'close-help': G.howto = false; sfx.cancel(); break;
    case 'sound': setMuted(!G.muted); if (!G.muted) sfx.menu(); break;
    case 'end-turn': endPlayerTurn(); break;
    case 'danger': G.dangerOn = !G.dangerOn; sfx.menu(); break;
    case 'restart': restartScenario(); break;
    case 'next': advanceCampaign(); break;
    case 'retry': restartScenario(); break;
    case 'title': G.screen = 'title'; break;
    case 'again': G.screen = 'title'; break;
    default:
      if (id.startsWith('menu:')) menuAction(id.slice(5));
  }
}

function boardClick(tile) {
  if (G.screen !== 'battle' || G.phase !== 'player' || G.busy || G.howto) return;
  const unit = G.selected;
  const clicked = unitAt(tile.x, tile.y);
  G.cursor = { ...tile };

  if (G.mode === 'idle') {
    if (clicked && clicked.side === 'player' && !clicked.acted) { G.inspect = null; selectUnit(clicked); }
    else G.inspect = clicked;
    return;
  }
  if (!unit) { G.mode = 'idle'; return; }

  if (G.mode === 'move') {
    if (clicked === unit) { openActionMenu(unit); return; }
    if (clicked && clicked.side !== unit.side && inWeaponRange(unit, clicked.x, clicked.y)) {
      attackTarget(clicked);
      return;
    }
    if (clicked && clicked.side === 'player' && !clicked.acted) { selectUnit(clicked); return; }
    if (G.reachable.has(key(tile.x, tile.y))) { confirmMove(tile); return; }
    const c = tileCenter(tile.x, tile.y);
    addFloater(c.px, c.py - 30, 'Cannot reach', '#f0d08a');
    sfx.cancel();
    return;
  }
  if (G.mode === 'menu') {
    if (clicked !== unit) cancelSelection();
    return;
  }
  if (G.mode === 'target-attack' || G.mode === 'target-ability') {
    if (clicked && (G.targets || []).includes(clicked)) {
      attackTarget(clicked, G.mode === 'target-ability' ? CLASSES[unit.cls].ability.id : null);
    } else openActionMenu(unit);
    return;
  }
  if (G.mode === 'target-heal') {
    if (clicked && (G.targets || []).includes(clicked)) mendTarget(clicked);
    else openActionMenu(unit);
    return;
  }
  if (G.mode === 'target-tile') {
    if (dist(unit.x, unit.y, tile.x, tile.y) <= 2) fireballTarget(tile);
    else openActionMenu(unit);
    return;
  }
  if (G.mode === 'canto') {
    if (G.reachable.has(key(tile.x, tile.y))) cantoMove(tile);
    else if (clicked === unit) cantoMove({ x: unit.x, y: unit.y });
  }
}

function stepBack() {
  if (G.howto) { G.howto = false; return; }
  if (G.screen !== 'battle' || G.busy) return;
  if (G.mode.startsWith('target-')) { openActionMenu(G.selected); return; }
  if (G.mode === 'menu' || G.mode === 'move') cancelSelection();
}

function cycleHero() {
  if (G.screen !== 'battle' || G.phase !== 'player' || G.busy) return;
  const ready = G.units.filter((u) => u.alive && u.side === 'player' && !u.acted);
  if (!ready.length) return;
  const idx = ready.indexOf(G.selected);
  const next = ready[(idx + 1) % ready.length];
  G.inspect = null;
  G.cursor = { x: next.x, y: next.y };
  selectUnit(next);
}

export function attachInput(canvas) {
  G.mouse = { x: -100, y: -100 };
  G.buttons = [];
  G.howto = false;
  G.inspect = null;
  G.targets = [];

  canvas.addEventListener('mousemove', (event) => {
    G.mouse = toLogical(canvas, event);
    G.hover = tileAtPoint(G.mouse);
    if (G.hover) G.cursor = { ...G.hover };
    refreshForecast();
  });
  canvas.addEventListener('mouseleave', () => {
    G.mouse = { x: -100, y: -100 };
    G.hover = null;
    G.forecast = null;
  });
  canvas.addEventListener('click', (event) => {
    ensureAudio();
    const p = toLogical(canvas, event);
    G.mouse = p;
    // Buttons were registered during the last draw, topmost last.
    for (let i = G.buttons.length - 1; i >= 0; i--) {
      const b = G.buttons[i];
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
        if (!b.id.endsWith(':disabled')) handleButton(b.id);
        return;
      }
    }
    const tile = tileAtPoint(p);
    if (tile) boardClick(tile);
  });
  canvas.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    ensureAudio();
    stepBack();
  });
  window.addEventListener('keydown', (event) => {
    const k = event.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'tab', ' '].includes(k)) event.preventDefault();
    ensureAudio();
    if (k === 'escape') { stepBack(); return; }
    if (k === 'm') { setMuted(!G.muted); return; }
    if (k === 'h' || k === '?') { G.howto = !G.howto; return; }
    if (G.screen === 'title' && (k === 'enter' || k === ' ')) { newCampaign(G.difficulty); return; }
    if (G.screen !== 'battle' || G.howto) return;
    const moves = {
      arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1],
      arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0],
    };
    if (moves[k]) {
      const [dx, dy] = moves[k];
      G.cursor = {
        x: Math.max(0, Math.min(12, G.cursor.x + dx)),
        y: Math.max(0, Math.min(8, G.cursor.y + dy)),
      };
      G.hover = { ...G.cursor };
      refreshForecast();
      return;
    }
    if (k === 'g') { G.dangerOn = !G.dangerOn; return; }
    if (k === 'tab') { cycleHero(); return; }
    if (k === 'e') { endPlayerTurn(); return; }
    if (k === 'r') { restartScenario(); return; }
    if (k === 'enter' || k === ' ') boardClick({ ...G.cursor });
  });
}

export { foesInRange };
