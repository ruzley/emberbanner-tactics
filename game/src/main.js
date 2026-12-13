// Emberbanner — Tactics of the Ashen Vale.
// A complete turn-based tactics campaign in the browser: six heroes with
// distinct classes and abilities, terrain that changes the plan, combat
// forecasts, a planning enemy AI, and three linked battles.
//
// This module boots the game, runs the frame loop, and stages deterministic
// screenshot scenes when asked with a ?shot= query (real game states, posed
// mid-battle so the maker's screenshots show the game at its best).

import { G, VIEW_W, VIEW_H, tileCenter } from './state.js';
import { makeRng } from './rng.js';
import { newCampaign, startScenario, updateFx, snapshot, selectUnit } from './engine.js';
import { reachableTiles, unitAt } from './board.js';
import { forecast } from './combat.js';
import { drawBoard } from './render.js';
import {
  drawTopBar, drawPanel, drawActionMenu, drawBanner, drawTitle,
  drawVictory, drawDefeat, drawCampaignEnd, drawHelp, drawHintBar,
} from './ui.js';
import { attachInput } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = VIEW_W * dpr;
  canvas.height = VIEW_H * dpr;
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = Math.floor(VIEW_W * scale) + 'px';
  canvas.style.height = Math.floor(VIEW_H * scale) + 'px';
  canvas.dataset.dpr = String(dpr);
}
window.addEventListener('resize', fitCanvas);
fitCanvas();
attachInput(canvas);

// Boot into the title over a live preview of the first battlefield.
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261213;
G.rng = makeRng(seed);
newCampaign('normal');
G.screen = 'title';
G.banner = null;
if (params.get('shot')) stageShot(Number(params.get('shot')));

function place(unit, x, y, hp = null, acted = false) {
  unit.x = x; unit.y = y;
  unit.origin = { x, y };
  const c = tileCenter(x, y);
  unit.px = c.px; unit.py = c.py;
  if (hp !== null) { unit.hp = hp; unit.dispHp = hp; }
  unit.acted = acted;
  unit.alive = unit.hp > 0;
  if (!unit.alive) unit.corpseT = 99;
}

function hero(id) { return G.units.find((u) => u.id === id); }
function foeAt(index) { return G.units.filter((u) => u.side === 'enemy')[index]; }

