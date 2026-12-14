// Shared game state: one object every module reads and the turn engine mutates.
// Layout constants live here too, so rendering, input and screenshots agree.
import { makeRng } from './rng.js';
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const TILE = 66;
export const BOARD_X = 26;
export const BOARD_Y = 76;
export const PANEL_X = 902;
export const PANEL_W = 352;
export const tileCenter = (x, y) => ({
px: BOARD_X + x * TILE + TILE / 2,
py: BOARD_Y + y * TILE + TILE / 2,
});
export const G = {
screen: 'title',        // title | intro | battle | victory | defeat | campaign
scenarioIndex: 0,
scenario: null,
grid: [],               // terrain chars, grid[y][x]
units: [],
turn: 1,
phase: 'player',        // player | enemy
selected: null,         // unit being ordered
hover: null,            // {x, y} tile under the cursor
cursor: { x: 3, y: 4 }, // keyboard cursor tile
mode: 'idle',           // idle | move | menu | target-attack | target-ability | target-heal | target-tile | canto
reachable: new Map(),   // "x,y" -> {cost, path:[{x,y}]}
menu: null,             // {unit, items:[{id,label,enabled}], x, y} floating action menu
forecast: null,         // combat preview for the hovered target
dangerOn: false,
difficulty: 'normal',   // normal | hard
busy: false,            // an animation or the enemy phase is resolving
banner: null,           // {text, sub, t, dur, color}
floaters: [],           // rising combat text {px, py, text, color, t, big}
particles: [],          // sparks, embers, heal motes
projectiles: [],        // arrows and spells in flight
log: [],                // recent battle log lines
shake: 0,
time: 0,
stats: { kills: 0, losses: 0, turns: 0, damageDealt: 0 },
campaign: null,         // persistent hero records between battles
reinforcementsDone: false,
momentum: 0,            // Banner Momentum 0-100: kills, crits and mends fill it
surgeActive: false,     // Banner Surge spent: heroes +3 ATK / +1 MOV this turn
rng: makeRng(20261213),
muted: false,
shot: null,             // screenshot staging mode (query parameter)
};
export function logLine(text) {
G.log.push(text);
if (G.log.length > 40) G.log.shift();
}
export function showBanner(text, sub = '', color = '#f3d9a4', dur = 1.5) {
G.banner = { text, sub, color, t: 0, dur };
}
export function addFloater(px, py, text, color = '#ffffff', big = false) {
G.floaters.push({ px, py, text, color, big, t: 0 });
}
export function burst(px, py, color, count = 14, speed = 130, life = 0.55, size = 3) {
for (let i = 0; i < count; i++) {
  const a = G.rng.range(0, Math.PI * 2);
  const v = G.rng.range(speed * 0.25, speed);
  G.particles.push({
    px, py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40,
    t: 0, life: life * G.rng.range(0.6, 1.25), color, size: size * G.rng.range(0.6, 1.5),
    gravity: 260,
  });
}
}