function stageShot(n) {
  G.shot = n;
  G.banner = null;
  if (n === 1) {
    // Cover: the bridge fight, Aldric selected, forecast against the brute.
    startScenario(0);
    G.turn = 3;
    place(hero('aldric'), 6, 4, 21);
    place(hero('bram'), 4, 3, 33);
    place(hero('mira'), 4, 4, 19);
    place(hero('tomas'), 4, 5, 14);
    place(hero('wren'), 3, 4, 19, true);
    place(hero('kael'), 5, 6, 18);
    place(foeAt(6), 7, 4, 26);          // Cinder Brute on the bridge
    place(foeAt(0), 8, 4, 15);          // Raider
    place(foeAt(1), 8, 3, 21);          // Raider
    place(foeAt(2), 9, 2, 18);          // Crossbowman in the pines
    place(foeAt(5), 9, 5, 12);          // Hexer
    place(foeAt(4), 8, 6, 16);          // Ash Wolf
    place(foeAt(3), 9, 6, 9);           // wounded Raider
    const aldric = hero('aldric');
    selectUnit(aldric);
    G.hover = { x: 7, y: 4 };
    G.cursor = { x: 7, y: 4 };
    const brute = foeAt(6);
    G.forecast = {
      ...forecast(aldric, brute), attName: aldric.name, defName: brute.name, note: 'Bridge',
    };
    G.log = ['Mira looses an arrow: Hexer takes 7.', 'Kael charges the Ash Wolf for 9.', '— Turn 3 —'];
  } else if (n === 2) {
    // Fireball targeting over the clustered host east of the bridge.
    startScenario(0);
    G.turn = 4;
    place(hero('aldric'), 5, 4, 17);
    place(hero('bram'), 5, 3, 28);
    place(hero('mira'), 3, 3, 19, true);
    place(hero('tomas'), 5, 5, 17);
    place(hero('wren'), 4, 4, 19);
    place(hero('kael'), 4, 6, 23, true);
    place(foeAt(6), 7, 4, 30);
    place(foeAt(0), 8, 4, 21);
    place(foeAt(1), 8, 3, 18);
    place(foeAt(3), 8, 5, 21);
    place(foeAt(5), 7, 5, 17);
    place(foeAt(2), 10, 3, 18);
    place(foeAt(4), 9, 7, 16);
    const tomas = hero('tomas');
    tomas.level = 2;
    G.selected = tomas;
    G.mode = 'target-tile';
    G.hover = { x: 7, y: 5 };
    G.cursor = { x: 7, y: 5 };
    G.log = ['The host clusters beyond the bridge.', 'Tomas raises the Cinder Tome...'];
  } else if (n === 3) {
    // Enemy phase in the ruins, danger zone lit, the Bell Captain inspected.
    startScenario(1);
    G.turn = 5;
    G.phase = 'enemy';
    G.dangerOn = true;
    const levels = { aldric: 3, mira: 2, tomas: 3, wren: 2, kael: 3, bram: 2 };
    for (const h of G.units.filter((u) => u.side === 'player')) h.level = levels[h.id];
    place(hero('aldric'), 6, 4, 24);
    place(hero('bram'), 6, 3, 31);
    place(hero('mira'), 4, 2, 15);
    place(hero('tomas'), 5, 5, 17);
    place(hero('wren'), 5, 4, 19);
    place(hero('kael'), 7, 6, 20);
    place(foeAt(6), 10, 4, 34);         // Bell Captain at the fort
    G.inspect = foeAt(6);
    G.hover = { x: 10, y: 4 };
    G.cursor = { x: 10, y: 4 };
    G.banner = { text: 'ENEMY PHASE', sub: 'Turn 5', color: '#f0a08a', t: 0.4, dur: 99 };
    G.log = ['Kael spears the Raider for 11.', 'Reinforcements pour in from the east!'];
  } else if (n === 4) {
    // Victory over the Warlord: stars, roster, levels carried through.
    startScenario(2);
    G.turn = 8;
    const levels = { aldric: 5, mira: 4, tomas: 5, wren: 4, kael: 5, bram: 4 };
    for (const h of G.units.filter((u) => u.side === 'player')) {
      h.level = levels[h.id];
      h.hp = Math.max(6, h.maxHp - 7);
      h.dispHp = h.hp;
    }
    for (const foe of G.units.filter((u) => u.side === 'enemy')) place(foe, foe.x, foe.y, 0);
    G.stats.kills = 24;
    G.screen = 'victory';
    G.log = ['The Ashen Warlord is slain.'];
  }
  G.banner = n === 3 ? G.banner : null;
}

function draw() {
  const dpr = Number(canvas.dataset.dpr || 1);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  G.buttons = [];
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  bg.addColorStop(0, '#241a12');
  bg.addColorStop(1, '#17110c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  if (G.screen === 'title') {
    ctx.save();
    ctx.translate(196, 6);
    drawBoard(ctx);
    ctx.restore();
  } else {
    drawBoard(ctx);
  }
  if (G.screen === 'title') {
    drawTitle(ctx);
  } else {
    drawTopBar(ctx);
    drawPanel(ctx);
    drawHintBar(ctx);
    drawActionMenu(ctx);
    drawBanner(ctx);
    if (G.screen === 'victory') drawVictory(ctx);
    else if (G.screen === 'defeat') drawDefeat(ctx);
    else if (G.screen === 'campaign') drawCampaignEnd(ctx);
  }
  if (G.howto) drawHelp(ctx);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  G.time += dt;
  updateFx(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small read-only handle for playtests and curious players.
window.Emberbanner = { snapshot, version: '1.0.0' };
export { unitAt, reachableTiles };
